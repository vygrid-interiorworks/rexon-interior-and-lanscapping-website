import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const VIDEOS_DIR = path.join(process.cwd(), "public", "uploads", "videos");
const ALLOWED_EXTS = new Set([".mp4", ".webm", ".mov", ".m4v", ".ogg", ".avi", ".mkv", ".3gp"]);

function sanitizeFilename(originalName: string): string {
  const parsed = path.parse(originalName || "video.mp4");
  const ext = ALLOWED_EXTS.has(parsed.ext.toLowerCase()) ? parsed.ext.toLowerCase() : ".mp4";
  const safeBase = (parsed.name || "video")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "video";
  return `${Date.now()}-${safeBase}${ext}`;
}

export async function GET() {
  if (process.env.VERCEL === "1") {
    return NextResponse.json({ writable: false });
  }
  try {
    await fs.mkdir(VIDEOS_DIR, { recursive: true });
    const probe = path.join(VIDEOS_DIR, `.probe-${Date.now()}`);
    await fs.writeFile(probe, "ok");
    await fs.unlink(probe);
    return NextResponse.json({ writable: true });
  } catch {
    return NextResponse.json({ writable: false });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No video file provided." }, { status: 400 });
    }

    const ext = path.extname(file.name || "").toLowerCase();
    const isVideoMime = !file.type || file.type.startsWith("video/") || file.type === "application/octet-stream";
    if (!isVideoMime && !ALLOWED_EXTS.has(ext)) {
      return NextResponse.json({ error: "Only video files are allowed." }, { status: 400 });
    }

    await fs.mkdir(VIDEOS_DIR, { recursive: true });

    const filename = sanitizeFilename(file.name);
    const filePath = path.join(VIDEOS_DIR, filename);
    const arrayBuffer = await file.arrayBuffer();
    await fs.writeFile(filePath, Buffer.from(arrayBuffer));

    return NextResponse.json({
      url: `/api/videos/${encodeURIComponent(filename)}`,
      filename,
    });
  } catch (err: any) {
    console.error("Video upload failed:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to save video file on server." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const rawName = req.nextUrl.searchParams.get("file") || "";
    const safeName = path.basename(rawName);
    if (!safeName || !/^[a-zA-Z0-9._-]+$/.test(safeName)) {
      return NextResponse.json({ error: "Invalid filename." }, { status: 400 });
    }

    const filePath = path.join(VIDEOS_DIR, safeName);
    await fs.unlink(filePath).catch(() => {});
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Failed to delete video." }, { status: 500 });
  }
}
