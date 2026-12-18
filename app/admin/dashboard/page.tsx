"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ShieldCheck,
  LogOut,
  FolderOpen,
  MessageSquare,
  Sparkles,
  Layers,
  Settings as SettingsIcon,
  Phone,
  Mail,
  MapPin,
  Clock,
  Trash2,
  Plus,
  TrendingUp,
  Star,
  Users,
  Grid,
  Search,
  CheckCircle2,
  Clock3,
  AlertTriangle,
  X,
  Menu,
  Bell,
  ArrowUpRight,
  ArrowUp,
  ArrowDown,
  Move,
  Upload,
  Eye,
  Edit,
  Sliders,
  Layout,
  Map,
  Compass,
  DollarSign,
  Film,
  Sparkles as HighlightIcon
} from "lucide-react";
import { apiService, normalizeCategory } from "@/lib/api";
import { app } from "@/lib/firebase";
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL } from "firebase/storage";
import { parseVideoSource } from "@/components/videos/ProjectVideos";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

type Tab =
  | "overview"
  | "hero"
  | "services"
  | "projects"
  | "packages"
  | "stats"
  | "enquiries"
  | "quotes"
  | "contact_details"
  | "cta_section"
  | "gallery"
  | "testimonials";

type PackageRoom = { room: string; items: string };

const EMPTY_PKG_FORM = {
  name: "",
  tagline: "",
  image: "",
  imageFile: null as File | null,
  serviceType: "Interior" as "Interior" | "Landscaping",
  rooms: [
    { room: "", items: "" },
    { room: "", items: "" },
    { room: "", items: "" },
  ] as PackageRoom[],
};

// Default packages — mirrors what PackageOffers.tsx shows as static fallback
const DEFAULT_PACKAGES = [
  {
    name: "HARMONY",
    tagline: "Smart interiors for a comfortable 2BHK home",
    image: "/images/package-interior-hero.jpg",
    rooms: [
      { room: "Foyer", items: ["Shoe rack unit with cabinets and shutters"] },
      { room: "Living Room", items: ["Premium TV display unit with aluminium profile & glass shutter"] },
      { room: "Dining Room", items: ["6 Seater dining table", "3 dining chairs", "1 dining bench (3-seater)"] },
      { room: "Master Bedroom", items: ["3-door soft-close hinged wardrobe", "Queen size bed with headboard", "2 open bedside tables"] },
      { room: "Guest Bedroom", items: ["3-door soft-close hinged wardrobe", "Queen size bed with headboard", "2 open bedside tables"] },
      { room: "Modular Kitchen", items: ["Bottom & overhead cabinets", "6 Hettich accessories (German-made, 15-yr warranty)", "Hood & Hob by Faber"] },
    ],
  },
  {
    name: "SIGNATURE",
    tagline: "Refined design & full woodwork for a 3BHK",
    image: "/images/package-interior-hero.jpg",
    rooms: [
      { room: "Foyer", items: ["Shoe rack unit with cabinets and shutters"] },
      { room: "Living Room", items: ["Premium TV display unit with aluminium profile & glass shutter", "Prayer unit with open storage"] },
      { room: "Dining Room", items: ["6-seater dining table", "3 dining chairs", "1 dining bench", "Custom living-dining partition"] },
      { room: "Master Bedroom", items: ["3-door soft-close hinged wardrobe", "Dressing unit with cabinet & drawer", "Custom study table", "Queen size bed with headboard", "2 bedside tables"] },
      { room: "Kids Room", items: ["Wardrobe up to ceiling", "Custom study table", "Queen size bed with headboard", "1 bedside table"] },
      { room: "Guest Bedroom", items: ["Wardrobe up to ceiling", "Queen size bed with headboard", "1 bedside table"] },
      { room: "Modular Kitchen", items: ["Top & bottom cabinets", "6 Hettich accessories", "Hood & Hob by Faber", "Accessories: Cutlery tray, plain basket, plate rack, bottle pull-out, waste bin pull-out, detergent holder"] },
    ],
  },
  {
    name: "GRANDEUR",
    tagline: "Luxury turnkey interiors for a premium 3BHK",
    image: "/images/package-interior-hero.jpg",
    rooms: [
      { room: "Foyer", items: ["Shoe rack & ledges", "Round mirror", "Cement wall texture"] },
      { room: "Living Room", items: ["Premium TV display unit", "Prayer unit", "Curtains with lining", "Super premium wall panelling", "Decorative clock", "3-seater sofa set with lounge", "4 cushions", "Designer carpet", "Centre table"] },
      { room: "Dining Room", items: ["6-seater dining table", "3 dining chairs", "1 dining bench", "Living-dining partition", "Wash area with frameless projected mirror", "Cement wall texture"] },
      { room: "Master Bedroom", items: ["Soft-close hinged wardrobe", "Dressing unit", "Custom study unit", "King size bed with headboard & bottom drawer", "2 double-drawer bedside tables", "Premium Roman blinds", "Single accent chair", "3 rolls wallpaper", "6\" Peps mattress", "Bed setting"] },
      { room: "Kids Bedroom", items: ["Queen size bed", "2 bedside tables", "Bed setting", "Mattress", "Wardrobe", "Custom study unit", "3 rolls wallpaper"] },
      { room: "Guest Bedroom", items: ["Queen size bed", "2 bedside tables", "Premium Roman blinds", "3 rolls wallpaper", "Mattress", "Bed setting", "Wardrobe", "1 coat primer + 2 coat premium emulsion"] },
      { room: "Kitchen", items: ["Top & bottom cabinets", "6 Hettich accessories", "Hood & Hob by Faber", "Accessories: Cutlery tray, plain basket, plate rack, bottle pull-out, waste bin pull-out, detergent holder"] },
    ],
  },
];


export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Stats Counters State
  const [stats, setStats] = useState({
    enquiries: 0,
    quotes: 0,
    projects: 0,
    galleryItems: 0,
    testimonials: 0,
  });

  // Data States
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);

  // Package Form State
  const [pkgForm, setPkgForm] = useState<typeof EMPTY_PKG_FORM>(EMPTY_PKG_FORM);
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [pkgSaving, setPkgSaving] = useState(false);

  // Reviews Admin State
  const [showAddReviewForm, setShowAddReviewForm] = useState(false);
  const [adminReviewSaving, setAdminReviewSaving] = useState(false);
  const [adminReviewForm, setAdminReviewForm] = useState({
    name: "",
    role: "",
    rating: 5,
    category: "Interior Design",
    text: "",
  });
  
  // Settings & Banner States
  const [settings, setSettings] = useState<any>({
    phone: "+91 88488 16939",
    email: "interiors.rexon@gmail.com",
    address: "JRVV+JF8 Veiloor, Kerala",
    timings: "9:30 AM - 7:00 PM",
    whatsapp: "918848816939",
    siteUrl: "https://rexoninteriors.com",
    metaTitle: "Rexon Interiors & Landscaping | Premium Design Services in Kerala",
    metaDescription: "Transform your spaces inside & out with Rexon Interiors and Landscaping. Discover premium interior designs, customized modular kitchens, residential & commercial works, and stunning landscape gardening in Kerala.",
    instagram: "https://www.instagram.com/rexon_interiors",
    facebook: "https://facebook.com",
    youtube: "https://www.youtube.com/@rexon_interiors",
    mapsUrl: "",
    
    // Counters
    clientSatisfaction: 98,
    projectCompletion: 120,
    propertiesLandscapes: 320,
    landscapesCreated: 320,
    yearsExperience: 12,
    happyClients: 1200,
    interiorsDesigned: 850,
    averageRating: "4.8",

    // Banner CTA
    ctaHeading: "Ready to Transform Your Space?",
    ctaSubtext: "Drop your number and our design expert will call you within 24 hours — completely free, zero obligation.",
    ctaBgType: "gradient",
    ctaBgColor: "from-[#546622] via-[#2E3A1E] to-[#89B036]",
    ctaBgImage: "",
    ctaBtnLabel: "Request Free Callback",
    
    // Hero Slider
    heroSlides: [],
  });

  // Create Form States
  const [newSlide, setNewSlide] = useState({
    image: "",
    title: "",
    highlight: "",
    subtext: "",
    imageFile: null as File | null,
  });

  const [serviceSaving, setServiceSaving] = useState(false);
  const [projectSaving, setProjectSaving] = useState(false);
  const [gallerySaving, setGallerySaving] = useState(false);
  const [newService, setNewService] = useState({
    title: "",
    icon: "Sofa",
    desc: "",
    tagline: "",
    featuresText: "",
    img: "",
    imageFile: null as File | null,
    color: "#7CB342",
    tag: "Interiors",
    showOnHome: true,
  });
  
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);

  const [newProject, setNewProject] = useState({
    title: "",
    category: "Interior",
    description: "",
    featured: false,
    tags: "Premium, Luxury",
    imagesText: "", // Comma-separated list of image URLs
    imageFiles: [] as File[],
  });

  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);

  const [newGallery, setNewGallery] = useState({
    title: "",
    category: "Interior",
    image: "",
    imageFile: null as File | null,
  });

  const [videoSaving, setVideoSaving] = useState(false);
  const [videoUploadProgress, setVideoUploadProgress] = useState<number | null>(null);
  const videoFileInputRef = useRef<HTMLInputElement | null>(null);
  const [newVideo, setNewVideo] = useState({
    title: "",
    category: "Interior",
    videoUrl: "",
    videoFile: null as File | null,
    isHighlightedOnHome: false,
  });

  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    // Authenticate admin
    const token = localStorage.getItem("rexon_admin_token");
    if (!token) {
      router.push("/admin");
      return;
    }
    loadAllDashboardData();
  }, [router]);

  const loadAllDashboardData = async () => {
    try {
      setLoading(true);
      
      let rawEnquiries: any[] = [];
      try {
        rawEnquiries = await apiService.getEnquiries();
      } catch (e) {
        console.warn("Failed fetching enquiries");
      }

      let projList: any[] = [];
      try {
        projList = await apiService.getProjects();
      } catch (e) {
        console.warn("Failed fetching projects");
      }

      let galList: any[] = [];
      try {
        const rawGal = await apiService.getGallery();
        // Normalize category names on load (fixes Firestore typos like "SWIMMIMG POOL")
        galList = (rawGal || []).map((g: any) => ({
          ...g,
          category: normalizeCategory(g.category || ""),
        }));
      } catch (e) {
        console.warn("Failed fetching gallery");
      }

      let vidList: any[] = [];
      try {
        const rawVids = await apiService.getVideos();
        vidList = (rawVids || []).map((v: any) => ({
          ...v,
          category: normalizeCategory(v.category || "Interior"),
        }));
      } catch (e) {
        console.warn("Failed fetching videos");
      }

      let testList: any[] = [];
      try {
        testList = await apiService.getTestimonials();
      } catch (e) {
        console.warn("Failed fetching testimonials");
      }

      let servsList: any[] = [];
      try {
        servsList = await apiService.getServices();
      } catch (e) {
        console.warn("Failed fetching services");
      }

      let pkgList: any[] = [];
      try {
        pkgList = await apiService.getPackages();
      } catch (e) {
        console.warn("Failed fetching packages");
      }

      let setts: any = null;
      try {
        setts = await apiService.getSettings();
      } catch (e) {
        console.warn("Failed fetching settings");
      }

      setEnquiries(rawEnquiries || []);
      setProjects(projList || []);
      setGallery(galList || []);
      setVideos(vidList || []);
      setTestimonials(testList || []);
      setServices(servsList || []);
      setPackages(pkgList || []);
      if (setts) setSettings(setts);

      // Split leads list locally
      const contacts = (rawEnquiries || []).filter(
        (e) => !e.source || e.source.toLowerCase().includes("contact") || e.source.toLowerCase().includes("page")
      );
      const quotes = (rawEnquiries || []).filter(
        (e) => e.source && (e.source.toLowerCase().includes("quote") || e.source.toLowerCase().includes("callback"))
      );

      setStats({
        enquiries: contacts.length,
        quotes: quotes.length,
        projects: (projList || []).length,
        galleryItems: (galList || []).length,
        testimonials: (testList || []).length,
      });

    } catch (err) {
      console.error("Dashboard fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Helper: Simulated Cloudinary Upload (returns local preview URL or pastes preset)
  const compressImageToDataUrl = (file: File, maxWidth = 1000, quality = 0.78): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read image file"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(reader.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const uploadSingleFile = async (file: File): Promise<string> => {
    const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      return await compressImageToDataUrl(file);
    }
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", UPLOAD_PRESET);
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: "POST",
        body: formData,
      });
      if (!response.ok) return await compressImageToDataUrl(file);
      const data = await response.json();
      return data.secure_url || (await compressImageToDataUrl(file));
    } catch (err) {
      return await compressImageToDataUrl(file);
    }
  };

  const uploadVideoFile = async (file: File): Promise<string> => {
    const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    // 1. Cloudinary video upload if configured
    if (CLOUD_NAME && UPLOAD_PRESET) {
      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", UPLOAD_PRESET);
        const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/upload`, {
          method: "POST",
          body: formData,
        });
        if (response.ok) {
          const data = await response.json();
          if (data.secure_url) return data.secure_url;
        }
      } catch (err) {
        console.warn("Cloudinary video upload failed, trying next method:", err);
      }
    }

    // 2. Next.js local/node server upload (/api/upload-video -> public/uploads/videos)
    // Skip >4MB direct server POST on remote serverless hosts (e.g. Vercel 4.5MB limit) to avoid 413 errors
    const host = typeof window !== "undefined" ? window.location.hostname : "";
    const isLocalHost =
      host === "localhost" ||
      host === "127.0.0.1" ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host);

    if (isLocalHost || file.size <= 4 * 1024 * 1024) {
      try {
        // Fast 0-byte writability probe so mobile never uploads MBs to a read-only server
        const checkRes = await fetch("/api/upload-video", { method: "GET" });
        const checkData = checkRes.ok ? await checkRes.json().catch(() => ({})) : {};
        if (checkData?.writable) {
          const serverForm = new FormData();
          serverForm.append("file", file);
          const res = await fetch("/api/upload-video", {
            method: "POST",
            body: serverForm,
          });
          if (res.ok) {
            const data = await res.json();
            if (data?.url) return data.url;
          }
        }
      } catch (err) {
        console.warn("Server video upload failed, trying cloud storage:", err);
      }
    }

    // 3. Firebase Storage fallback (only when Storage bucket env is explicitly configured, short retry cap)
    if (process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET && process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
      try {
        const storage = getStorage(app);
        storage.maxUploadRetryTime = 5000;
        storage.maxOperationRetryTime = 5000;
        const safeName = (file.name || "video.mp4").replace(/[^a-zA-Z0-9._-]+/g, "-");
        const fileRef = storageRef(storage, `videos/${Date.now()}-${safeName}`);
        await uploadBytes(fileRef, file, { contentType: file.type || "video/mp4" });
        return await getDownloadURL(fileRef);
      } catch (err) {
        console.warn("Firebase Storage video upload failed, trying Firestore chunked upload:", err);
      }
    }

    // 4. Fast 6x-parallel chunked Firestore upload (works on mobile & serverless up to 25 MB)
    return await apiService.uploadVideoChunksToFirestore(file, (pct) => {
      setVideoUploadProgress(pct);
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("rexon_admin_token");
    router.push("/admin");
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await apiService.updateEnquiryStatus(id, newStatus);
      setEnquiries((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: newStatus } : e))
      );
    } catch (err) {
      setEnquiries((prev) =>
        prev.map((e) => (e._id === id ? { ...e, status: newStatus } : e))
      );
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!confirm("Are you sure you want to delete this submission?")) return;
    try {
      await apiService.deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
      alert("Submission deleted successfully.");
    } catch (err) {
      setEnquiries((prev) => prev.filter((e) => e._id !== id));
    }
  };

  // --- Services CRUD ---
  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title || serviceSaving) return;

    setServiceSaving(true);
    try {
      let imgUrl = newService.img;
      if (newService.imageFile) {
        imgUrl = await uploadSingleFile(newService.imageFile);
      }

      const featArr = newService.featuresText
        ? newService.featuresText.split("\n").map((f) => f.trim()).filter(Boolean)
        : undefined;

      const payload = {
        title: newService.title,
        icon: newService.icon,
        desc: newService.desc,
        tagline: newService.tagline,
        color: newService.color,
        tag: newService.tag,
        showOnHome: newService.showOnHome,
        img: imgUrl,
        image: imgUrl,
        slug: newService.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        features: featArr && featArr.length > 0 ? featArr : undefined,
      };

      if (editingServiceId) {
        // Edit service
        const updated = await apiService.updateServiceDirect(editingServiceId, payload);
        setServices((prev) => prev.map((s) => (s._id === editingServiceId ? updated : s)));
        alert("Service updated successfully!");
        setEditingServiceId(null);
      } else {
        // Add new service (or update existing if normalized title already exists)
        const added = await apiService.createServiceDirect(payload);
        setServices((prev) =>
          prev.some((s) => s._id === added._id)
            ? prev.map((s) => (s._id === added._id ? added : s))
            : [added, ...prev]
        );
        alert("Service saved successfully!");
      }
      setNewService({
        title: "",
        icon: "Sofa",
        desc: "",
        tagline: "",
        featuresText: "",
        img: "",
        imageFile: null,
        color: "#7CB342",
        tag: "Interiors",
        showOnHome: true,
      });
    } catch (err) {
      alert("Error saving service!");
    } finally {
      setServiceSaving(false);
    }
  };

  const handleToggleServiceHome = async (id: string, currentVal: boolean) => {
    try {
      const match = services.find((s) => s._id === id);
      if (!match) return;
      const updatedObj = { ...match, showOnHome: !currentVal };
      await apiService.updateServiceDirect(id, updatedObj);
      setServices((prev) => prev.map((s) => (s._id === id ? updatedObj : s)));
    } catch (e) {
      console.warn("Failed toggling service showOnHome");
    }
  };

  const handleEditService = (service: any) => {
    setEditingServiceId(service._id);
    const featStr = Array.isArray(service.features)
      ? service.features.join("\n")
      : typeof service.features === "string"
      ? service.features
      : "";

    setNewService({
      title: service.title || service.name || "",
      icon: service.icon || "Sofa",
      desc: service.desc || service.description || "",
      tagline: service.tagline || "",
      featuresText: featStr,
      img: service.img || service.image || "",
      imageFile: null,
      color: service.color || "#7CB342",
      tag: service.tag || "Interiors",
      showOnHome: service.showOnHome !== false,
    });
  };

  const handleDeleteService = async (id: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      await apiService.deleteService(id);
      setServices((prev) => prev.filter((s) => s._id !== id));
      alert("Service deleted.");
    } catch (err) {
      setServices((prev) => prev.filter((s) => s._id !== id));
    }
  };

  // --- Portfolio CRUD ---
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProject.title || projectSaving) return;

    setProjectSaving(true);
    try {
      // Collate images from text URLs
      let imagesArr = newProject.imagesText
        .split(",")
        .map((url) => url.trim())
        .filter((url) => url.length > 0);

      // Process uploaded files if any
      if (newProject.imageFiles.length > 0) {
        for (const file of newProject.imageFiles) {
          const uploadedUrl = await uploadSingleFile(file);
          if (uploadedUrl) imagesArr.push(uploadedUrl);
        }
      }

      // Add cover image as the first image
      const primaryImage = imagesArr[0] || "https://images.unsplash.com/photo-1618219908412-a29a1bb7b86e?auto=format&fit=crop&w=600&q=80";

      const projectData = {
        title: newProject.title,
        category: newProject.category,
        description: newProject.description,
        featured: newProject.featured,
        tags: newProject.tags.split(",").map((t) => t.trim()).filter((t) => t.length > 0),
        images: imagesArr,
        image: primaryImage,
      };

      if (editingProjectId) {
        const updated = await apiService.updateProjectDirect(editingProjectId, projectData);
        setProjects((prev) => prev.map((p) => (p._id === editingProjectId ? updated : p)));
        alert("Portfolio entry updated!");
        setEditingProjectId(null);
      } else {
        const added = await apiService.createProjectDirect(projectData);
        setProjects((prev) => [added, ...prev]);
        alert("Portfolio entry published!");
      }

      setNewProject({
        title: "",
        category: "Interior",
        description: "",
        featured: false,
        tags: "Premium, Luxury",
        imagesText: "",
        imageFiles: [],
      });
    } catch (err) {
      alert("Error saving project portfolio.");
    } finally {
      setProjectSaving(false);
    }
  };

  const handleEditProject = (proj: any) => {
    setEditingProjectId(proj._id);
    setNewProject({
      title: proj.title || "",
      category: proj.category || "Interior",
      description: proj.description || "",
      featured: proj.featured === true || proj.featured === "true",
      tags: proj.tags ? (Array.isArray(proj.tags) ? proj.tags.join(", ") : proj.tags) : "Premium, Luxury",
      imagesText: proj.images ? (Array.isArray(proj.images) ? proj.images.join(", ") : proj.image || "") : proj.image || "",
      imageFiles: [],
    });
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      await apiService.deleteProject(id);
      setProjects((prev) => prev.filter((p) => p._id !== id));
      alert("Project deleted.");
    } catch (err) {
      setProjects((prev) => prev.filter((p) => p._id !== id));
    }
  };

  // --- Hero Banner slideshow CRUD & Reordering ---
  const handleAddHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    let imgUrl = newSlide.image;

    if (newSlide.imageFile) {
      imgUrl = await uploadSingleFile(newSlide.imageFile);
    }

    if (!imgUrl) {
      alert("Please upload a file or paste an Unsplash image URL.");
      return;
    }

    const newSlideObj = {
      image: imgUrl,
      title: newSlide.title || "Premium Transformations",
      highlight: newSlide.highlight || "Rexon Interiors",
      subtext: newSlide.subtext || "Dynamic modern design crafted locally.",
    };

    const updatedSlides = [...(settings.heroSlides || []), newSlideObj];
    const newSettings = { ...settings, heroSlides: updatedSlides };
    
    try {
      await apiService.updateSettings(newSettings);
      setSettings(newSettings);
      alert("Hero slide added successfully!");
      setNewSlide({ image: "", title: "", highlight: "", subtext: "", imageFile: null });
    } catch (err) {
      alert("Error adding hero slide.");
    }
  };

  const handleDeleteHeroSlide = async (index: number) => {
    if (!confirm("Delete this hero banner slide image?")) return;
    const filteredSlides = (settings.heroSlides || []).filter((_: any, i: number) => i !== index);
    const newSettings = { ...settings, heroSlides: filteredSlides };

    try {
      await apiService.updateSettings(newSettings);
      setSettings(newSettings);
      alert("Hero slide removed!");
    } catch (err) {
      alert("Error removing hero slide.");
    }
  };

  const handleReorderHeroSlide = async (index: number, direction: "up" | "down") => {
    const currentSlides = [...(settings.heroSlides || [])];
    if (direction === "up" && index === 0) return;
    if (direction === "down" && index === currentSlides.length - 1) return;

    const swapIndex = direction === "up" ? index - 1 : index + 1;
    const temp = currentSlides[index];
    currentSlides[index] = currentSlides[swapIndex];
    currentSlides[swapIndex] = temp;

    const newSettings = { ...settings, heroSlides: currentSlides };
    try {
      await apiService.updateSettings(newSettings);
      setSettings(newSettings);
    } catch (err) {
      console.warn("Failed reordering slides");
    }
  };

  // --- Dynamic Stats Counters CRUD ---
  const handleUpdateStatsSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const landscapesVal = Number(settings.landscapesCreated ?? settings.propertiesLandscapes) || 0;
      const sanitizedSettings = {
        ...settings,
        clientSatisfaction: Number(settings.clientSatisfaction) || 0,
        averageRating: String(settings.averageRating ?? "4.8"),
        projectCompletion: Number(settings.projectCompletion) || 0,
        propertiesLandscapes: landscapesVal,
        landscapesCreated: landscapesVal,
        yearsExperience: Number(settings.yearsExperience) || 0,
        happyClients: Number(settings.happyClients) || 0,
        interiorsDesigned: Number(settings.interiorsDesigned) || 0,
      };
      await apiService.updateSettings(sanitizedSettings);
      setSettings(sanitizedSettings);
      alert("Dynamic statistics counters updated successfully!");
    } catch (err) {
      alert("Error updating counters.");
    }
  };

  // --- Ready to Transform Section CRUD ---
  const handleUpdateCTASettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiService.updateSettings(settings);
      alert("Callback section configurations saved successfully!");
    } catch (err) {
      alert("Error updating CTA section.");
    }
  };

  // --- Gallery CRUD ---
  const handleCreateGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (gallerySaving) return;

    setGallerySaving(true);
    try {
      let imgUrl = newGallery.image;
      if (newGallery.imageFile) {
        imgUrl = await uploadSingleFile(newGallery.imageFile);
      }
      if (!imgUrl || !newGallery.title) return;

      const added = await apiService.createGalleryItemDirect({
        title: newGallery.title,
        category: normalizeCategory(newGallery.category),
        image: imgUrl,
      });
      setGallery((prev) => [added, ...prev]);
      alert("Gallery item published successfully!");
      setNewGallery({ title: "", category: services[0]?.title || services[0]?.name || "Interior", image: "", imageFile: null });
    } catch (err) {
      alert("Error adding gallery image.");
    } finally {
      setGallerySaving(false);
    }
  };

  const handleDeleteGallery = async (id: string) => {
    if (!confirm("Are you sure you want to delete this gallery item?")) return;
    try {
      await apiService.deleteGalleryItem(id);
      setGallery((prev) => prev.filter((g) => g._id !== id));
      alert("Gallery item deleted.");
    } catch (err) {
      setGallery((prev) => prev.filter((g) => g._id !== id));
    }
  };

  // --- Gallery Videos CRUD ---
  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (videoSaving) return;

    if (!newVideo.title.trim()) {
      alert("Please enter a video title.");
      return;
    }

    setVideoSaving(true);
    setVideoUploadProgress(null);
    try {
      let resolvedVideoUrl = newVideo.videoUrl.trim();
      if (newVideo.videoFile) {
        resolvedVideoUrl = await uploadVideoFile(newVideo.videoFile);
      }

      if (!resolvedVideoUrl) {
        alert("Please paste a video URL or upload a video file.");
        return;
      }

      const added = await apiService.createVideoDirect({
        title: newVideo.title.trim(),
        category: normalizeCategory(newVideo.category),
        videoUrl: resolvedVideoUrl,
        isHighlightedOnHome: newVideo.isHighlightedOnHome,
      });

      setVideos((prev) => {
        const updatedPrev = newVideo.isHighlightedOnHome
          ? prev.map((v) => ({ ...v, isHighlightedOnHome: false }))
          : prev;
        return [added, ...updatedPrev];
      });

      alert("Video published successfully!");
      setNewVideo({
        title: "",
        category: services[0]?.title || services[0]?.name || "Interior",
        videoUrl: "",
        videoFile: null,
        isHighlightedOnHome: false,
      });
      if (videoFileInputRef.current) {
        videoFileInputRef.current.value = "";
      }
    } catch (err: any) {
      alert(err?.message || "Error uploading video.");
    } finally {
      setVideoSaving(false);
      setVideoUploadProgress(null);
    }
  };

  const handleToggleHighlightVideo = async (video: any) => {
    const nextTargetId = video.isHighlightedOnHome ? null : video._id;
    try {
      await apiService.setHighlightedHomeVideo(nextTargetId);
      setVideos((prev) =>
        prev.map((v) => ({
          ...v,
          isHighlightedOnHome: nextTargetId !== null && v._id === nextTargetId,
        }))
      );
    } catch (err) {
      alert("Failed to update Home highlight video.");
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (!confirm("Are you sure you want to delete this video?")) return;
    const target = videos.find((v) => v._id === id);
    try {
      await apiService.deleteVideo(id);
      if (target?.videoUrl?.startsWith("/api/videos/db-")) {
        const uploadId = target.videoUrl.replace("/api/videos/db-", "");
        await apiService.deleteChunkedVideo(uploadId).catch(() => {});
      } else if (target?.videoUrl?.startsWith("/api/videos/")) {
        const fileName = target.videoUrl.replace("/api/videos/", "");
        await fetch(`/api/upload-video?file=${encodeURIComponent(fileName)}`, { method: "DELETE" }).catch(() => {});
      }
      setVideos((prev) => prev.filter((v) => v._id !== id));
      alert("Video deleted.");
    } catch (err) {
      setVideos((prev) => prev.filter((v) => v._id !== id));
    }
  };

  // --- Testimonials CRUD ---
  const handleAddAdminReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReviewForm.name.trim() || !adminReviewForm.text.trim()) {
      alert("Please provide both client name and review text.");
      return;
    }
    setAdminReviewSaving(true);
    try {
      const payload = {
        name: adminReviewForm.name.trim(),
        role: adminReviewForm.role.trim() || "Homeowner",
        designation: adminReviewForm.role.trim() || "Homeowner",
        rating: Number(adminReviewForm.rating) || 5,
        category: adminReviewForm.category,
        projectType: adminReviewForm.category === "Landscaping" || adminReviewForm.category === "Garden Design" ? "Landscaping" : "Interior",
        text: adminReviewForm.text.trim(),
        comment: adminReviewForm.text.trim(),
      };
      const created = await apiService.submitTestimonial(payload);
      setTestimonials((prev) => [created, ...prev]);
      setStats((prev) => ({ ...prev, testimonials: prev.testimonials + 1 }));
      setAdminReviewForm({ name: "", role: "", rating: 5, category: "Interior Design", text: "" });
      setShowAddReviewForm(false);
      alert("Customer review published successfully!");
    } catch (err) {
      alert("Failed to publish review.");
    } finally {
      setAdminReviewSaving(false);
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm("Delete this customer testimonial review?")) return;
    try {
      await apiService.deleteTestimonial(id);
      setTestimonials((prev) => prev.filter((t) => t._id !== id));
      setStats((prev) => ({ ...prev, testimonials: Math.max(0, prev.testimonials - 1) }));
      alert("Testimonial removed.");
    } catch (err) {
      setTestimonials((prev) => prev.filter((t) => t._id !== id));
      setStats((prev) => ({ ...prev, testimonials: Math.max(0, prev.testimonials - 1) }));
    }
  };

  // --- General Global Business Settings Update ---
  const handleUpdateGeneralSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiService.updateSettings(settings);
      alert("Business and SEO configurations saved successfully!");
    } catch (err) {
      alert("Failed saving general settings.");
    }
  };

  // ── Package CRUD Handlers ────────────────────────────────────────────────
  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pkgForm.name) return;
    setPkgSaving(true);
    try {
      let imgUrl = pkgForm.image;
      if (pkgForm.imageFile) {
        imgUrl = await uploadSingleFile(pkgForm.imageFile);
      }
      // Serialize rooms: convert comma-string items → string[] per room
      const roomsSerialized = pkgForm.rooms
        .filter((r) => r.room.trim() && r.items.trim())
        .map((r) => ({
          room: r.room.trim(),
          items: r.items.split("\n").map((s: string) => s.trim()).filter(Boolean),
        }));
      const payload = {
        name: pkgForm.name.trim().toUpperCase(),
        tagline: pkgForm.tagline.trim(),
        image: imgUrl,
        serviceType: pkgForm.serviceType,
        rooms: roomsSerialized,
      };
      if (editingPkgId) {
        const updated = await apiService.updatePackageDirect(editingPkgId, payload);
        setPackages((prev) => prev.map((p) => (p._id === editingPkgId ? updated : p)));
        alert("Package updated successfully!");
        setEditingPkgId(null);
      } else {
        const added = await apiService.createPackageDirect(payload);
        setPackages((prev) => [...prev, added]);
        alert("Package published successfully!");
      }
      setPkgForm(EMPTY_PKG_FORM);
    } catch (err) {
      alert("Error saving package.");
    } finally {
      setPkgSaving(false);
    }
  };

  const handleEditPackage = (pkg: any) => {
    setEditingPkgId(pkg._id);
    // Deserialize rooms back to textarea strings
    const rooms = (pkg.rooms || []).map((r: any) => ({
      room: r.room || "",
      items: Array.isArray(r.items) ? r.items.join("\n") : r.items || "",
    }));
    // Pad to at least 6 rows
    while (rooms.length < 6) rooms.push({ room: "", items: "" });
    setPkgForm({
      name: pkg.name || "",
      tagline: pkg.tagline || "",
      image: pkg.image || "",
      imageFile: null,
      serviceType: pkg.serviceType || "Interior",
      rooms,
    });
  };

  const handleDeletePackage = async (id: string) => {
    if (!confirm("Delete this package? This cannot be undone.")) return;
    try {
      await apiService.deletePackage(id);
      setPackages((prev) => prev.filter((p) => p._id !== id));
      alert("Package deleted.");
    } catch (err) {
      setPackages((prev) => prev.filter((p) => p._id !== id));
    }
  };

  const updatePkgRoom = (idx: number, field: "room" | "items", val: string) => {
    const updated = pkgForm.rooms.map((r, i) => (i === idx ? { ...r, [field]: val } : r));
    setPkgForm({ ...pkgForm, rooms: updated });
  };

  const addPkgRoom = () =>
    setPkgForm({ ...pkgForm, rooms: [...pkgForm.rooms, { room: "", items: "" }] });

  const removePkgRoom = (idx: number) =>
    setPkgForm({ ...pkgForm, rooms: pkgForm.rooms.filter((_, i) => i !== idx) });

  const handleSeedDefaultPackages = async () => {
    const msg = packages.length > 0
      ? `There are already ${packages.length} package(s) in the database.\n\nClick OK to ADD the 3 default packages alongside them, or Cancel to abort.`
      : "This will add the 3 default packages (HARMONY, SIGNATURE, GRANDEUR) to the database. Continue?";
    if (!confirm(msg)) return;
    setPkgSaving(true);
    try {
      const added: any[] = [];
      for (const pkg of DEFAULT_PACKAGES) {
        const result = await apiService.createPackageDirect(pkg);
        added.push(result);
      }
      setPackages((prev) => [...prev, ...added]);
      alert(`✅ ${added.length} default packages added successfully! They are now live on the website.`);
    } catch (err) {
      alert("❌ Failed to seed default packages. Please try again.");
    } finally {
      setPkgSaving(false);
    }
  };



  const navLinks = [
    { id: "overview", label: "Dashboard Overview", icon: <TrendingUp className="w-5 h-5 shrink-0" /> },
    { id: "hero", label: "Hero Banner Management", icon: <Layout className="w-5 h-5 shrink-0" /> },
    { id: "services", label: "Services Manager", icon: <Layers className="w-5 h-5 shrink-0" /> },
    { id: "projects", label: "Portfolio Recent Work", icon: <FolderOpen className="w-5 h-5 shrink-0" /> },
    { id: "packages", label: "Package Offers Manager", icon: <DollarSign className="w-5 h-5 shrink-0" /> },
    { id: "stats", label: "Counters & Metrics", icon: <Sliders className="w-5 h-5 shrink-0" /> },
    { id: "enquiries", label: "Contact Us Messages", icon: <Mail className="w-5 h-5 shrink-0" /> },
    { id: "quotes", label: "Free Quote Requests", icon: <DollarSign className="w-5 h-5 shrink-0" /> },
    { id: "contact_details", label: "Site Settings & Contact", icon: <SettingsIcon className="w-5 h-5 shrink-0" /> },
    { id: "cta_section", label: "CTA Transform Banner", icon: <Sparkles className="w-5 h-5 shrink-0" /> },
    { id: "gallery", label: "Gallery Masonry", icon: <Grid className="w-5 h-5 shrink-0" /> },
    { id: "testimonials", label: "Reviews Manager", icon: <MessageSquare className="w-5 h-5 shrink-0" /> },
  ];

  // Filtering leads into separate channels
  const filteredContactEnquiries = enquiries.filter(
    (e) =>
      (!e.source || e.source.toLowerCase().includes("contact") || e.source.toLowerCase().includes("page")) &&
      (e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.phone.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const filteredQuoteRequests = enquiries.filter(
    (e) =>
      e.source &&
      (e.source.toLowerCase().includes("quote") || e.source.toLowerCase().includes("callback")) &&
      (e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.phone.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Icon options dictionary
  const iconOptions = ["Sofa", "ChefHat", "TreePine", "Paintbrush", "Layers", "Flower2", "Lightbulb", "Hammer", "BrickWall", "Droplets"];

  return (
    <main className="min-h-dvh bg-[#F9F8F5] text-[#3A3A3A] flex flex-row overflow-hidden font-sans">
      
      {/* 1. Desktop Persistent Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-72" : "w-20"
        } bg-white border-r border-[#EBEAE5] h-screen sticky top-0 flex flex-col justify-between hidden md:flex transition-all duration-300 ease-out z-30 flex-shrink-0`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand header */}
          <div className="px-6 py-5 border-b border-[#EBEAE5] flex items-center justify-between shrink-0">
            {sidebarOpen ? (
              <span className="flex items-center gap-2.5">
                <img
                  src="/rexon-logob.png"
                  alt="Rexon Logo"
                  className="h-10 w-auto object-contain bg-white rounded-xl px-2.5 py-1 shadow-sm border border-[#EBEAE5]"
                />
                <span className="text-[11px] font-bold bg-[#89B036]/15 text-[#89B036] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Admin
                </span>
              </span>
            ) : (
              <ShieldCheck className="w-6 h-6 text-[#89B036] mx-auto animate-pulse" />
            )}
          </div>

          {/* Nav Links list */}
          <nav className="p-4 space-y-1.5 mt-2 flex-1 overflow-y-auto overscroll-contain">
            {navLinks.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                title={!sidebarOpen ? tab.label : undefined}
                className={`w-full flex items-center ${sidebarOpen ? "gap-3.5 px-4" : "justify-center px-2"} py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 cursor-pointer active:scale-[0.98] ${
                  activeTab === tab.id
                    ? "bg-[#89B036] text-white shadow-md shadow-[#89B036]/20"
                    : "text-[#545454] hover:text-[#3A3A3A] hover:bg-gray-100/70"
                }`}
              >
                {tab.icon}
                {sidebarOpen && <span className="truncate">{tab.label}</span>}
              </button>
            ))}
          </nav>
        </div>

        {/* Logout bottom */}
        <div className="p-4 border-t border-[#EBEAE5] shrink-0">
          <button
            onClick={handleLogout}
            title={!sidebarOpen ? "Logout" : undefined}
            className={`w-full flex items-center ${sidebarOpen ? "gap-3.5 px-4" : "justify-center px-2"} py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-red-500 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer active:scale-[0.98]`}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {sidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* 2. Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280, mass: 0.8 }}
              className="fixed top-0 bottom-0 left-0 w-[84vw] max-w-[320px] h-dvh bg-white border-r border-[#EBEAE5] z-50 p-5 flex flex-col justify-between md:hidden shadow-2xl"
            >
              <div className="flex flex-col flex-1 min-h-0">
                <div className="flex justify-between items-center pb-4 border-b border-[#EBEAE5] shrink-0">
                  <span className="flex items-center gap-2.5">
                    <img
                      src="/rexon-logob.png"
                      alt="Rexon Logo"
                      className="h-10 w-auto object-contain bg-white rounded-xl px-2.5 py-1 shadow-sm border border-[#EBEAE5]"
                    />
                    <span className="text-[11px] font-bold bg-[#89B036]/15 text-[#89B036] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      Admin
                    </span>
                  </span>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close navigation menu"
                    className="p-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200 text-gray-500 hover:text-gray-700 cursor-pointer active:scale-95 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <nav className="space-y-1.5 mt-4 flex-1 overflow-y-auto overscroll-contain pr-1 pb-2">
                  {navLinks.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as Tab);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-[13px] font-bold uppercase tracking-wider transition-all duration-200 active:scale-[0.98] ${
                        activeTab === tab.id
                          ? "bg-[#89B036] text-white shadow-md shadow-[#89B036]/20"
                          : "text-[#545454] hover:text-[#3A3A3A] hover:bg-gray-100/80"
                      }`}
                    >
                      {tab.icon}
                      <span className="truncate">{tab.label}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="border-t border-[#EBEAE5] pt-4 shrink-0">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-[13px] font-bold uppercase tracking-wider text-red-500 hover:text-red-600 hover:bg-red-50 transition-all active:scale-[0.98]"
                >
                  <LogOut className="w-5 h-5 shrink-0" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* 3. Main Dashboard Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col bg-[#F9F8F5] overflow-y-auto h-dvh scroll-smooth relative">
        
        {/* Styled Admin Top Bar */}
        <header className="bg-white/85 backdrop-blur-md border-b border-[#EBEAE5] py-3.5 sm:py-4 px-4 sm:px-8 flex justify-between items-center sticky top-0 z-20 shadow-xs">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle sidebar"
              className="p-2 text-gray-500 hover:text-[#3A3A3A] hover:bg-gray-100 rounded-xl hidden md:block cursor-pointer transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="p-2.5 bg-gray-100/80 text-[#3A3A3A] hover:bg-gray-200/80 rounded-xl block md:hidden cursor-pointer active:scale-95 transition-all"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">Admin</p>
              <h2 className="text-sm sm:text-base font-extrabold text-[#3A3A3A] mt-1 capitalize leading-none tracking-wide truncate">
                {navLinks.find((t) => t.id === activeTab)?.label || "Dashboard"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Live active connection */}
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[9px] font-bold uppercase bg-green-500/10 text-green-600 px-3 py-1 rounded-full border border-green-500/20">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
              Live Sync
            </span>

            {/* Notification bell */}
            <button className="p-2 bg-gray-550 border border-gray-200 text-[#545454] rounded-full transition-colors relative cursor-pointer hover:bg-gray-100">
              <Bell className="w-3.5 h-3.5" />
              <span className="absolute top-1 right-1 flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
              </span>
            </button>

            {/* Administrator profile avatar */}
            <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#89B036] to-[#546622] flex items-center justify-center text-white text-xs font-black shadow-sm">
                A
              </div>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-bold text-[#3A3A3A] leading-none">Administrator</p>
                <p className="text-[8px] font-semibold text-[#89B036] uppercase tracking-widest mt-1">Super User</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Dashboard Tab Content */}
        <div className="p-3.5 sm:p-6 lg:p-8 flex-1">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-48">
              <div className="w-8 h-8 border-3 border-[#89B036] border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest animate-pulse">Syncing Cloud Database...</p>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-8"
            >
              
              {/* ── TAB 1: OVERVIEW ── */}
              {activeTab === "overview" && (
                <>
                  {/* Metric Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                    {[
                      { title: "New Leads", count: stats.enquiries, tab: "enquiries" as Tab, icon: <Mail className="w-4 h-4 text-[#89B036]" />, color: "#89B036" },
                      { title: "Quote Requests", count: stats.quotes, tab: "quotes" as Tab, icon: <DollarSign className="w-4 h-4 text-emerald-500" />, color: "#10B981" },
                      { title: "Projects", count: stats.projects, tab: "projects" as Tab, icon: <FolderOpen className="w-4 h-4 text-amber-500" />, color: "#F59E0B" },
                      { title: "Reviews", count: stats.testimonials, tab: "testimonials" as Tab, icon: <MessageSquare className="w-4 h-4 text-violet-500" />, color: "#8B5CF6" },
                    ].map((card, idx) => (
                      <div
                        key={idx}
                        onClick={() => setActiveTab(card.tab)}
                        role="button"
                        tabIndex={0}
                        className="bg-white border border-[#EBEAE5] hover:border-[#89B036]/60 rounded-3xl p-5 relative overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group active:scale-[0.98]"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest group-hover:text-[#89B036] transition-colors">{card.title}</p>
                            <p className="text-2xl font-bold mt-2 text-[#3A3A3A] font-serif">{card.count}</p>
                          </div>
                          <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center border group-hover:scale-110 transition-transform duration-300"
                            style={{ backgroundColor: `${card.color}10`, borderColor: `${card.color}25` }}
                          >
                            {card.icon}
                          </div>
                        </div>

                        {/* Card Footer Link */}
                        <div className="mt-4 pt-3 border-t border-[#EBEAE5]/70 flex items-center justify-between text-[10px] font-bold text-gray-400 group-hover:text-[#89B036] transition-colors">
                          <span className="uppercase tracking-wider">Open {card.title}</span>
                          <span className="group-hover:translate-x-1 transition-transform text-xs">&rarr;</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* System audit log split */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                    
                    {/* Dynamic Status Activity Logs */}
                    <div className="bg-white border border-[#EBEAE5] rounded-3xl p-5 sm:p-6 lg:col-span-2 shadow-xs">
                      <h4 className="text-xs font-bold text-[#3A3A3A] mb-5 flex items-center gap-2 uppercase tracking-wider text-gray-400">
                        <Sparkles className="w-4 h-4 text-[#89B036]" />
                        Website Status
                      </h4>
                      <div className="space-y-4 text-xs">
                        <div
                          onClick={() => setActiveTab("hero")}
                          role="button"
                          tabIndex={0}
                          className="p-4 bg-gray-50/50 hover:bg-[#89B036]/5 border border-[#EBEAE5] hover:border-[#89B036]/40 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 group active:scale-[0.99]"
                        >
                          <div>
                            <p className="font-bold text-[#3A3A3A] group-hover:text-[#89B036] transition-colors">Home Banner</p>
                            <p className="text-gray-400 text-[10px] mt-0.5">Slides shown at the top of the homepage</p>
                          </div>
                          <span className="text-[10px] font-bold text-[#89B036] bg-[#89B036]/10 px-3 py-1 rounded-lg border border-[#89B036]/15 group-hover:bg-[#89B036] group-hover:text-white transition-all flex items-center gap-1">
                            {settings.heroSlides?.length || 0} Slides &rarr;
                          </span>
                        </div>
                        <div
                          onClick={() => setActiveTab("services")}
                          role="button"
                          tabIndex={0}
                          className="p-4 bg-gray-50/50 hover:bg-amber-50/60 border border-[#EBEAE5] hover:border-amber-300 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 group active:scale-[0.99]"
                        >
                          <div>
                            <p className="font-bold text-[#3A3A3A] group-hover:text-amber-600 transition-colors">Featured Services</p>
                            <p className="text-gray-400 text-[10px] mt-0.5">Services shown on the homepage</p>
                          </div>
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-lg border border-amber-100 group-hover:bg-amber-500 group-hover:text-white transition-all flex items-center gap-1">
                            {services.filter(s => s.showOnHome).length} Featured &rarr;
                          </span>
                        </div>
                        <div
                          onClick={() => setActiveTab("contact_details")}
                          role="button"
                          tabIndex={0}
                          className="p-4 bg-gray-50/50 hover:bg-emerald-50/60 border border-[#EBEAE5] hover:border-emerald-300 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 group active:scale-[0.99]"
                        >
                          <div>
                            <p className="font-bold text-[#3A3A3A] group-hover:text-emerald-600 transition-colors">Contact & Location</p>
                            <p className="text-gray-400 text-[10px] mt-0.5">Address and map link shown on the contact page</p>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-100 group-hover:bg-emerald-600 group-hover:text-white transition-all flex items-center gap-1">
                            Maps Live &rarr;
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quick site counter configuration stats review */}
                    <div
                      onClick={() => setActiveTab("stats")}
                      role="button"
                      tabIndex={0}
                      className="bg-white border border-[#EBEAE5] hover:border-[#89B036]/50 rounded-3xl p-5 sm:p-6 lg:col-span-1 shadow-xs hover:shadow-md cursor-pointer transition-all duration-200 group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-5">
                          <h4 className="text-xs font-bold text-[#3A3A3A] group-hover:text-[#89B036] uppercase tracking-wider text-gray-400 transition-colors">
                            Site Stats
                          </h4>
                          <span className="text-[9px] font-bold text-[#89B036] group-hover:underline">Edit &rarr;</span>
                        </div>
                        <div className="space-y-4">
                          {[
                            { label: "Interiors designed", value: settings.interiorsDesigned, suffix: "+" },
                            { label: "Satisfaction rate", value: settings.clientSatisfaction, suffix: "%" },
                            { label: "Landscapes created", value: settings.landscapesCreated ?? settings.propertiesLandscapes ?? 0, suffix: "+" },
                            { label: "Years of experience", value: settings.yearsExperience, suffix: " Yrs" },
                          ].map((stat, i) => (
                            <div key={i} className="flex justify-between items-center text-xs pb-3 border-b border-[#EBEAE5]/70 last:border-b-0 last:pb-0">
                              <span className="font-semibold text-gray-500">{stat.label}</span>
                              <span className="font-bold text-[#89B036] font-serif text-sm">
                                {stat.value}
                                {stat.suffix}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <p className="text-[9px] text-[#89B036] font-bold mt-4 pt-3 border-t border-[#EBEAE5]/60 text-right">
                        Click to customize numbers &rarr;
                      </p>
                    </div>
                  </div>

                  {/* Recent lead previews */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h3 className="text-xs font-bold text-[#3A3A3A] uppercase tracking-wider text-gray-400">Recent Quote Requests</h3>
                        <p className="text-[10px] text-gray-400 mt-0.5">Quotes waiting for a follow-up call</p>
                      </div>
                      <button
                        onClick={() => setActiveTab("quotes")}
                        className="text-[10px] font-bold text-[#89B036] hover:underline uppercase tracking-wider cursor-pointer"
                      >
                        Quotes Panel &rarr;
                      </button>
                    </div>

                    <div className="space-y-3">
                      {enquiries
                        .filter((e) => e.source && (e.source.toLowerCase().includes("quote") || e.source.toLowerCase().includes("callback")))
                        .slice(0, 3)
                        .map((enq) => (
                          <div key={enq._id} className="bg-gray-50/50 p-4 border border-[#EBEAE5] rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-gray-300 transition-all duration-300">
                            <div>
                              <div className="flex items-center gap-3 mb-1">
                                <h4 className="font-bold text-xs text-[#3A3A3A]">{enq.name}</h4>
                                <span className="text-[8px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded font-bold uppercase tracking-wider border border-emerald-100">
                                  {enq.service}
                                </span>
                              </div>
                              <p className="text-[10px] text-gray-400">📞 {enq.phone} | Source: {enq.source}</p>
                            </div>
                            <span className="text-[9px] font-bold uppercase text-gray-400">
                              {new Date(enq.createdAt || Date.now()).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      {enquiries.filter((e) => e.source && (e.source.toLowerCase().includes("quote") || e.source.toLowerCase().includes("callback"))).length === 0 && (
                        <p className="text-xs text-gray-400 text-center py-6">No quote submissions available.</p>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* ── TAB 2: HERO BANNER MANAGEMENT ── */}
              {activeTab === "hero" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Add slide form */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 lg:col-span-1 h-fit shadow-xs">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#89B036]" />
                      Add Hero Section Slide
                    </h3>
                    <form onSubmit={handleAddHeroSlide} className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Slide Main Title
                        </label>
                        <input
                          type="text"
                          required
                          value={newSlide.title}
                          onChange={(e) => setNewSlide({ ...newSlide, title: e.target.value })}
                          placeholder="e.g. Transforming Spaces,"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Rexon Green Highlight Title
                        </label>
                        <input
                          type="text"
                          required
                          value={newSlide.highlight}
                          onChange={(e) => setNewSlide({ ...newSlide, highlight: e.target.value })}
                          placeholder="e.g. Inside & Out"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Slide Subtext Details
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={newSlide.subtext}
                          onChange={(e) => setNewSlide({ ...newSlide, subtext: e.target.value })}
                          placeholder="Elegantly stylized luxury home interiors curated for Kerala..."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Paste slide Image URL
                        </label>
                        <input
                          type="text"
                          value={newSlide.image}
                          onChange={(e) => setNewSlide({ ...newSlide, image: e.target.value })}
                          placeholder="Paste an Unsplash image URL (e.g. https://images.unsplash.com/...)"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div className="pt-2">
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          OR Upload Image File
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setNewSlide({ ...newSlide, imageFile: e.target.files?.[0] || null })}
                          className="w-full text-[10px] text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-wider file:bg-[#89B036]/10 file:text-[#89B036] file:cursor-pointer"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all mt-2 cursor-pointer"
                      >
                        Publish Slide banner
                      </button>
                    </form>
                  </div>

                  {/* Reorder and list slide preview */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 lg:col-span-2 shadow-xs">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
                      Hero banner slideshow images ({(settings.heroSlides || []).length})
                    </h3>

                    <div className="space-y-4">
                      {(settings.heroSlides || []).map((slide: any, idx: number) => (
                        <div key={idx} className="bg-gray-50/50 p-4 border border-[#EBEAE5] rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            {/* Slide thumbnail */}
                            <div className="w-20 h-14 bg-gray-200 rounded-xl overflow-hidden relative border border-[#EBEAE5] flex-shrink-0">
                              <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
                            </div>
                            <div>
                              <h4 className="font-bold text-xs text-[#3A3A3A] line-clamp-1">
                                {slide.title} <span className="text-[#89B036]">{slide.highlight}</span>
                              </h4>
                              <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                                {slide.subtext}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 justify-end sm:justify-start">
                            {/* Reordering Up/Down controls */}
                            <button
                              disabled={idx === 0}
                              onClick={() => handleReorderHeroSlide(idx, "up")}
                              className="p-2 bg-white hover:bg-gray-100 text-gray-500 rounded-lg border border-[#EBEAE5] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              title="Move Slide Up"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              disabled={idx === (settings.heroSlides || []).length - 1}
                              onClick={() => handleReorderHeroSlide(idx, "down")}
                              className="p-2 bg-white hover:bg-gray-100 text-gray-500 rounded-lg border border-[#EBEAE5] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              title="Move Slide Down"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete slide */}
                            <button
                              onClick={() => handleDeleteHeroSlide(idx)}
                              className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                      {(settings.heroSlides || []).length === 0 && (
                        <p className="text-xs text-gray-400 text-center py-8">No banner slides loaded. Add one to begin.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 3: SERVICES MANAGER ── */}
              {activeTab === "services" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Create / Edit Form */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 lg:col-span-1 h-fit shadow-xs">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
                      {editingServiceId ? <Edit className="w-4 h-4 text-amber-500" /> : <Plus className="w-4 h-4 text-[#89B036]" />}
                      {editingServiceId ? "Modify Existing Service" : "Add Premium Service"}
                    </h3>
                    <form onSubmit={handleSaveService} className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Service Name / Title
                        </label>
                        <input
                          type="text"
                          required
                          value={newService.title}
                          onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                          placeholder="e.g. Modular Kitchen"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Service Category Tag
                        </label>
                        <select
                          value={newService.tag}
                          onChange={(e) => setNewService({ ...newService, tag: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2.5 text-xs text-[#3A3A3A] outline-none"
                        >
                          <option value="Interiors">Interiors</option>
                          <option value="Outdoors">Outdoors</option>
                          <option value="Both">Both</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Select Design Icon
                        </label>
                        <select
                          value={newService.icon}
                          onChange={(e) => setNewService({ ...newService, icon: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2.5 text-xs text-[#3A3A3A] outline-none"
                        >
                          {iconOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt} Icon
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Highlight Hex Color
                        </label>
                        <input
                          type="color"
                          value={newService.color}
                          onChange={(e) => setNewService({ ...newService, color: e.target.value })}
                          className="w-full h-9 p-0 rounded-xl cursor-pointer border border-[#EBEAE5]"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Service Tagline / Subtitle
                        </label>
                        <input
                          type="text"
                          value={newService.tagline}
                          onChange={(e) => setNewService({ ...newService, tagline: e.target.value })}
                          placeholder="e.g. Kitchens crafted for how you live."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Cover Image URL
                        </label>
                        <input
                          type="text"
                          value={newService.img}
                          onChange={(e) => setNewService({ ...newService, img: e.target.value })}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div className="pt-1">
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          OR Upload Service Image File
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setNewService({ ...newService, imageFile: e.target.files?.[0] || null })}
                          className="w-full text-[10px] text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-wider file:bg-[#89B036]/10 file:text-[#89B036] file:cursor-pointer"
                        />
                        {newService.imageFile && (
                          <div className="mt-2 flex items-center justify-between bg-[#89B036]/10 border border-[#89B036]/20 rounded-xl px-3 py-1.5 text-[10px] text-[#546622]">
                            <span className="truncate font-medium">✓ {newService.imageFile.name}</span>
                            <button
                              type="button"
                              onClick={() => setNewService({ ...newService, imageFile: null })}
                              className="text-red-500 hover:text-red-700 font-bold ml-2 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        )}
                        {(newService.imageFile || newService.img) && (
                          <div className="mt-2.5 relative rounded-xl overflow-hidden border border-[#EBEAE5] group h-28 w-full bg-gray-100">
                            <img
                              src={newService.imageFile ? URL.createObjectURL(newService.imageFile) : newService.img}
                              alt="Service Preview"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-[10px] font-bold tracking-wider uppercase">
                              Active Preview
                            </div>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Service Description
                        </label>
                        <textarea
                          rows={3}
                          required
                          value={newService.desc}
                          onChange={(e) => setNewService({ ...newService, desc: e.target.value })}
                          placeholder="Smart, stylish modular kitchens with custom wood styling..."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          What&apos;s Included / Features (One per line)
                        </label>
                        <textarea
                          rows={3}
                          value={newService.featuresText}
                          onChange={(e) => setNewService({ ...newService, featuresText: e.target.value })}
                          placeholder="Custom cabinet design & finishes&#10;Premium Hettich / Blum hardware&#10;Quartz & granite countertops"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-3.5 py-1">
                        <input
                          type="checkbox"
                          id="showHome"
                          checked={newService.showOnHome}
                          onChange={(e) => setNewService({ ...newService, showOnHome: e.target.checked })}
                          className="rounded text-[#89B036] focus:ring-0 bg-gray-50 border-gray-300 w-4 h-4 cursor-pointer"
                        />
                        <label htmlFor="showHome" className="text-xs font-semibold text-gray-500 cursor-pointer select-none">
                          Show on Website Home Page
                        </label>
                      </div>

                      <div className="flex gap-3 pt-2">
                        {editingServiceId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingServiceId(null);
                              setNewService({
                                title: "",
                                icon: "Sofa",
                                desc: "",
                                tagline: "",
                                featuresText: "",
                                img: "",
                                imageFile: null,
                                color: "#7CB342",
                                tag: "Interiors",
                                showOnHome: true,
                              });
                            }}
                            className="flex-1 px-4 py-2.5 bg-gray-150 hover:bg-gray-200 text-gray-600 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={serviceSaving}
                          className="flex-2 inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] disabled:opacity-50 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all cursor-pointer"
                        >
                          {serviceSaving
                            ? "Saving..."
                            : editingServiceId
                            ? "Save Changes"
                            : "Create Service"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List of services */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 lg:col-span-2 shadow-xs">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
                      Published website services ({services.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {services.map((service) => (
                        <div key={service._id} className="bg-gray-50/50 p-4 border border-[#EBEAE5] rounded-2xl flex flex-col justify-between hover:border-gray-300 transition-all duration-300">
                          <div>
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[8px] bg-white border border-[#EBEAE5] text-gray-400 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                                {service.tag || "Interiors"}
                              </span>
                              <div
                                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs"
                                style={{ backgroundColor: `${service.color || "#89B036"}15`, color: service.color || "#89B036" }}
                              >
                                {service.icon?.substring(0, 3)}
                              </div>
                            </div>
                            <h4 className="font-bold text-xs text-[#3A3A3A]">{service.title || service.name}</h4>
                            <p className="text-[10px] text-gray-400 mt-1 line-clamp-2 leading-relaxed">
                              {service.desc || service.description}
                            </p>
                            {(service.img || service.image) && (
                              <div className="mt-2.5 h-24 w-full rounded-xl overflow-hidden border border-[#EBEAE5] bg-gray-100">
                                <img
                                  src={service.img || service.image}
                                  alt={service.title || "Service"}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#EBEAE5] flex justify-between items-center">
                            {/* Toggle Show Home */}
                            <button
                              onClick={() => handleToggleServiceHome(service._id, service.showOnHome !== false)}
                              className={`text-[9px] font-bold uppercase tracking-wider px-2 py-1 rounded-lg border ${
                                service.showOnHome !== false
                                  ? "bg-green-50 text-green-600 border-green-100"
                                  : "bg-gray-100 text-gray-400 border-gray-200"
                              }`}
                            >
                              {service.showOnHome !== false ? "🟢 Featured" : "⚪ Hidden"}
                            </button>

                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEditService(service)}
                                className="p-1.5 bg-white hover:bg-gray-100 text-amber-500 rounded-lg border border-[#EBEAE5]"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteService(service._id)}
                                className="p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 4: PORTFOLIO recent work ── */}
              {activeTab === "projects" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Portfolio addition form */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 lg:col-span-1 h-fit shadow-xs">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
                      {editingProjectId ? <Edit className="w-4 h-4 text-amber-500" /> : <Plus className="w-4 h-4 text-[#89B036]" />}
                      {editingProjectId ? "Modify Portfolio Entry" : "Publish Portfolio Project"}
                    </h3>
                    <form onSubmit={handleSaveProject} className="space-y-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Project Title
                        </label>
                        <input
                          type="text"
                          required
                          value={newProject.title}
                          onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                          placeholder="e.g. Statuario Marble Living Room"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Category Type
                          </label>
                          <select
                            value={newProject.category}
                            onChange={(e) => setNewProject({ ...newProject, category: e.target.value })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2.5 text-xs text-[#3A3A3A] outline-none"
                          >
                            <option value="Interior">Interior</option>
                            <option value="Landscaping">Landscaping</option>
                            <option value="Kitchen">Kitchen</option>
                            <option value="Garden">Garden</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2.5 pt-4">
                          <input
                            type="checkbox"
                            id="projFeatured"
                            checked={newProject.featured}
                            onChange={(e) => setNewProject({ ...newProject, featured: e.target.checked })}
                            className="rounded text-[#89B036] focus:ring-0 bg-gray-50 border-gray-300 w-4 h-4 cursor-pointer"
                          />
                          <label htmlFor="projFeatured" className="text-[10px] font-bold text-gray-500 cursor-pointer select-none">
                            Home Featured
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Project Tags (Comma separated)
                        </label>
                        <input
                          type="text"
                          value={newProject.tags}
                          onChange={(e) => setNewProject({ ...newProject, tags: e.target.value })}
                          placeholder="Teakwood, Statuario, Kochi"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Portfolio Images URLs (comma separated)
                        </label>
                        <textarea
                          rows={2}
                          value={newProject.imagesText}
                          onChange={(e) => setNewProject({ ...newProject, imagesText: e.target.value })}
                          placeholder="Paste image URLs... (e.g. https://images.unsplash.com/..., https://...)"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Upload project images file
                        </label>
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            setNewProject({ ...newProject, imageFiles: files });
                          }}
                          className="w-full text-[10px] text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-wider file:bg-[#89B036]/10 file:text-[#89B036] file:cursor-pointer"
                        />
                        <p className="text-[8px] text-gray-400 mt-1">Hold Ctrl to select multiple images</p>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Description (Optional)
                        </label>
                        <textarea
                          rows={3}
                          value={newProject.description}
                          onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                          placeholder="Optional project details, carpentry, finishes..."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div className="flex gap-3 pt-2">
                        {editingProjectId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProjectId(null);
                              setNewProject({
                                title: "",
                                category: "Interior",
                                description: "",
                                featured: false,
                                tags: "Premium, Luxury",
                                imagesText: "",
                                imageFiles: [],
                              });
                            }}
                            className="flex-1 px-4 py-2.5 bg-gray-150 hover:bg-gray-200 text-gray-600 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={projectSaving}
                          className="flex-2 inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] disabled:opacity-60 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all cursor-pointer"
                        >
                          {projectSaving ? "Saving..." : editingProjectId ? "Update Portfolio" : "Publish Portfolio"}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* List of projects */}
                  <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 lg:col-span-2 shadow-xs">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
                      Published Portfolio Projects ({projects.length})
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {projects.map((proj) => (
                        <div key={proj._id} className="bg-gray-50/50 p-4 border border-[#EBEAE5] rounded-2xl flex flex-col justify-between hover:border-gray-300 transition-all duration-300">
                          <div>
                            <div className="flex items-center gap-3">
                              {/* Main image preview */}
                              <div className="w-16 h-12 bg-gray-200 rounded-xl overflow-hidden relative border border-[#EBEAE5] flex-shrink-0 flex items-center justify-center text-[10px] font-black text-[#89B036]">
                                {proj.image ? (
                                  <img src={proj.image} alt={proj.title} className="w-full h-full object-cover" />
                                ) : (
                                  "IMG"
                                )}
                              </div>
                              <div>
                                <h4 className="font-bold text-xs text-[#3A3A3A] line-clamp-1">{proj.title}</h4>
                                <p className="text-[9px] text-gray-400 uppercase font-bold tracking-wider mt-0.5">{proj.category}</p>
                              </div>
                            </div>

                            {/* Tags list */}
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {proj.tags && (Array.isArray(proj.tags) ? proj.tags : [proj.tags]).map((tag: string, i: number) => (
                                <span key={i} className="text-[8px] bg-white border border-[#EBEAE5] px-2 py-0.5 rounded-full text-gray-500 font-semibold uppercase">
                                  {tag}
                                </span>
                              ))}
                              {proj.featured && (
                                <span className="text-[8px] bg-[#89B036]/10 border border-[#89B036]/20 px-2 py-0.5 rounded-full text-[#89B036] font-bold uppercase">
                                  Home Featured
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#EBEAE5] flex justify-end gap-2">
                            <button
                              onClick={() => handleEditProject(proj)}
                              className="p-2 bg-white hover:bg-gray-100 text-amber-500 rounded-lg border border-[#EBEAE5] cursor-pointer"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteProject(proj._id)}
                              className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB: PACKAGE OFFERS MANAGER ── */}
              {activeTab === "packages" && (
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

                  {/* ── Left: Create / Edit Form ── */}
                  <div className="lg:col-span-2 bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs h-fit">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
                      {editingPkgId ? <Edit className="w-4 h-4 text-amber-500" /> : <Plus className="w-4 h-4 text-[#89B036]" />}
                      {editingPkgId ? "Edit Package" : "Add New Package"}
                    </h3>

                    <form onSubmit={handleSavePackage} className="space-y-4">
                      {/* Service Type Toggle */}
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-2">
                          Service Type <span className="text-red-400">*</span>
                        </label>
                        <div className="flex gap-2">
                          {(["Interior", "Landscaping"] as const).map((type) => (
                            <button
                              key={type}
                              type="button"
                              onClick={() => setPkgForm({
                                ...pkgForm,
                                serviceType: type,
                                rooms: [{ room: "", items: "" }, { room: "", items: "" }, { room: "", items: "" }],
                              })}
                              className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-wider rounded-xl border-2 transition-all cursor-pointer ${
                                pkgForm.serviceType === type
                                  ? "bg-[#89B036] border-[#89B036] text-white"
                                  : "bg-white border-gray-200 text-gray-400 hover:border-[#89B036]/50"
                              }`}
                            >
                              {type === "Interior" ? "🛋️ Interior" : "🌿 Landscaping"}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Package Name */}
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Package Name <span className="text-red-400">*</span>
                        </label>
                        <input
                          required
                          type="text"
                          value={pkgForm.name}
                          onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })}
                          placeholder="e.g. HARMONY, SIGNATURE, GRANDEUR"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none transition-all"
                        />
                      </div>

                      {/* Tagline */}
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Tagline / Short Description
                        </label>
                        <input
                          type="text"
                          value={pkgForm.tagline}
                          onChange={(e) => setPkgForm({ ...pkgForm, tagline: e.target.value })}
                          placeholder={pkgForm.serviceType === "Interior" ? "e.g. Smart interiors for a 2BHK home" : "e.g. Full garden makeover for a 2000 sqft plot"}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none transition-all"
                        />
                      </div>

                      {/* Image URL */}
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Package Image URL
                        </label>
                        <input
                          type="text"
                          value={pkgForm.image}
                          onChange={(e) => setPkgForm({ ...pkgForm, image: e.target.value })}
                          placeholder="https://images.unsplash.com/..."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none transition-all"
                        />
                      </div>

                      {/* Image Upload */}
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          OR Upload Image File
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setPkgForm({ ...pkgForm, imageFile: e.target.files?.[0] || null })}
                          className="w-full text-[10px] text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-wider file:bg-[#89B036]/10 file:text-[#89B036] file:cursor-pointer"
                        />
                        {pkgForm.imageFile && (
                          <p className="text-[9px] text-[#89B036] mt-1 font-semibold">✓ {pkgForm.imageFile.name} selected</p>
                        )}
                        {pkgForm.image && !pkgForm.imageFile && (
                          <img src={pkgForm.image} alt="preview" className="mt-2 w-full h-24 object-cover rounded-xl border border-[#EBEAE5]" />
                        )}
                      </div>

                      {/* Divider */}
                      <div className="pt-2 pb-1">
                        <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                          {pkgForm.serviceType === "Interior" ? "Room-by-Room Inclusions" : "Area / Zone Inclusions"}
                        </p>
                        <p className="text-[9px] text-gray-400 mt-0.5">Enter one item per line in the Items field</p>
                      </div>

                      {/* Dynamic Room Rows */}
                      <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                        {pkgForm.rooms.map((room, idx) => (
                          <div key={idx} className="bg-gray-50/70 border border-[#EBEAE5] rounded-2xl p-3 relative">
                            <button
                              type="button"
                              onClick={() => removePkgRoom(idx)}
                              className="absolute top-2 right-2 p-1 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg cursor-pointer"
                              title="Remove room"
                            >
                              <X className="w-3 h-3" />
                            </button>
                            <div className="mb-2">
                              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                                {pkgForm.serviceType === "Interior" ? "Room Name" : "Area / Zone Name"}
                              </label>
                              <input
                                type="text"
                                value={room.room}
                                onChange={(e) => updatePkgRoom(idx, "room", e.target.value)}
                                placeholder={pkgForm.serviceType === "Interior" ? "e.g. Master Bedroom" : "e.g. Front Lawn"}
                                className="w-full border-0 border-b border-gray-200 focus:border-[#89B036] bg-white px-2 py-1.5 text-xs text-[#3A3A3A] outline-none rounded"
                              />
                            </div>
                            <div>
                              <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                                Items (one per line)
                              </label>
                              <textarea
                                rows={3}
                                value={room.items}
                                onChange={(e) => updatePkgRoom(idx, "items", e.target.value)}
                                placeholder={pkgForm.serviceType === "Interior"
                                  ? "3-door soft-close wardrobe\nQueen size bed with headboard\n2 bedside tables"
                                  : "Grass lawn turfing\nPathway lighting\nSeasonal flower beds"}
                                className="w-full border border-gray-200 focus:border-[#89B036] bg-white px-2 py-1.5 text-xs text-[#3A3A3A] outline-none rounded-xl resize-none"
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Add Room Button */}
                      <button
                        type="button"
                        onClick={addPkgRoom}
                        className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-[#89B036]/40 hover:border-[#89B036] text-[#89B036] text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer hover:bg-[#89B036]/5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {pkgForm.serviceType === "Interior" ? "Add Room Section" : "Add Area / Zone"}
                      </button>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-2">
                        {editingPkgId && (
                          <button
                            type="button"
                            onClick={() => { setEditingPkgId(null); setPkgForm(EMPTY_PKG_FORM); }}
                            className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                        <button
                          type="submit"
                          disabled={pkgSaving}
                          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#89B036] hover:bg-[#546622] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all cursor-pointer disabled:opacity-60"
                        >
                          {pkgSaving ? (
                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          ) : (
                            editingPkgId ? <><Eye className="w-3.5 h-3.5" /> Update Package</> : <><Upload className="w-3.5 h-3.5" /> Publish Package</>
                          )}
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* ── Right: Packages List ── */}
                  <div className="lg:col-span-3 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                          Published Packages ({packages.length})
                        </h3>
                        <p className="text-[9px] text-gray-400 mt-0.5 italic">Changes reflect live on the website</p>
                      </div>

                    </div>

                    {packages.length === 0 && (
                      <div className="bg-white border border-dashed border-[#EBEAE5] rounded-3xl p-10 text-center">
                        <DollarSign className="w-8 h-8 text-gray-300 mx-auto mb-3" />
                        <p className="text-xs font-bold text-gray-400 mb-1">No packages yet</p>
                        <p className="text-[10px] text-gray-400 mb-5 leading-relaxed max-w-xs mx-auto">
                          Add packages manually using the form above.
                        </p>
                      </div>
                    )}


                    {packages.map((pkg: any) => (
                      <div key={pkg._id} className="bg-white border border-[#EBEAE5] rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow duration-300">
                        <div className="flex gap-0">
                          {/* Image strip */}
                          {pkg.image && (
                            <div className="w-28 flex-shrink-0 relative">
                              <img
                                src={pkg.image}
                                alt={pkg.name}
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/20" />
                            </div>
                          )}

                          {/* Content */}
                          <div className="flex-1 p-5 min-w-0">
                            <div className="flex items-start justify-between gap-3 mb-3">
                              <div>
                                <h4 className="text-sm font-bold text-[#2E3A1E]">{pkg.name}</h4>
                                <p className="text-[10px] text-gray-500 mt-0.5 leading-snug">{pkg.tagline}</p>
                                {pkg.serviceType && (
                                  <span className={`inline-block mt-1 text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                                    pkg.serviceType === "Landscaping"
                                      ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                                      : "bg-blue-50 text-blue-600 border-blue-200"
                                  }`}>
                                    {pkg.serviceType === "Landscaping" ? "🌿 Landscaping" : "🛋️ Interior"}
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                  onClick={() => handleEditPackage(pkg)}
                                  className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-500 rounded-lg border border-amber-100 cursor-pointer transition-colors"
                                  title="Edit package"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeletePackage(pkg._id)}
                                  className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 cursor-pointer transition-colors"
                                  title="Delete package"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Room pills */}
                            {pkg.rooms && pkg.rooms.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {pkg.rooms.map((r: any, i: number) => (
                                  <span key={i} className="text-[9px] bg-[#89B036]/8 text-[#546622] border border-[#89B036]/20 px-2 py-0.5 rounded-full font-semibold uppercase tracking-wide">
                                    {r.room}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Expanded inclusions accordion preview */}
                        <div className="border-t border-[#EBEAE5] px-5 py-4 bg-gray-50/50">
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-3">Inclusions Preview</p>
                          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                            {(pkg.rooms || []).slice(0, 4).map((r: any, i: number) => (
                              <div key={i}>
                                <p className="text-[9px] font-bold text-[#2E3A1E] uppercase tracking-wide mb-1">• {r.room}</p>
                                <ul className="space-y-0.5">
                                  {(Array.isArray(r.items) ? r.items : [r.items]).slice(0, 3).map((item: string, j: number) => (
                                    <li key={j} className="text-[9px] text-gray-500 leading-snug pl-2">— {item}</li>
                                  ))}
                                  {(Array.isArray(r.items) ? r.items : [r.items]).length > 3 && (
                                    <li className="text-[9px] text-[#89B036] font-semibold pl-2">+{(Array.isArray(r.items) ? r.items : [r.items]).length - 3} more</li>
                                  )}
                                </ul>
                              </div>
                            ))}
                            {(pkg.rooms || []).length > 4 && (
                              <p className="text-[9px] text-gray-400 col-span-2 italic">… and {pkg.rooms.length - 4} more room sections</p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── TAB 5: COUNTERS & METRICS ── */}
              {activeTab === "stats" && (

                <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 max-w-2xl shadow-xs">
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Dynamic Counters Configuration</h3>
                    <p className="text-[10px] text-gray-400 mt-1">Configure counters shown inside the Landing page statistics bars</p>
                  </div>

                  <form onSubmit={handleUpdateStatsSettings} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Client satisfaction rate (%)
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={settings.clientSatisfaction ?? ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setSettings({ ...settings, clientSatisfaction: e.target.value === "" ? "" : Number(e.target.value) })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Average Customer Rating (e.g. 4.8)
                        </label>
                        <input
                          type="text"
                          placeholder="4.8"
                          value={settings.averageRating ?? ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setSettings({ ...settings, averageRating: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Project Completion rate
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={settings.projectCompletion ?? ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setSettings({ ...settings, projectCompletion: e.target.value === "" ? "" : Number(e.target.value) })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Landscapes Created
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={settings.landscapesCreated ?? settings.propertiesLandscapes ?? ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => {
                            const val = e.target.value === "" ? "" : Number(e.target.value);
                            setSettings({ ...settings, propertiesLandscapes: val, landscapesCreated: val });
                          }}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Years of Excellence
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={settings.yearsExperience ?? ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setSettings({ ...settings, yearsExperience: e.target.value === "" ? "" : Number(e.target.value) })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Happy Clients count
                        </label>
                        <input
                          type="number"
                          placeholder="0"
                          value={settings.happyClients ?? ""}
                          onFocus={(e) => e.target.select()}
                          onChange={(e) => setSettings({ ...settings, happyClients: e.target.value === "" ? "" : Number(e.target.value) })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    <div className="w-1/2">
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                        Interiors Designed
                      </label>
                      <input
                        type="number"
                        placeholder="0"
                        value={settings.interiorsDesigned ?? ""}
                        onFocus={(e) => e.target.select()}
                        onChange={(e) => setSettings({ ...settings, interiorsDesigned: e.target.value === "" ? "" : Number(e.target.value) })}
                        className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all mt-3 cursor-pointer"
                    >
                      Update Stats Configuration
                    </button>
                  </form>
                </div>
              )}

              {/* ── TAB 6: CONTACT MESSAGES (Split Lead Channel 1) ── */}
              {activeTab === "enquiries" && (
                <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contact Us messages</h3>
                      <p className="text-[10px] text-gray-400 mt-1">Submitted messages from standard Contact Us details pages</p>
                    </div>
                    {/* Search filter */}
                    <div className="relative w-full sm:w-60">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
                        <Search className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="text"
                        placeholder="Search standard enquiries..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-gray-50/50 border border-[#EBEAE5] rounded-xl text-xs text-[#3A3A3A] outline-none focus:bg-white focus:border-[#89B036] focus:ring-0 shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-[#EBEAE5]">
                    <table className="w-full text-left text-xs text-[#3A3A3A]">
                      <thead className="text-[9px] font-bold text-gray-400 uppercase tracking-widest border-b border-[#EBEAE5] bg-gray-50/70">
                        <tr>
                          <th className="p-4">Client Detail</th>
                          <th className="p-4">Email</th>
                          <th className="p-4">Requirements & Message</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EBEAE5]">
                        {filteredContactEnquiries.map((enq) => (
                          <tr key={enq._id} className="hover:bg-gray-50/40 transition-colors">
                            <td className="p-4">
                              <div className="font-bold text-gray-800 text-xs">{enq.name}</div>
                              <div className="text-[#89B036] font-bold text-[10px] mt-1">📞 {enq.phone}</div>
                            </td>
                            <td className="p-4 text-gray-500 font-semibold">{enq.email || "N/A"}</td>
                            <td className="p-4 max-w-sm whitespace-pre-line text-gray-500 leading-relaxed font-semibold">
                              {enq.message}
                            </td>
                            <td className="p-4">
                              <select
                                value={enq.status || "New"}
                                onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                                className="text-[9px] font-bold uppercase tracking-wider px-2 py-1 bg-white border border-[#EBEAE5] rounded-lg cursor-pointer focus:outline-none"
                              >
                                <option value="New">🟢 New</option>
                                <option value="In Progress">🔵 Progress</option>
                                <option value="Closed">✅ Closed</option>
                              </select>
                            </td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleDeleteEnquiry(enq._id)}
                                className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl border border-red-100 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredContactEnquiries.length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-xs text-gray-400 font-bold uppercase tracking-wider">
                              No standard inquiries registered in database.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── TAB 7: FREE QUOTE REQUESTS (Split Lead Channel 2) ── */}
              {activeTab === "quotes" && (
                <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Free Quote & Callback leads</h3>
                      <p className="text-[10px] text-gray-400 mt-1">Submitted files from interactive Quote Wizard and Home Callbacks</p>
                    </div>
                    {/* Search filter */}
                    <div className="relative w-full sm:w-60">
                      <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400 pointer-events-none">
                        <Search className="w-3.5 h-3.5" />
                      </span>
                      <input
                        type="text"
                        placeholder="Search quote leads..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-gray-50/50 border border-[#EBEAE5] rounded-xl text-xs text-[#3A3A3A] outline-none focus:bg-white focus:border-[#89B036] focus:ring-0 shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-[#EBEAE5]">
                    <table className="w-full text-left text-xs text-[#3A3A3A]">
                      <thead className="text-[9px] font-bold text-gray-400 uppercase tracking-widest border-b border-[#EBEAE5] bg-gray-50/70">
                        <tr>
                          <th className="p-4">Customer info</th>
                          <th className="p-4">Property Type</th>
                          <th className="p-4">Wizard specifications / Message</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-center">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EBEAE5]">
                        {filteredQuoteRequests.map((enq) => (
                          <tr key={enq._id} className="hover:bg-gray-50/40 transition-colors">
                            <td className="p-4">
                              <div className="font-bold text-gray-800 text-xs">{enq.name}</div>
                              <div className="text-[#89B036] font-bold text-[10px] mt-1">📞 {enq.phone}</div>
                              <div className="text-[9px] text-gray-400 mt-0.5">{enq.email || "No email"}</div>
                            </td>
                            <td className="p-4">
                              <span className="inline-block px-2 py-0.5 bg-[#89B036]/10 text-[#89B036] border border-[#89B036]/15 rounded text-[8px] font-bold uppercase tracking-wider">
                                {enq.service}
                              </span>
                            </td>
                            <td className="p-4 max-w-md whitespace-pre-line text-gray-500 leading-relaxed font-semibold">
                              {enq.message}
                            </td>
                            <td className="p-4">
                              <select
                                value={enq.status || "New"}
                                onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                                className="text-[9px] font-bold uppercase tracking-wider px-2 py-1 bg-white border border-[#EBEAE5] rounded-lg cursor-pointer focus:outline-none"
                              >
                                <option value="New">🟢 New</option>
                                <option value="In Progress">🔵 Progress</option>
                                <option value="Closed">✅ Closed</option>
                              </select>
                            </td>
                            <td className="p-4 text-center">
                              <button
                                onClick={() => handleDeleteEnquiry(enq._id)}
                                className="p-2 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl border border-red-100 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {filteredQuoteRequests.length === 0 && (
                          <tr>
                            <td colSpan={5} className="p-8 text-center text-xs text-gray-400 font-bold uppercase tracking-wider">
                              No Free Quote requests available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ── TAB 8: CONTACT DETAILS & SOCIALS ── */}
              {activeTab === "contact_details" && (
                <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 max-w-2xl shadow-xs">
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Showroom Contacts & Map Info</h3>
                    <p className="text-[10px] text-gray-400 mt-1">Configures phone links, showroom address (updates embedded Google Map), and social profile FAB bubbles</p>
                  </div>

                  <form onSubmit={handleUpdateGeneralSettings} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Showroom Phone number
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.phone}
                          onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Direct Contact email
                        </label>
                        <input
                          type="email"
                          required
                          value={settings.email}
                          onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Showroom Timings Text
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.timings}
                          onChange={(e) => setSettings({ ...settings, timings: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          WhatsApp Profile Number (digits only)
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.whatsapp}
                          onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                        Showroom & Office address (Auto-updates Embedded Google Map)
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={settings.address}
                        onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                        className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Instagram Profile Link
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.instagram}
                          onChange={(e) => setSettings({ ...settings, instagram: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Facebook Profile Link
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.facebook}
                          onChange={(e) => setSettings({ ...settings, facebook: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          YouTube Channel Link
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.youtube}
                          onChange={(e) => setSettings({ ...settings, youtube: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    <div className="pt-6 border-t border-[#EBEAE5]">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-2 h-2 rounded-full bg-[#89B036]" />
                        <h4 className="text-xs font-bold uppercase text-[#89B036] tracking-wider">
                          Website Link Content &amp; Social Share Preview
                        </h4>
                      </div>
                      <p className="text-[10px] text-gray-500 mb-4 leading-relaxed">
                        Change the title, description, and link text that appears in browser tabs, search results, and when sharing the link on WhatsApp, Facebook, or iMessage.
                      </p>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Link Title (Browser Tab &amp; Share Title) <span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            required
                            value={settings.metaTitle || ""}
                            onChange={(e) => setSettings({ ...settings, metaTitle: e.target.value })}
                            placeholder="Rexon Interiors & Landscaping | Premium Design Services in Kerala"
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                          <p className="text-[9px] text-gray-400 mt-1 italic">
                            Controls the browser tab text shown in your browser and link titles.
                          </p>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Link Description (Summary Preview Text) <span className="text-red-400">*</span>
                          </label>
                          <textarea
                            rows={3}
                            required
                            value={settings.metaDescription || ""}
                            onChange={(e) => setSettings({ ...settings, metaDescription: e.target.value })}
                            placeholder="Transform your spaces inside & out with Rexon Interiors and Landscaping. Discover premium interior designs, customized modular kitchens, and stunning landscape gardening in Kerala."
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none resize-none"
                          />
                          <p className="text-[9px] text-gray-400 mt-1 italic">
                            Summary text displayed under the link when shared in chats and social media.
                          </p>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Website Canonical Link URL
                          </label>
                          <input
                            type="text"
                            value={settings.siteUrl || "https://rexoninteriors.com"}
                            onChange={(e) => setSettings({ ...settings, siteUrl: e.target.value })}
                            placeholder="https://rexoninteriors.com"
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>

                        {/* Live WhatsApp & Social Share Link Preview */}
                        <div className="mt-5 p-4 sm:p-5 bg-[#EFEAE2] border border-[#D1D7DB] rounded-3xl">
                          <div className="flex items-center justify-between mb-3">
                            <p className="text-[10px] font-bold text-[#128C7E] uppercase tracking-wider flex items-center gap-1.5">
                              <WhatsAppIcon className="w-4 h-4 fill-[#25D366]" />
                              WhatsApp Link Preview (Real-Time Mockup)
                            </p>
                            <span className="text-[9px] font-semibold text-gray-500 bg-white/80 px-2 py-0.5 rounded-full border border-gray-200">
                              Outgoing Message
                            </span>
                          </div>

                          {/* WhatsApp Chat Bubble */}
                          <div className="max-w-sm ml-auto bg-[#D9FDD3] rounded-2xl rounded-tr-none p-2 shadow-sm border border-[#C1E9BA]">
                            {/* Rich OG Card inside WhatsApp */}
                            <div className="bg-[#E9EDEF]/60 rounded-xl overflow-hidden border border-[#D1D7DB]/50">
                              <div className="relative aspect-[1200/630] w-full bg-[#1A1B1D] overflow-hidden">
                                <img
                                  src="/og-image.jpg"
                                  alt="Rexon Social Share Preview"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="p-3">
                                <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider mb-0.5">
                                  {(settings.siteUrl || "https://rexoninteriors.com").replace(/^https?:\/\//, "").replace(/\/$/, "")}
                                </p>
                                <h5 className="text-xs font-bold text-[#111B21] line-clamp-2 leading-tight">
                                  {settings.metaTitle || "Rexon Interiors & Landscaping | Premium Design Services in Kerala"}
                                </h5>
                                <p className="text-[10px] text-[#667781] line-clamp-2 mt-1 leading-snug">
                                  {settings.metaDescription || "Transform your spaces inside & out with Rexon Interiors and Landscaping. Discover premium interior designs, customized modular kitchens, residential & commercial works, and stunning landscape gardening in Kerala."}
                                </p>
                              </div>
                            </div>

                            {/* Link text and timestamp inside message bubble */}
                            <div className="pt-2 px-1 flex items-end justify-between gap-3">
                              <span className="text-xs font-medium text-[#027EB5] break-all underline">
                                {settings.siteUrl || "https://rexoninteriors.com"}
                              </span>
                              <div className="flex items-center gap-1 text-[9px] text-gray-500 flex-shrink-0">
                                <span>12:00 PM</span>
                                <span className="text-[#53BDEB] font-bold">✓✓</span>
                              </div>
                            </div>
                          </div>

                          <p className="text-[9px] text-gray-500 mt-3 text-center italic">
                            This preview reflects the live Open Graph metadata WhatsApp uses when anyone shares your website link.
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all mt-3 cursor-pointer"
                    >
                      Save Configuration
                    </button>
                  </form>
                </div>
              )}

              {/* ── TAB 9: CTA SECTION MANAGER ── */}
              {activeTab === "cta_section" && (
                <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 max-w-2xl shadow-xs">
                  <div className="mb-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">CTA Transform banner</h3>
                    <p className="text-[10px] text-gray-400 mt-1">Configures heading, subtext, background styling, and callback button text in "Ready to Transform Your Space"</p>
                  </div>

                  <form onSubmit={handleUpdateCTASettings} className="space-y-4">
                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                        CTA Heading Text
                      </label>
                      <input
                        type="text"
                        required
                        value={settings.ctaHeading}
                        onChange={(e) => setSettings({ ...settings, ctaHeading: e.target.value })}
                        className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                        CTA Subtext / Copy
                      </label>
                      <textarea
                        rows={2}
                        required
                        value={settings.ctaSubtext}
                        onChange={(e) => setSettings({ ...settings, ctaSubtext: e.target.value })}
                        className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Background Styling Vibe
                        </label>
                        <select
                          value={settings.ctaBgType}
                          onChange={(e) => setSettings({ ...settings, ctaBgType: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2.5 text-xs text-[#3A3A3A] outline-none"
                        >
                          <option value="gradient">Tailor Gradient color</option>
                          <option value="image">Dynamic Background Image</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          CTA Action Button Label
                        </label>
                        <input
                          type="text"
                          required
                          value={settings.ctaBtnLabel}
                          onChange={(e) => setSettings({ ...settings, ctaBtnLabel: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    </div>

                    {settings.ctaBgType === "gradient" ? (
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Tailwind Gradient Classes
                        </label>
                        <input
                          type="text"
                          value={settings.ctaBgColor}
                          onChange={(e) => setSettings({ ...settings, ctaBgColor: e.target.value })}
                          placeholder="from-[#546622] via-[#2E3A1E] to-[#89B036]"
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Background Image URL
                        </label>
                        <input
                          type="text"
                          value={settings.ctaBgImage}
                          onChange={(e) => setSettings({ ...settings, ctaBgImage: e.target.value })}
                          placeholder="https://images.unsplash.com/photo-..."
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all mt-3 cursor-pointer"
                    >
                      Save Callback Banner details
                    </button>
                  </form>
                </div>
              )}

              {/* ── TAB 10: GALLERY MASONRY ── */}
              {activeTab === "gallery" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left Column: Separate Image & Video Upload Forms */}
                  <div className="lg:col-span-1 space-y-6">
                    {/* Add Gallery Image */}
                    <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 h-fit shadow-xs">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
                        <Plus className="w-4 h-4 text-[#89B036]" />
                        Add Gallery Image
                      </h3>
                      <form onSubmit={handleCreateGallery} className="space-y-4">
                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Image Caption
                          </label>
                          <input
                            type="text"
                            required
                            value={newGallery.title}
                            onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })}
                            placeholder="e.g. Statuario Marble Flooring"
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Category
                          </label>
                          <select
                            value={newGallery.category}
                            onChange={(e) => setNewGallery({ ...newGallery, category: e.target.value })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2.5 text-xs text-[#3A3A3A] outline-none"
                          >
                            {services.length > 0 ? (
                              services.map((svc: any) => {
                                const name = svc.title || svc.name || "Service";
                                return (
                                  <option key={svc._id || name} value={name}>
                                    {name}
                                  </option>
                                );
                              })
                            ) : (
                              <>
                                <option value="Interior">Interior</option>
                                <option value="Landscaping">Landscaping</option>
                                <option value="Kitchen">Kitchen</option>
                                <option value="Outdoor">Outdoor</option>
                              </>
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Paste Image URL
                          </label>
                          <input
                            type="text"
                            value={newGallery.image}
                            onChange={(e) => setNewGallery({ ...newGallery, image: e.target.value })}
                            placeholder="Paste image URL (e.g. https://...)"
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>

                        <div className="pt-2">
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            OR Upload Image File
                          </label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setNewGallery({ ...newGallery, imageFile: e.target.files?.[0] || null })}
                            className="w-full text-[10px] text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-wider file:bg-[#89B036]/10 file:text-[#89B036] file:cursor-pointer"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={gallerySaving}
                          className="w-full inline-flex items-center justify-center px-6 py-2.5 bg-[#89B036] hover:bg-[#546622] disabled:opacity-60 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all mt-2 cursor-pointer"
                        >
                          {gallerySaving ? "Publishing..." : "Publish Gallery Image"}
                        </button>
                      </form>
                    </div>

                    {/* Separate Add Gallery Video */}
                    <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 h-fit shadow-xs">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-5 flex items-center gap-2">
                        <Film className="w-4 h-4 text-[#89B036]" />
                        Add Project Video
                      </h3>
                      <form onSubmit={handleCreateVideo} className="space-y-4">
                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Video Title
                          </label>
                          <input
                            type="text"
                            required
                            value={newVideo.title}
                            onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                            placeholder="e.g. Kochi Villa Walkthrough"
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Category
                          </label>
                          <select
                            value={newVideo.category}
                            onChange={(e) => setNewVideo({ ...newVideo, category: e.target.value })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2.5 text-xs text-[#3A3A3A] outline-none"
                          >
                            {services.length > 0 ? (
                              services.map((svc: any) => {
                                const name = svc.title || svc.name || "Service";
                                return (
                                  <option key={`vid-cat-${svc._id || name}`} value={name}>
                                    {name}
                                  </option>
                                );
                              })
                            ) : (
                              <>
                                <option value="Interior">Interior</option>
                                <option value="Landscaping">Landscaping</option>
                                <option value="Kitchen">Kitchen</option>
                                <option value="Outdoor">Outdoor</option>
                              </>
                            )}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Paste Video URL
                          </label>
                          <input
                            type="text"
                            value={newVideo.videoUrl}
                            onChange={(e) => setNewVideo({ ...newVideo, videoUrl: e.target.value })}
                            placeholder="Paste video URL (e.g. https://...)"
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-gray-50/50 rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>

                        <div className="pt-2">
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            OR Upload Video File
                          </label>
                          <input
                            ref={videoFileInputRef}
                            type="file"
                            accept="video/*"
                            onChange={(e) => setNewVideo({ ...newVideo, videoFile: e.target.files?.[0] || null })}
                            className="w-full text-[10px] text-gray-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[9px] file:font-bold file:uppercase file:tracking-wider file:bg-[#89B036]/10 file:text-[#89B036] file:cursor-pointer"
                          />
                        </div>

                        <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={newVideo.isHighlightedOnHome}
                            onChange={(e) => setNewVideo({ ...newVideo, isHighlightedOnHome: e.target.checked })}
                            className="w-4 h-4 accent-[#89B036] rounded cursor-pointer"
                          />
                          <span className="text-[11px] font-semibold text-[#3A3A3A]">
                            Highlight on Home Page (autoplays on scroll)
                          </span>
                        </label>

                        <button
                          type="submit"
                          disabled={videoSaving}
                          className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-[#2B2C2E] hover:bg-[#1A1A1B] disabled:opacity-60 text-white text-[10px] font-bold uppercase tracking-wider rounded-xl shadow-sm transition-all mt-2 cursor-pointer"
                        >
                          <Film className="w-3.5 h-3.5 text-[#89B036]" />
                          {videoSaving
                            ? videoUploadProgress !== null
                              ? `Uploading Video (${videoUploadProgress}%)...`
                              : "Uploading Video..."
                            : "Publish Gallery Video"}
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Right Column: Separate Images & Videos Lists */}
                  <div className="lg:col-span-2 space-y-6">
                    {/* Separate Videos Manager */}
                    <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
                        <div>
                          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-2">
                            <Film className="w-4 h-4 text-[#89B036]" />
                            Gallery &amp; Project Videos ({videos.length})
                          </h3>
                          <p className="text-[10px] text-gray-400 mt-1">
                            Shown separately in Projects. Highlight one video to autoplay when scrolled on the Home page.
                          </p>
                        </div>
                      </div>

                      {videos.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-8">
                          No videos uploaded yet. Add one using the Add Project Video form.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {videos.map((v) => {
                            const parsed = parseVideoSource(v.videoUrl);
                            return (
                              <div
                                key={v._id}
                                className={`rounded-2xl overflow-hidden border transition-all bg-gray-50 flex flex-col justify-between ${
                                  v.isHighlightedOnHome
                                    ? "border-[#89B036] ring-2 ring-[#89B036]/20 shadow-md"
                                    : "border-[#EBEAE5] shadow-sm"
                                }`}
                              >
                                <div className="relative aspect-video w-full bg-black">
                                  {parsed.type === "youtube" ? (
                                    <iframe
                                      src={`${parsed.embedUrl}?rel=0`}
                                      title={v.title}
                                      allowFullScreen
                                      className="w-full h-full border-0"
                                    />
                                  ) : (
                                    <video
                                      src={parsed.url}
                                      controls
                                      playsInline
                                      preload="metadata"
                                      className="w-full h-full object-contain"
                                    />
                                  )}
                                  {v.isHighlightedOnHome && (
                                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#89B036] text-white text-[9px] font-bold uppercase tracking-wider shadow">
                                      <HighlightIcon className="w-3 h-3" />
                                      Home Highlight
                                    </span>
                                  )}
                                </div>

                                <div className="p-3 space-y-2.5 bg-white">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="text-xs font-semibold text-[#3A3A3A] truncate">{v.title}</p>
                                      <span className="inline-block text-[9px] font-bold uppercase tracking-wider text-[#89B036]">
                                        {v.category || "Interior"}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() => handleDeleteVideo(v._id)}
                                      className="shrink-0 p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 transition-colors cursor-pointer"
                                      title="Delete video"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>

                                  <button
                                    type="button"
                                    onClick={() => handleToggleHighlightVideo(v)}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                                      v.isHighlightedOnHome
                                        ? "bg-[#89B036] text-white border-[#89B036]"
                                        : "bg-gray-50 hover:bg-[#89B036]/10 text-[#3A3A3A] border-[#EBEAE5] hover:border-[#89B036]"
                                    }`}
                                  >
                                    <Star className={`w-3 h-3 ${v.isHighlightedOnHome ? "fill-white" : ""}`} />
                                    {v.isHighlightedOnHome ? "Highlighted on Home (Click to Unset)" : "Highlight on Home"}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Gallery Images — grouped by category */}
                    <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs">
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
                        Masonry Gallery Assets ({gallery.length})
                      </h3>

                      {gallery.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-10">No gallery images yet. Add one using the form.</p>
                      ) : (
                        (() => {
                          // Group gallery items by category
                          const grouped: Record<string, typeof gallery> = {};
                          gallery.forEach((g) => {
                            const cat = g.category || "Uncategorised";
                            if (!grouped[cat]) grouped[cat] = [];
                            grouped[cat].push(g);
                          });
                          return Object.entries(grouped).map(([cat, items]) => (
                            <div key={cat} className="mb-10 last:mb-0">
                              {/* Category header */}
                              <div className="flex items-center gap-3 mb-4">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-[#89B036] bg-[#89B036]/10 border border-[#89B036]/20 px-3 py-1 rounded-full">
                                  {cat}
                                </span>
                                <span className="text-[10px] text-gray-400 font-medium">{items.length} image{items.length !== 1 ? "s" : ""}</span>
                                <div className="flex-1 h-px bg-[#EBEAE5]" />
                              </div>

                              {/* Images grid — 2 cols on mobile, 3 on tablet, 4 on desktop */}
                              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                                {items.map((g) => (
                                  <div key={g._id} className="group relative rounded-2xl overflow-hidden border border-[#EBEAE5] shadow-sm hover:shadow-md transition-all bg-gray-50">
                                    {/* Large image */}
                                    <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100">
                                      {g.image ? (
                                        <img
                                          src={g.image}
                                          alt={g.title}
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                          onError={(e) => { e.currentTarget.style.display = "none"; }}
                                        />
                                      ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">No image</div>
                                      )}
                                    </div>

                                    {/* Caption + delete */}
                                    <div className="p-2.5 flex items-center justify-between gap-2">
                                      <p className="text-[11px] font-semibold text-[#3A3A3A] leading-tight truncate flex-1">{g.title}</p>
                                      <button
                                        onClick={() => handleDeleteGallery(g._id)}
                                        className="shrink-0 p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 transition-colors cursor-pointer"
                                        title="Delete image"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ));
                        })()
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 11: TESTIMONIALS MODERATION ── */}
              {activeTab === "testimonials" && (
                <div className="bg-white border border-[#EBEAE5] rounded-3xl p-6 shadow-xs">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Customer Reviews &amp; Testimonials ({testimonials.length})</h3>
                      <p className="text-[10px] text-gray-400 mt-1">Manage real customer experiences and ratings displayed live on the website</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAddReviewForm((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#89B036] hover:bg-[#546622] text-white text-[10px] font-bold uppercase tracking-wider rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      {showAddReviewForm ? "Close Form" : "Add New Review"}
                    </button>
                  </div>

                  {/* Add Review Card Form */}
                  {showAddReviewForm && (
                    <form onSubmit={handleAddAdminReview} className="bg-gray-50/70 border border-[#EBEAE5] rounded-2xl p-5 mb-8 space-y-4">
                      <div className="border-b border-gray-200/80 pb-2 mb-3">
                        <h4 className="text-xs font-bold text-[#3A3A3A] uppercase tracking-wider">Publish New Client Review</h4>
                        <p className="text-[10px] text-gray-400">This review will appear live inside the website homepage slider</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Client Full Name *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Priya Menon"
                            value={adminReviewForm.name}
                            onChange={(e) => setAdminReviewForm({ ...adminReviewForm, name: e.target.value })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-white rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Location / Role (e.g. Homeowner, Kochi) *
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. Villa Owner, Thrissur"
                            value={adminReviewForm.role}
                            onChange={(e) => setAdminReviewForm({ ...adminReviewForm, role: e.target.value })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-white rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Project Category
                          </label>
                          <select
                            value={adminReviewForm.category}
                            onChange={(e) => setAdminReviewForm({ ...adminReviewForm, category: e.target.value })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-white rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          >
                            <option value="Interior Design">Interior Design</option>
                            <option value="Landscaping">Landscaping</option>
                            <option value="Modular Kitchen">Modular Kitchen</option>
                            <option value="Garden Design">Garden Design</option>
                            <option value="Commercial Interior">Commercial Interior</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                            Rating (1 to 5 Stars)
                          </label>
                          <select
                            value={adminReviewForm.rating}
                            onChange={(e) => setAdminReviewForm({ ...adminReviewForm, rating: Number(e.target.value) })}
                            className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-white rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                          >
                            <option value={5}>5 Stars (★★★★★)</option>
                            <option value={4}>4 Stars (★★★★☆)</option>
                            <option value={3}>3 Stars (★★★☆☆)</option>
                            <option value={2}>2 Stars (★★☆☆☆)</option>
                            <option value={1}>1 Star (★☆☆☆☆)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                          Review Content / Client Story *
                        </label>
                        <textarea
                          rows={3}
                          required
                          placeholder="Describe the experience, work quality, professionalism..."
                          value={adminReviewForm.text}
                          onChange={(e) => setAdminReviewForm({ ...adminReviewForm, text: e.target.value })}
                          className="w-full border-0 border-b-2 border-gray-200 focus:border-[#89B036] focus:ring-0 focus:shadow-sm focus:bg-white transition-all bg-white rounded-t-xl px-3 py-2 text-xs text-[#3A3A3A] outline-none"
                        />
                      </div>

                      <div className="flex gap-3 justify-end pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddReviewForm(false)}
                          className="px-4 py-2 border border-gray-300 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={adminReviewSaving}
                          className="px-6 py-2 bg-[#89B036] hover:bg-[#546622] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-all shadow-xs disabled:opacity-50 cursor-pointer"
                        >
                          {adminReviewSaving ? "Publishing..." : "Publish Review"}
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {testimonials.map((item) => (
                      <div key={item._id} className="bg-gray-50/50 border border-[#EBEAE5] p-5 rounded-2xl flex flex-col justify-between hover:border-gray-300 transition-all shadow-2xs">
                        <div>
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex text-amber-400">
                              {[...Array(Number(item.rating) || 5)].map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-current text-amber-400" />
                              ))}
                            </div>
                            <span className="text-[8px] bg-white border border-[#EBEAE5] text-gray-400 px-2 py-0.5 rounded uppercase font-bold tracking-wider">
                              {item.category || item.projectType || "General"}
                            </span>
                          </div>

                          <p className="text-xs text-[#545454] italic mb-4 leading-relaxed font-semibold">
                            &ldquo;{item.text || item.comment}&rdquo;
                          </p>
                        </div>

                        <div className="flex justify-between items-center pt-3 border-t border-[#EBEAE5]">
                          <div>
                            <h4 className="font-bold text-xs text-[#3A3A3A]">{item.name}</h4>
                            <p className="text-[9px] text-gray-400 font-semibold tracking-wide mt-0.5">
                              {item.role || item.designation || "Homeowner"}
                            </p>
                          </div>

                          <button
                            onClick={() => handleDeleteTestimonial(item._id)}
                            className="p-1.5 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg border border-red-100 transition-colors cursor-pointer"
                            title="Delete review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {testimonials.length === 0 && (
                      <div className="col-span-2 py-12 text-center bg-gray-50/40 rounded-2xl border border-dashed border-gray-200">
                        <p className="text-xs text-gray-500 font-semibold">No reviews published inside the database yet.</p>
                        <p className="text-[10px] text-gray-400 mt-1">Click &ldquo;Add New Review&rdquo; above to publish your first customer testimonial.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

            </motion.div>
          )}
        </div>
      </div>
    </main>
  );
}
