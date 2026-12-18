import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Readable } from "stream";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";

const VIDEOS_DIR = path.join(process.cwd(), "public", "uploads", "videos");
const MAX_RANGE_RESPONSE_BYTES = 2 * 1024 * 1024; // Keep responses <= 2 MB (safe for Vercel 4.5 MB limit)

const MIME_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".mov": "video/quicktime",
  ".ogg": "video/ogg",
  ".avi": "video/x-msvideo",
  ".mkv": "video/x-matroska",
  ".3gp": "video/3gpp",
};

async function serveFirestoreChunkedVideo(req: NextRequest, uploadId: string) {
  const metaSnap = await getDoc(doc(db, "videoUploads", uploadId));
  if (!metaSnap.exists()) {
    return new NextResponse("Video not found", { status: 404 });
  }

  const meta = metaSnap.data() as {
    totalSize: number;
    chunkSize: number;
    totalChunks: number;
    contentType?: string;
  };
  const totalSize = Number(meta.totalSize) || 0;
  const chunkSize = Number(meta.chunkSize) || 384 * 1024;
  const totalChunks = Number(meta.totalChunks) || Math.ceil(totalSize / chunkSize);
  const contentType = meta.contentType || "video/mp4";

  if (totalSize <= 0) {
    return new NextResponse("Empty video", { status: 404 });
  }

  const range = req.headers.get("range");
  if (range) {
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parts[0]
      ? parseInt(parts[0], 10)
      : Math.max(0, totalSize - parseInt(parts[1] || "0", 10));
    const rawEnd = parts[1] ? Math.min(parseInt(parts[1], 10), totalSize - 1) : totalSize - 1;
    const end = Math.min(rawEnd, start + MAX_RANGE_RESPONSE_BYTES - 1);

    if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= totalSize || start > end) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${totalSize}` },
      });
    }

    const firstChunk = Math.floor(start / chunkSize);
    const lastChunk = Math.floor(end / chunkSize);
    const chunkIndices: number[] = [];
    for (let i = firstChunk; i <= lastChunk; i++) {
      chunkIndices.push(i);
    }

    const chunkSnaps = await Promise.all(
      chunkIndices.map((idx) => getDoc(doc(db, "videoChunks", `${uploadId}_${idx}`)))
    );

    const slices: Buffer[] = [];
    for (let i = 0; i < chunkIndices.length; i++) {
      const idx = chunkIndices[i];
      const snap = chunkSnaps[i];
      if (!snap.exists()) {
        return new NextResponse("Video chunk missing", { status: 404 });
      }
      const chunkBase64 = (snap.data()?.data as string) || "";
      const chunkBuf = Buffer.from(chunkBase64, "base64");
      const chunkStartByte = idx * chunkSize;
      const sliceFrom = Math.max(0, start - chunkStartByte);
      const sliceTo = Math.min(chunkBuf.length, end - chunkStartByte + 1);
      if (sliceTo > sliceFrom) {
        slices.push(chunkBuf.subarray(sliceFrom, sliceTo));
      }
    }

    const bodyBuf = Buffer.concat(slices);
    return new NextResponse(bodyBuf, {
      status: 206,
      headers: {
        "Content-Range": `bytes ${start}-${end}/${totalSize}`,
        "Accept-Ranges": "bytes",
        "Content-Length": bodyBuf.length.toString(),
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  }

  // Full un-ranged stream
  let currentIdx = 0;
  const stream = new ReadableStream({
    async pull(controller) {
      if (currentIdx >= totalChunks) {
        controller.close();
        return;
      }
      const snap = await getDoc(doc(db, "videoChunks", `${uploadId}_${currentIdx}`));
      currentIdx += 1;
      if (!snap.exists()) {
        controller.error(new Error("Missing video chunk"));
        return;
      }
      const chunkBuf = Buffer.from((snap.data()?.data as string) || "", "base64");
      controller.enqueue(new Uint8Array(chunkBuf));
    },
  });

  return new NextResponse(stream, {
    status: 200,
    headers: {
      "Content-Length": totalSize.toString(),
      "Accept-Ranges": "bytes",
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const safeName = path.basename(decodeURIComponent(filename || ""));
    if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      return new NextResponse("Invalid video filename", { status: 400 });
    }

    if (safeName.startsWith("db-")) {
      return await serveFirestoreChunkedVideo(req, safeName.slice(3));
    }

    const filePath = path.join(VIDEOS_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      return new NextResponse("Video not found", { status: 404 });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const ext = path.extname(safeName).toLowerCase();
    const contentType = MIME_TYPES[ext] || "video/mp4";
    const range = req.headers.get("range");

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? Math.min(parseInt(parts[1], 10), fileSize - 1) : fileSize - 1;

      if (Number.isNaN(start) || start >= fileSize || start > end) {
        return new NextResponse(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${fileSize}` },
        });
      }

      const chunkSize = end - start + 1;
      const nodeStream = fs.createReadStream(filePath, { start, end });
      const webStream = Readable.toWeb(nodeStream) as ReadableStream;

      return new NextResponse(webStream, {
        status: 206,
        headers: {
          "Content-Range": `bytes ${start}-${end}/${fileSize}`,
          "Accept-Ranges": "bytes",
          "Content-Length": chunkSize.toString(),
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }

    const nodeStream = fs.createReadStream(filePath);
    const webStream = Readable.toWeb(nodeStream) as ReadableStream;

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        "Content-Length": fileSize.toString(),
        "Accept-Ranges": "bytes",
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (err) {
    console.error("Failed streaming video:", err);
    return new NextResponse("Error loading video", { status: 500 });
  }
}
