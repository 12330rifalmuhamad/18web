"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Images,
  FolderKanban,
  Tags,
  Briefcase,
  CalendarCheck,
  Settings,
  User,
  Plus,
  Trash2,
  Edit,
  Eye,
  LogOut,
  Save,
  MessageSquare,
  Check,
  Star,
  ExternalLink,
  Upload,
  ArrowUpRight,
  MoveUp,
  MoveDown,
  Layers,
  FileText,
  Home,
  Info,
  Phone,
  Cloud,
  CheckCircle2,
  Copy,
  RefreshCw,
  Sliders,
  ChevronUp,
  ChevronDown,
  Play,
  Pause,
  Sun,
  Moon,
  X,
  Search,
  AlertCircle,
  Loader2,
  Menu,
  Calendar,
  Kanban
} from "lucide-react";

const InstagramGlyph = ({ size = 16, className = "" }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);
import DelapanBelasLogo from "@/components/DelapanBelasLogo";
import CrmPanel from "@/components/admin/CrmPanel";
import InvoicesPanel from "@/components/admin/InvoicesPanel";
import ScheduleCalendarPanel from "@/components/admin/ScheduleCalendarPanel";
import JobsBoardPanel from "@/components/admin/JobsBoardPanel";
import SocialMediaStudio from "@/components/admin/SocialMediaStudio";
import { Project, Service, Category, Inquiry, Invoice, StudioJob, SocialPost, WebsiteSettings, GalleryImage, HeroSlide, ScatterItem } from "@/lib/types";
import { generateInvoiceRefNumber } from "@/lib/invoiceFormat";

interface CloudinaryAsset {
  public_id: string;
  secure_url: string;
  format: string;
  width: number;
  height: number;
  created_at: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "cloudinary"
    | "pages"
    | "portfolio"
    | "gallery"
    | "services"
    | "categories"
    | "inquiries"
    | "schedule"
    | "jobs"
    | "invoices"
    | "social"
    | "settings"
  >("overview");

  // Page editor sub-tab
  const [pageSubTab, setPageSubTab] = useState<"home" | "about" | "contact">("home");

  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [jobs, setJobs] = useState<StudioJob[]>([]);
  const [socialPosts, setSocialPosts] = useState<SocialPost[]>([]);
  const [nextInvoiceNumber, setNextInvoiceNumber] = useState(() =>
    generateInvoiceRefNumber([])
  );
  const [invoiceDraftLead, setInvoiceDraftLead] = useState<Inquiry | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  // Cloudinary assets state
  const [cloudinaryAssets, setCloudinaryAssets] = useState<CloudinaryAsset[]>([]);
  const [loadingCloudinary, setLoadingCloudinary] = useState(false);
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [uploadStatusText, setUploadStatusText] = useState("");
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  // Modal / Form state for Project editing & creation
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isEditingProject, setIsEditingProject] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const [projectForm, setProjectForm] = useState<Partial<Project>>({
    title: "",
    subtitle: "",
    category: "Portrait",
    date: "",
    location: "",
    client: "",
    featured: false,
    coverImage: "",
    description: "",
    story: "",
    tags: [],
    images: [],
  });

  // Media Picker Modal (to pick an asset from Cloudinary into project, gallery, hero slide, scatter, or service)
  const [isMediaPickerOpen, setIsMediaPickerOpen] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    "projectCover" | "galleryAdd" | "aboutImage" | "heroSlide" | "scatterItem" | "serviceImage"
  >("projectCover");
  const [mediaPickerSearch, setMediaPickerSearch] = useState("");

  // Hero Slide Modal State
  const [slideModalOpen, setSlideModalOpen] = useState(false);
  const [editingSlideIndex, setEditingSlideIndex] = useState<number | null>(null);
  const [slideForm, setSlideForm] = useState<HeroSlide>({
    id: "",
    url: "",
    title: "",
    location: "",
    category: "",
    headline: "",
    subtitle: "",
    ctaText: "",
    ctaLink: "",
  });

  // Scatter Grid Modal State
  const [scatterModalOpen, setScatterModalOpen] = useState(false);
  const [editingScatterIndex, setEditingScatterIndex] = useState<number | null>(null);
  const [scatterForm, setScatterForm] = useState<ScatterItem>({
    id: "",
    url: "",
    title: "",
    caption: "",
    category: "",
  });

  // Service Edit Modal State
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [serviceForm, setServiceForm] = useState<Partial<Service>>({});

  // Photo URL adder for Gallery tab
  const [newPhotoUrl, setNewPhotoUrl] = useState("");
  const [newPhotoCaption, setNewPhotoCaption] = useState("");
  const [selectedGalleryProjectId, setSelectedGalleryProjectId] = useState<string>("");

  // Global Escape key handler (closes only topmost modal) + body scroll lock
  useEffect(() => {
    const anyModalOpen =
      isMediaPickerOpen || slideModalOpen || scatterModalOpen || isEditingProject || serviceModalOpen;
    document.body.style.overflow = anyModalOpen ? "hidden" : "";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (isMediaPickerOpen) {
        setIsMediaPickerOpen(false);
      } else if (slideModalOpen) {
        setSlideModalOpen(false);
      } else if (scatterModalOpen) {
        setScatterModalOpen(false);
      } else if (isEditingProject) {
        setIsEditingProject(false);
      } else if (serviceModalOpen) {
        setServiceModalOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isMediaPickerOpen, slideModalOpen, scatterModalOpen, isEditingProject, serviceModalOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Check auth
      const authRes = await fetch("/api/auth");
      const authData = await authRes.json();
      if (!authData.authenticated) {
        router.push("/admin/login");
        return;
      }

      const [pRes, cRes, sRes, iRes, invRes, jobRes, socialRes, setRes] = await Promise.all([
        fetch("/api/projects").then((r) => r.json()),
        fetch("/api/categories").then((r) => r.json()),
        fetch("/api/services").then((r) => r.json()),
        fetch("/api/inquiries").then((r) => r.json()),
        fetch("/api/invoices").then((r) => r.json()),
        fetch("/api/jobs").then((r) => r.json()),
        fetch("/api/social-posts").then((r) => r.json()),
        fetch("/api/settings").then((r) => r.json()),
      ]);

      if (pRes.success) {
        setProjects(pRes.data);
        if (pRes.data.length > 0 && !selectedGalleryProjectId) {
          setSelectedGalleryProjectId(pRes.data[0].id);
        }
      }
      if (cRes.success) setCategories(cRes.data);
      if (sRes.success) setServices(sRes.data);
      if (iRes.success) setInquiries(iRes.data);
      if (invRes.success) {
        setInvoices(invRes.data || []);
        if (invRes.nextInvoiceNumber) setNextInvoiceNumber(invRes.nextInvoiceNumber);
      }
      if (jobRes.success) setJobs(jobRes.data || []);
      if (socialRes.success) setSocialPosts(socialRes.data || []);
      if (setRes.success) setSettings(setRes.data);
    } catch (err) {
      console.error("Admin load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCloudinaryAssets = async () => {
    setLoadingCloudinary(true);
    try {
      const res = await fetch("/api/cloudinary?folder=public/18web");
      const data = await res.json();
      if (data.success) {
        setCloudinaryAssets(data.data || []);
      }
    } catch (err) {
      console.error("Failed to load Cloudinary assets:", err);
    } finally {
      setLoadingCloudinary(false);
    }
  };

  useEffect(() => {
    fetchData();
    fetchCloudinaryAssets();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    router.push("/admin/login");
  };

  // Optimize oversized (>9MB) image files in browser so they never hit Cloudinary 10MB limit
  const prepareImageForUpload = async (file: File): Promise<File> => {
    const MAX_BYTES = 9 * 1024 * 1024;
    if (!file.type.startsWith("image/") || file.size <= MAX_BYTES) {
      return file;
    }

    return new Promise((resolve) => {
      const img = new window.Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const MAX_DIM = 3840;
        let { width, height } = img;
        if (width > MAX_DIM || height > MAX_DIM) {
          const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const tryEncode = (quality: number) => {
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve(file);
                return;
              }
              if (blob.size > MAX_BYTES && quality > 0.72) {
                tryEncode(quality - 0.08);
                return;
              }
              const cleanName = file.name.replace(/\.[^.]+$/, "") + ".jpg";
              resolve(new File([blob], cleanName, { type: "image/jpeg" }));
            },
            "image/jpeg",
            quality
          );
        };
        tryEncode(0.92);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  };

  // Upload directly to Cloudinary via signed upload (bypasses Nginx 413), with server proxy fallback
  const uploadSingleFile = async (file: File): Promise<CloudinaryAsset> => {
    const readyFile = await prepareImageForUpload(file);

    try {
      const signRes = await fetch("/api/cloudinary?action=sign&folder=public/18web");
      if (signRes.ok) {
        const signJson = await signRes.json();
        if (signJson.success && signJson.data) {
          const s = signJson.data;
          const fd = new FormData();
          fd.append("file", readyFile);
          fd.append("api_key", s.apiKey);
          fd.append("timestamp", String(s.timestamp));
          fd.append("signature", s.signature);
          fd.append("folder", s.folder);
          fd.append("asset_folder", s.asset_folder);
          fd.append("use_filename", s.use_filename);
          fd.append("unique_filename", s.unique_filename);

          const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${s.cloudName}/image/upload`, {
            method: "POST",
            body: fd,
          });
          if (cloudRes.ok) {
            const cData = await cloudRes.json();
            return {
              public_id: cData.public_id,
              secure_url: cData.secure_url,
              format: cData.format || "jpg",
              width: cData.width || 0,
              height: cData.height || 0,
              created_at: cData.created_at || new Date().toISOString(),
            };
          }
        }
      }
    } catch {
      // Fallback to Next.js API route
    }

    const formData = new FormData();
    formData.append("file", readyFile);
    formData.append("folder", "public/18web");

    const res = await fetch("/api/cloudinary", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      if (res.status === 413) {
        throw new Error("File terlalu besar untuk server proxy (HTTP 413).");
      }
      const text = await res.text();
      throw new Error(`Upload gagal (${res.status}): ${text.slice(0, 80)}`);
    }

    const data = await res.json();
    if (!data.success || !data.data?.secure_url) {
      throw new Error(data.error || "Upload failed");
    }
    return {
      public_id: data.data.public_id,
      secure_url: data.data.secure_url,
      format: data.data.format || "jpg",
      width: data.data.width || 0,
      height: data.data.height || 0,
      created_at: data.data.created_at || new Date().toISOString(),
    };
  };

  const handleTargetFileUpload = async (
    target:
      | "cloudinary"
      | "heroSlide"
      | "scatterItem"
      | "projectCover"
      | "galleryAdd"
      | "aboutImage"
      | "mediaPicker",
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setUploadingTarget(target);
    try {
      const uploaded: CloudinaryAsset[] = [];
      for (let i = 0; i < files.length; i++) {
        setUploadStatusText(
          files.length > 1 ? `Uploading ${i + 1} / ${files.length}...` : "Uploading photo..."
        );
        const asset = await uploadSingleFile(files[i]);
        uploaded.push(asset);
      }

      if (uploaded.length > 0) {
        setCloudinaryAssets((prev) => {
          const existingIds = new Set(uploaded.map((u) => u.public_id));
          return [...uploaded, ...prev.filter((p) => !existingIds.has(p.public_id))];
        });

        const primaryUrl = uploaded[0].secure_url;
        if (target === "heroSlide") {
          setSlideForm((prev) => ({ ...prev, url: primaryUrl }));
        } else if (target === "scatterItem") {
          setScatterForm((prev) => ({ ...prev, url: primaryUrl }));
        } else if (target === "projectCover") {
          setProjectForm((prev) => ({ ...prev, coverImage: primaryUrl }));
        } else if (target === "galleryAdd") {
          setNewPhotoUrl(primaryUrl);
        } else if (target === "aboutImage") {
          setSettings((prev) => (prev ? { ...prev, founderImage: primaryUrl } : prev));
        }

        showToast(
          "success",
          uploaded.length > 1
            ? `${uploaded.length} foto berhasil diupload ke public/18web!`
            : "Foto berhasil diupload ke Cloudinary public/18web!"
        );
        fetchCloudinaryAssets();
      }
    } catch (err) {
      showToast("error", (err as Error).message);
    } finally {
      setUploadingTarget(null);
      setUploadStatusText("");
      e.target.value = "";
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    showToast("success", "URL Cloudinary berhasil disalin.");
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  // When an asset is picked from the Cloudinary picker modal
  const handleSelectCloudinaryAsset = (url: string) => {
    if (mediaPickerTarget === "projectCover") {
      setProjectForm((prev) => ({ ...prev, coverImage: url }));
    } else if (mediaPickerTarget === "galleryAdd") {
      setNewPhotoUrl(url);
    } else if (mediaPickerTarget === "aboutImage") {
      setSettings((prev) => (prev ? { ...prev, founderImage: url } : prev));
    } else if (mediaPickerTarget === "heroSlide") {
      setSlideForm((prev) => ({ ...prev, url }));
    } else if (mediaPickerTarget === "scatterItem") {
      setScatterForm((prev) => ({ ...prev, url }));
    } else if (mediaPickerTarget === "serviceImage") {
      setServiceForm((prev) => ({ ...prev, image: url }));
    }
    setIsMediaPickerOpen(false);
  };

  // Slide Management Helpers
  const openAddSlideModal = () => {
    setEditingSlideIndex(null);
    setSlideForm({
      id: `slide-${Date.now()}`,
      url: cloudinaryAssets[0]?.secure_url || "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
      title: "",
      location: "Karawang, Indonesia",
      category: "Editorial",
      headline: "",
      subtitle: "",
      ctaText: "Explore Portfolio",
      ctaLink: "/portfolio",
    });
    setSlideModalOpen(true);
  };

  const openEditSlideModal = (idx: number) => {
    if (!settings || !settings.heroSlides) return;
    setEditingSlideIndex(idx);
    setSlideForm({ ...settings.heroSlides[idx] });
    setSlideModalOpen(true);
  };

  const handleSaveSlideModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    if (!slideForm.url.trim()) {
      showToast("error", "URL foto slide wajib diisi.");
      return;
    }

    const currentSlides = [...(settings.heroSlides || [])];
    if (editingSlideIndex !== null && editingSlideIndex >= 0) {
      currentSlides[editingSlideIndex] = slideForm;
    } else {
      currentSlides.push({
        ...slideForm,
        id: slideForm.id || `slide-${Date.now()}`,
      });
    }

    const updatedSettings = {
      ...settings,
      heroSlides: currentSlides,
    };
    setSettings(updatedSettings);
    setSlideModalOpen(false);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.data);
        showToast("success", "Hero slide berhasil disimpan.");
      } else {
        showToast("error", data.error || "Gagal menyimpan hero slide.");
      }
    } catch (err) {
      showToast("error", "Gagal menyimpan slide: " + (err as Error).message);
    }
  };

  const handleDeleteSlide = async (idx: number) => {
    if (!settings || !settings.heroSlides) return;
    if (!confirm("Are you sure you want to remove this hero slide?")) return;

    const currentSlides = settings.heroSlides.filter((_, i) => i !== idx);
    const updatedSettings = {
      ...settings,
      heroSlides: currentSlides,
    };
    setSettings(updatedSettings);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.data);
        showToast("success", "Hero slide dihapus.");
      } else {
        showToast("error", data.error || "Gagal menghapus hero slide.");
      }
    } catch (err) {
      showToast("error", "Gagal menghapus slide: " + (err as Error).message);
    }
  };

  const handleMoveSlide = async (idx: number, direction: "up" | "down") => {
    if (!settings || !settings.heroSlides) return;
    const currentSlides = [...settings.heroSlides];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= currentSlides.length) return;

    const temp = currentSlides[idx];
    currentSlides[idx] = currentSlides[targetIdx];
    currentSlides[targetIdx] = temp;

    const updatedSettings = {
      ...settings,
      heroSlides: currentSlides,
    };
    setSettings(updatedSettings);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.data);
        showToast("success", "Urutan hero slide diperbarui.");
      } else {
        showToast("error", data.error || "Gagal mengubah urutan slide.");
      }
    } catch (err) {
      showToast("error", "Gagal mengubah urutan slide: " + (err as Error).message);
    }
  };

  // Scatter Canvas Management Helpers
  const openAddScatterModal = () => {
    setEditingScatterIndex(null);
    setScatterForm({
      id: `sc-${Date.now()}`,
      url: cloudinaryAssets[0]?.secure_url || "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882951/public/18web/vklgdi0floutwc7kdvbi.jpg",
      title: "",
      caption: "",
      category: "Editorial",
    });
    setScatterModalOpen(true);
  };

  const openEditScatterModal = (idx: number) => {
    if (!settings || !settings.scatterItems) return;
    setEditingScatterIndex(idx);
    setScatterForm({ ...settings.scatterItems[idx] });
    setScatterModalOpen(true);
  };

  const handleSaveScatterModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    if (!scatterForm.url.trim()) {
      showToast("error", "URL foto canvas wajib diisi.");
      return;
    }

    const currentItems = [...(settings.scatterItems || [])];
    if (editingScatterIndex !== null && editingScatterIndex >= 0) {
      currentItems[editingScatterIndex] = scatterForm;
    } else {
      currentItems.push({
        ...scatterForm,
        id: scatterForm.id || `sc-${Date.now()}`,
      });
    }

    const updatedSettings = {
      ...settings,
      scatterItems: currentItems,
    };
    setSettings(updatedSettings);
    setScatterModalOpen(false);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.data);
        showToast("success", "Foto Scattered Archive berhasil disimpan.");
      } else {
        showToast("error", data.error || "Gagal menyimpan foto canvas.");
      }
    } catch (err) {
      showToast("error", "Gagal menyimpan foto canvas: " + (err as Error).message);
    }
  };

  const handleDeleteScatter = async (idx: number) => {
    if (!settings || !settings.scatterItems) return;
    if (!confirm("Are you sure you want to remove this photograph from the Scattered Archive?")) return;

    const currentItems = settings.scatterItems.filter((_, i) => i !== idx);
    const updatedSettings = {
      ...settings,
      scatterItems: currentItems,
    };
    setSettings(updatedSettings);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.data);
        showToast("success", "Foto dihapus dari Scattered Archive.");
      } else {
        showToast("error", data.error || "Gagal menghapus foto canvas.");
      }
    } catch (err) {
      showToast("error", "Gagal menghapus foto canvas: " + (err as Error).message);
    }
  };

  const handleMoveScatter = async (idx: number, direction: "up" | "down") => {
    if (!settings || !settings.scatterItems) return;
    const currentItems = [...settings.scatterItems];
    const targetIdx = direction === "up" ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= currentItems.length) return;

    const temp = currentItems[idx];
    currentItems[idx] = currentItems[targetIdx];
    currentItems[targetIdx] = temp;

    const updatedSettings = {
      ...settings,
      scatterItems: currentItems,
    };
    setSettings(updatedSettings);

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedSettings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSettings(data.data);
        showToast("success", "Posisi slot Scattered Archive diperbarui.");
      } else {
        showToast("error", data.error || "Gagal mengubah posisi slot.");
      }
    } catch (err) {
      showToast("error", "Gagal mengubah urutan canvas: " + (err as Error).message);
    }
  };

  const openEditServiceModal = (srv: Service) => {
    setServiceForm({ ...srv });
    setServiceModalOpen(true);
  };

  const handleSaveServiceModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.id) return;
    try {
      const res = await fetch("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(serviceForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setServiceModalOpen(false);
        showToast("success", "Paket layanan berhasil diperbarui.");
        fetchData();
      } else {
        showToast("error", data.error || "Gagal memperbarui layanan.");
      }
    } catch (err) {
      showToast("error", "Error updating service: " + (err as Error).message);
    }
  };

  // Save Settings / Page content changes
  const handleSaveSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!settings) return;
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Pengaturan halaman berhasil disimpan!");
        setSettings(data.data);
        if (data.data.defaultTheme) {
          if (data.data.defaultTheme === "dark") {
            document.documentElement.classList.add("dark");
          } else {
            document.documentElement.classList.remove("dark");
          }
          try {
            localStorage.setItem("delapanbelas-theme", data.data.defaultTheme);
          } catch { }
        }
      } else {
        showToast("error", data.error || "Gagal menyimpan pengaturan.");
      }
    } catch (err) {
      showToast("error", "Error saving: " + (err as Error).message);
    }
  };

  // Project CRUD operations
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.title?.trim() || !projectForm.coverImage?.trim()) {
      showToast("error", "Judul Project dan Cover Image URL wajib diisi.");
      return;
    }

    setSavingProject(true);
    try {
      const url = selectedProject
        ? `/api/projects/${selectedProject.slug || selectedProject.id}`
        : "/api/projects";
      const method = selectedProject ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(projectForm),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast(
          "success",
          selectedProject ? "Project berhasil diperbarui!" : "Project baru berhasil dibuat!"
        );
        setIsEditingProject(false);
        setSelectedProject(null);
        fetchData();
      } else {
        showToast("error", data.error || "Gagal menyimpan project.");
      }
    } catch (err) {
      showToast("error", "Error saving project: " + (err as Error).message);
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (idOrSlug: string) => {
    if (!confirm("Are you sure you want to delete this project?")) return;
    try {
      const res = await fetch(`/api/projects/${idOrSlug}`, { method: "DELETE" });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Project dihapus.");
        fetchData();
      } else {
        showToast("error", data.error || "Gagal menghapus project.");
      }
    } catch (err) {
      showToast("error", "Error deleting: " + (err as Error).message);
    }
  };

  const openCreateModal = () => {
    setSelectedProject(null);
    setProjectForm({
      title: "",
      subtitle: "",
      category: categories[0]?.name || "Portrait",
      date: new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }),
      location: "Karawang Studio",
      client: "",
      featured: false,
      coverImage: cloudinaryAssets[0]?.secure_url || "https://res.cloudinary.com/dn4bhcsuh/image/upload/v1795882923/public/18web/c23gzecvtp3kggqq27ej.jpg",
      description: "",
      story: "",
      tags: ["Delapanbelas", "Editorial"],
      images: [],
    });
    setIsEditingProject(true);
  };

  const openEditModal = (p: Project) => {
    setSelectedProject(p);
    setProjectForm({
      title: p.title,
      subtitle: p.subtitle,
      category: p.category,
      date: p.date,
      location: p.location,
      client: p.client || "",
      featured: p.featured,
      coverImage: p.coverImage,
      description: p.description,
      story: p.story || "",
      tags: p.tags || [],
      images: p.images || [],
    });
    setIsEditingProject(true);
  };

  // Gallery Management: Add photo to project
  const handleAddPhotoToProject = async () => {
    if (!selectedGalleryProjectId || !newPhotoUrl.trim()) {
      showToast("error", "Masukkan URL atau pilih foto dari Cloudinary terlebih dahulu.");
      return;
    }
    const target = projects.find((p) => p.id === selectedGalleryProjectId);
    if (!target) return;

    const newImg: GalleryImage = {
      id: `img-${Date.now()}`,
      url: newPhotoUrl.trim(),
      caption: newPhotoCaption.trim() || undefined,
      aspect: "portrait",
    };

    const updatedImages = [...(target.images || []), newImg];
    try {
      const res = await fetch(`/api/projects/${target.slug || target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: updatedImages }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setNewPhotoUrl("");
        setNewPhotoCaption("");
        showToast("success", "Foto berhasil ditambahkan ke galeri project!");
        fetchData();
      } else {
        showToast("error", data.error || "Gagal menambah foto ke project.");
      }
    } catch (err) {
      showToast("error", "Gagal menambah foto: " + (err as Error).message);
    }
  };

  const handleRemovePhotoFromProject = async (projectId: string, photoId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const updated = target.images.filter((img) => img.id !== photoId);
    try {
      const res = await fetch(`/api/projects/${target.slug || target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: updated }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Foto dihapus dari galeri project.");
        fetchData();
      } else {
        showToast("error", data.error || "Gagal menghapus foto.");
      }
    } catch (err) {
      showToast("error", "Gagal menghapus foto: " + (err as Error).message);
    }
  };

  const handleSetCoverPhoto = async (projectId: string, imageUrl: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    try {
      const res = await fetch(`/api/projects/${target.slug || target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverImage: imageUrl }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Cover project berhasil diperbarui!");
        fetchData();
      } else {
        showToast("error", data.error || "Gagal memperbarui cover.");
      }
    } catch (err) {
      showToast("error", "Gagal memperbarui cover: " + (err as Error).message);
    }
  };

  const handleMovePhoto = async (projectId: string, index: number, direction: "up" | "down") => {
    const target = projects.find((p) => p.id === projectId);
    if (!target || !target.images) return;
    const images = [...target.images];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= images.length) return;
    const temp = images[index];
    images[index] = images[targetIndex];
    images[targetIndex] = temp;

    try {
      const res = await fetch(`/api/projects/${target.slug || target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showToast("success", "Urutan foto diperbarui.");
        fetchData();
      } else {
        showToast("error", data.error || "Gagal memindahkan foto.");
      }
    } catch (err) {
      showToast("error", "Gagal memindahkan foto: " + (err as Error).message);
    }
  };

  const totalPhotosCount = projects.reduce(
    (acc, p) => acc + 1 + (p.images ? p.images.length : 0),
    0
  );

  const selectedGalleryProject = projects.find((p) => p.id === selectedGalleryProjectId);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-offwhite dark:bg-noir-950 text-noir-900 dark:text-offwhite font-mono text-xs uppercase tracking-widest">
        Loading delapanbelas.pro Admin CMS...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F7F6F2] dark:bg-noir-950 text-noir-900 dark:text-offwhite font-sans transition-colors duration-300">
      {/* Floating Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[80] max-w-md px-4 py-3 shadow-2xl border flex items-center gap-3 text-xs font-sans transition-all ${toast.type === "success"
              ? "bg-forest text-white border-forest-light"
              : "bg-red-600 text-white border-red-400"
            }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={16} className="flex-shrink-0" />
          ) : (
            <AlertCircle size={16} className="flex-shrink-0" />
          )}
          <span className="flex-1 leading-relaxed">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="p-1 opacity-75 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-black/10 dark:border-white/10 bg-white dark:bg-noir-900 flex flex-col justify-between p-4 md:p-6 md:sticky md:top-0 md:h-screen md:overflow-y-auto">
        <div>
          {/* Delapan Belas Logo & Portal */}
          <div className="pb-4 md:pb-6 md:mb-6 md:border-b border-black/10 dark:border-white/10">
            <div className="flex items-center justify-between gap-2">
              <DelapanBelasLogo size="sm" />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const isCurrentlyDark = document.documentElement.classList.contains("dark");
                    const next = isCurrentlyDark ? "light" : "dark";
                    if (next === "dark") document.documentElement.classList.add("dark");
                    else document.documentElement.classList.remove("dark");
                    try { localStorage.setItem("delapanbelas-theme", next); } catch { }
                  }}
                  className="p-1.5 rounded text-noir-400 hover:text-noir-900 dark:hover:text-white transition-colors"
                  title="Toggle Admin Theme (Light / Dark)"
                >
                  <Sun size={15} className="hidden dark:block text-amber-400" />
                  <Moon size={15} className="block dark:hidden" />
                </button>
                <Link
                  href="/"
                  target="_blank"
                  className="p-1.5 rounded text-noir-400 hover:text-noir-900 dark:hover:text-white"
                  title="View Live delapanbelas.pro"
                >
                  <ExternalLink size={15} />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen((v) => !v)}
                  className="md:hidden p-1.5 rounded border border-black/10 dark:border-white/10 text-noir-700 dark:text-offwhite"
                  aria-label="Toggle Admin Menu"
                >
                  {mobileSidebarOpen ? <X size={16} /> : <Menu size={16} />}
                </button>
              </div>
            </div>
            <span className="hidden md:block text-[9px] uppercase tracking-[0.25em] font-mono text-forest mt-2">
              Studio Content Manager
            </span>
          </div>

          {/* Navigation Tabs - Grouped cleanly for ease of use */}
          <nav className={`${mobileSidebarOpen ? "block mt-4 pt-4 border-t border-black/10 dark:border-white/10" : "hidden"} md:block space-y-5`}>
            {[
              {
                group: "Bisnis & CRM",
                items: [
                  { id: "overview", label: "Ringkasan", icon: LayoutDashboard },
                  {
                    id: "inquiries",
                    label: "CRM & Klien",
                    icon: CalendarCheck,
                    badge: inquiries.filter((i) => i.status === "new").length,
                  },
                  {
                    id: "schedule",
                    label: "Kalender Schedule",
                    icon: Calendar,
                  },
                  {
                    id: "jobs",
                    label: "List Job (PM)",
                    icon: Kanban,
                    badge: jobs.filter((j) => j.stage !== "done").length,
                  },
                  {
                    id: "invoices",
                    label: "Invoice & Tagihan",
                    icon: FileText,
                    badge: invoices.filter((inv) => inv.status === "sent" || inv.status === "partial_paid" || inv.status === "overdue").length,
                  },
                ],
              },
              {
                group: "Konten & Social",
                items: [
                  { id: "social", label: "IG Feeds Studio", icon: InstagramGlyph, badge: socialPosts.length },
                  { id: "pages", label: "Halaman Web", icon: Layers },
                  { id: "portfolio", label: "Portofolio", icon: FolderKanban },
                  { id: "gallery", label: "Galeri Foto", icon: Images },
                  { id: "cloudinary", label: "Media Cloudinary", icon: Cloud, badge: cloudinaryAssets.length },
                  { id: "services", label: "Layanan Studio", icon: Briefcase },
                ],
              },
              {
                group: "Pengaturan",
                items: [
                  { id: "categories", label: "Kategori", icon: Tags },
                  { id: "settings", label: "Pengaturan & Bank", icon: Settings },
                ],
              },
            ].map((section) => (
              <div key={section.group} className="space-y-1">
                <span className="px-3 text-[9px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                  {section.group}
                </span>
                {section.items.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as typeof activeTab);
                        setMobileSidebarOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs font-sans tracking-wide transition-all rounded-sm ${isActive
                          ? "bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 font-medium shadow-sm"
                          : "text-noir-600 hover:bg-black/5 dark:hover:bg-white/5 dark:text-noir-300 hover:text-noir-900 dark:hover:text-white"
                        }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon size={15} />
                        <span>{tab.label}</span>
                      </div>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-forest text-white text-[9px] font-mono">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}

            <div className="md:hidden pt-3 mt-3 border-t border-black/10 dark:border-white/10">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs uppercase tracking-widest text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={15} />
                <span>Sign Out</span>
              </button>
            </div>
          </nav>
        </div>

        {/* Footer Logout */}
        <div className="hidden md:block pt-6 border-t border-black/10 dark:border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 text-xs uppercase tracking-widest text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-6 md:p-10 lg:p-12 overflow-y-auto">
        {/* 1. OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-8 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-black/10 dark:border-white/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-forest block mb-1">
                  delapanbelas.pro Studio Workspace
                </span>
                <h1 className="font-serif text-3xl md:text-4xl font-light text-noir-900 dark:text-offwhite">
                  Ringkasan Operasional Studio
                </h1>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("inquiries")}
                  className="px-4 py-2 border border-black/15 dark:border-white/15 hover:border-forest text-xs rounded-sm transition-colors"
                >
                  Buka CRM Klien
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("invoices")}
                  className="px-4 py-2 bg-forest text-white hover:bg-forest-light text-xs rounded-sm transition-colors inline-flex items-center gap-1.5"
                >
                  <Plus size={14} />
                  <span>Buat Invoice</span>
                </button>
              </div>
            </div>

            {/* Real Metrics Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: "Klien & Leads CRM",
                  value: inquiries.length,
                  sub: `${inquiries.filter((i) => i.status === "new").length} perlu direspon`,
                  onClick: () => setActiveTab("inquiries"),
                },
                {
                  label: "Invoice Masuk",
                  value: new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(
                    invoices.filter((i) => i.status !== "cancelled").reduce((s, i) => s + i.paidAmount, 0)
                  ),
                  sub: `${invoices.length} total invoice dibuat`,
                  onClick: () => setActiveTab("invoices"),
                },
                {
                  label: "Portofolio Karya",
                  value: projects.length,
                  sub: `${totalPhotosCount} total foto terpublikasi`,
                  onClick: () => setActiveTab("portfolio"),
                },
                {
                  label: "Media Cloudinary",
                  value: cloudinaryAssets.length,
                  sub: "Folder public/18web",
                  onClick: () => setActiveTab("cloudinary"),
                },
              ].map((m, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={m.onClick}
                  className="p-5 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 hover:border-forest/50 shadow-sm text-left rounded-sm transition-all"
                >
                  <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-noir-400 block mb-2">
                    {m.label}
                  </span>
                  <div className="font-serif text-2xl md:text-3xl font-light text-noir-900 dark:text-offwhite mb-1 truncate">
                    {m.value}
                  </div>
                  <span className="text-[11px] font-sans text-forest font-light">
                    {m.sub}
                  </span>
                </button>
              ))}
            </div>

            {/* Recent CRM Leads & Quick Shortcuts */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 rounded-sm">
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-black/10 dark:border-white/10">
                  <h3 className="font-serif text-xl font-normal text-noir-900 dark:text-offwhite">
                    Prospek & Klien Terbaru
                  </h3>
                  <button
                    onClick={() => setActiveTab("inquiries")}
                    className="text-xs uppercase tracking-widest text-forest hover:underline"
                  >
                    Kelola di CRM ({inquiries.length})
                  </button>
                </div>

                <div className="divide-y divide-black/5 dark:divide-white/5">
                  {inquiries.slice(0, 5).map((inq) => (
                    <div key={inq.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2.5">
                          <span className="font-serif text-base text-noir-900 dark:text-offwhite">
                            {inq.name}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono tracking-wider ${inq.status === "new"
                              ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                              : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300"
                            }`}>
                            {inq.status}
                          </span>
                        </div>
                        <p className="text-xs text-noir-500 font-sans mt-0.5">
                          {inq.service} • {inq.eventDate || "Tanggal TBD"} • {inq.eventLocation || "-"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setInvoiceDraftLead(inq);
                            setActiveTab("invoices");
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 hover:bg-forest hover:text-white rounded-sm text-[11px] transition-colors"
                        >
                          <FileText size={12} />
                          <span>Buat Invoice</span>
                        </button>
                        <a
                          href={`https://wa.me/${inq.whatsapp.replace(/[^0-9]/g, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-forest/30 text-forest hover:bg-forest hover:text-white rounded-sm text-[11px] transition-colors"
                        >
                          <MessageSquare size={12} />
                          <span>WA</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Actions Panel */}
              <div className="lg:col-span-4 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 rounded-sm space-y-3">
                <h3 className="font-serif text-xl font-normal text-noir-900 dark:text-offwhite mb-2">
                  Pintasan Cepat
                </h3>
                <button
                  onClick={() => setActiveTab("invoices")}
                  className="w-full py-2.5 px-4 bg-forest text-white text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest-light transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <FileText size={14} />
                  <span>Kelola & Buat Invoice</span>
                </button>

                <button
                  onClick={() => setActiveTab("schedule")}
                  className="w-full py-2.5 px-4 border border-forest/40 text-forest dark:text-forest-light text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest/10 transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <Calendar size={14} />
                  <span>Kalender Schedule</span>
                </button>

                <button
                  onClick={() => setActiveTab("jobs")}
                  className="w-full py-2.5 px-4 border border-black/15 dark:border-white/15 text-xs uppercase tracking-[0.15em] font-medium hover:border-forest transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <Kanban size={14} />
                  <span>List Job Aktif ({jobs.filter((j) => j.stage !== "done").length})</span>
                </button>

                <button
                  onClick={() => setActiveTab("cloudinary")}
                  className="w-full py-2.5 px-4 border border-black/15 dark:border-white/15 text-xs uppercase tracking-[0.15em] font-medium hover:border-forest transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <Cloud size={14} />
                  <span>Upload Media ({cloudinaryAssets.length})</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTab("pages");
                    setPageSubTab("home");
                  }}
                  className="w-full py-2.5 px-4 border border-black/15 dark:border-white/15 text-xs uppercase tracking-[0.15em] font-medium hover:border-forest transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <Sliders size={14} />
                  <span>Edit Hero & Halaman</span>
                </button>

                <button
                  onClick={openCreateModal}
                  className="w-full py-2.5 px-4 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.15em] font-medium hover:bg-forest hover:text-white transition-colors flex items-center justify-center gap-2 rounded-sm"
                >
                  <Plus size={14} />
                  <span>Tambah Portofolio</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 2. CLOUDINARY 18WEB TAB */}
        {activeTab === "cloudinary" && (
          <div className="space-y-8 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/10 dark:border-white/10">
              <div>
                <div className="flex items-center gap-2 text-forest mb-1 font-mono text-[10px] uppercase tracking-widest">
                  <Cloud size={14} />
                  <span>Cloudinary Media Storage • Cloud: dn4bhcsuh</span>
                </div>
                <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                  Folder: &ldquo;public/18web&rdquo; Assets ({cloudinaryAssets.length})
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={fetchCloudinaryAssets}
                  disabled={loadingCloudinary}
                  className="p-2.5 border border-black/15 dark:border-white/15 rounded text-xs font-mono flex items-center gap-1.5 hover:bg-black/5"
                  title="Refresh assets"
                >
                  <RefreshCw size={14} className={loadingCloudinary ? "animate-spin" : ""} />
                  <span>Sync</span>
                </button>

                <label className={`cursor-pointer inline-flex items-center gap-2 py-2.5 px-5 bg-forest text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest-light transition-colors ${uploadingTarget === "cloudinary" ? "opacity-75 pointer-events-none" : ""}`}>
                  {uploadingTarget === "cloudinary" ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                  <span>{uploadingTarget === "cloudinary" ? (uploadStatusText || "Uploading...") : "Upload Photo(s)"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleTargetFileUpload("cloudinary", e)}
                    className="hidden"
                    disabled={uploadingTarget !== null}
                  />
                </label>
              </div>
            </div>

            {loadingCloudinary ? (
              <div className="p-12 text-center font-mono text-xs text-noir-400">
                Syncing images from Cloudinary folder public/18web...
              </div>
            ) : cloudinaryAssets.length === 0 ? (
              <div className="p-12 border border-black/10 text-center space-y-4 bg-white dark:bg-noir-900">
                <Cloud size={32} className="mx-auto text-noir-400" />
                <p className="font-serif text-lg">No assets found in folder public/18web yet.</p>
                <p className="text-xs text-noir-500 font-sans max-w-md mx-auto">
                  Click the &ldquo;Upload New Photo&rdquo; button above to upload directly to folder public/18web in Cloudinary.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                {cloudinaryAssets.map((asset) => (
                  <div
                    key={asset.public_id}
                    className="group border border-black/10 dark:border-white/10 bg-white dark:bg-noir-900 p-3 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900 mb-2">
                        <Image
                          src={asset.secure_url}
                          alt={asset.public_id}
                          fill
                          sizes="(max-width: 768px) 50vw, 25vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                      <span className="text-[10px] font-mono text-noir-400 block truncate" title={asset.public_id}>
                        {asset.public_id.replace(/^(public\/)?18web\//, "")}
                      </span>
                      <span className="text-[9px] font-mono text-forest">
                        {asset.width} × {asset.height} px • {asset.format.toUpperCase()}
                      </span>
                    </div>

                    <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs">
                      <button
                        onClick={() => handleCopyUrl(asset.secure_url)}
                        className="text-[10px] font-mono uppercase tracking-wider flex items-center gap-1 text-noir-600 dark:text-noir-300 hover:text-noir-900"
                        title="Copy direct Cloudinary URL"
                      >
                        {copiedUrl === asset.secure_url ? (
                          <span className="text-forest flex items-center gap-1">
                            <Check size={11} /> Copied!
                          </span>
                        ) : (
                          <span className="flex items-center gap-1">
                            <Copy size={11} /> Copy URL
                          </span>
                        )}
                      </button>

                      <a
                        href={asset.secure_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-noir-400 hover:text-noir-900"
                        title="Open Full Image"
                      >
                        <Eye size={13} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 3. MANAGE ALL PAGES (HOMEPAGE, ABOUT, CONTACT) */}
        {activeTab === "pages" && settings && (
          <div className="space-y-8 max-w-5xl">
            <div className="pb-6 border-b border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
                  Content Management System
                </span>
                <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                  Manage All Website Pages
                </h1>
              </div>

              <button
                type="button"
                onClick={() => handleSaveSettings()}
                className="inline-flex items-center gap-2 px-6 py-2.5 bg-forest text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest-light transition-colors"
              >
                <Save size={14} />
                <span>Save All Changes</span>
              </button>
            </div>

            {/* Sub-Tabs for Pages */}
            <div className="flex items-center gap-2 border-b border-black/10 dark:border-white/10 pb-4">
              {[
                { id: "home", label: "Homepage (Landing)", icon: Home },
                { id: "about", label: "About Page", icon: Info },
                { id: "contact", label: "Contact & Studio Info", icon: Phone },
              ].map((p) => {
                const Icon = p.icon;
                const isSubActive = pageSubTab === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPageSubTab(p.id as typeof pageSubTab)}
                    className={`flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono transition-colors rounded ${isSubActive
                        ? "bg-noir-900 text-white dark:bg-white dark:text-noir-900 font-semibold"
                        : "text-noir-500 hover:bg-black/5 dark:hover:bg-white/5"
                      }`}
                  >
                    <Icon size={14} />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Page Editor: HOMEPAGE */}
            {pageSubTab === "home" && (
              <div className="space-y-8">
                {/* 1. HERO PHOTOGRAPHY SLIDER MANAGER */}
                <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
                    <div>
                      <div className="flex items-center gap-2 text-forest mb-1 font-mono text-[10px] uppercase tracking-widest">
                        <Sliders size={14} />
                        <span>Homepage Fullscreen Visuals</span>
                      </div>
                      <h3 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                        Hero Photography Slider ({settings.heroSlides?.length || 0} Slides)
                      </h3>
                      <p className="text-xs text-noir-500 font-sans mt-1">
                        Customize the rotating fine-art photographs displayed on the homepage hero. Reorder slides, update titles & locations, or pick assets directly from Cloudinary public/18web.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {/* Autoplay interval setting */}
                      <div className="flex items-center gap-2 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 rounded">
                        <span className="text-[10px] uppercase tracking-wider font-mono text-noir-400">Autoplay:</span>
                        <select
                          value={settings.heroAutoplayInterval || 6}
                          onChange={(e) => {
                            const val = Number(e.target.value);
                            const updated = { ...settings, heroAutoplayInterval: val };
                            setSettings(updated);
                            fetch("/api/settings", {
                              method: "PUT",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify(updated),
                            });
                          }}
                          className="bg-transparent text-xs font-mono text-noir-900 dark:text-offwhite focus:outline-none cursor-pointer"
                        >
                          <option value={4}>4 Seconds</option>
                          <option value={6}>6 Seconds</option>
                          <option value={8}>8 Seconds</option>
                          <option value={10}>10 Seconds</option>
                          <option value={12}>12 Seconds</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={openAddSlideModal}
                        className="py-2.5 px-4 bg-forest text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest-light transition-colors flex items-center gap-2"
                      >
                        <Plus size={14} />
                        <span>Add New Slide</span>
                      </button>
                    </div>
                  </div>

                  {/* Slides List */}
                  {(!settings.heroSlides || settings.heroSlides.length === 0) ? (
                    <div className="p-10 border border-dashed border-black/15 dark:border-white/15 text-center space-y-3">
                      <Images size={28} className="mx-auto text-noir-400" />
                      <p className="font-serif text-lg">No hero slides added yet.</p>
                      <p className="text-xs text-noir-500 font-sans max-w-md mx-auto">
                        Add full-screen editorial photos to showcase your finest works in the homepage hero rotation.
                      </p>
                      <button
                        type="button"
                        onClick={openAddSlideModal}
                        className="py-2 px-5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
                      >
                        Add First Slide
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {settings.heroSlides.map((slide, sIdx) => {
                        const isFirst = sIdx === 0;
                        const isLast = sIdx === (settings.heroSlides?.length || 1) - 1;

                        return (
                          <div
                            key={slide.id || sIdx}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border border-black/10 dark:border-white/10 bg-offwhite-alt dark:bg-noir-950/60 hover:border-black/25 dark:hover:border-white/25 transition-all"
                          >
                            <div className="flex items-center gap-4">
                              {/* Order & Slide Index */}
                              <div className="flex flex-col items-center justify-center w-8 text-center">
                                <span className="font-mono text-xs font-semibold text-noir-400">
                                  0{sIdx + 1}
                                </span>
                              </div>

                              {/* Thumbnail preview */}
                              <div className="relative w-24 h-16 sm:w-28 sm:h-20 flex-shrink-0 bg-neutral-900 overflow-hidden border border-black/10 dark:border-white/10">
                                <Image
                                  src={slide.url}
                                  alt={slide.title || "Hero slide"}
                                  fill
                                  sizes="120px"
                                  className="object-cover"
                                />
                              </div>

                              {/* Slide Metadata */}
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[9px] uppercase tracking-widest text-forest px-1.5 py-0.5 bg-forest/10 rounded">
                                    {slide.category || "Editorial"}
                                  </span>
                                  {slide.location && (
                                    <span className="font-mono text-[9px] text-noir-400">
                                      • {slide.location}
                                    </span>
                                  )}
                                </div>
                                <h4 className="font-serif text-base text-noir-900 dark:text-offwhite font-normal">
                                  {slide.title || "Untitled Photograph"}
                                </h4>
                                {slide.headline ? (
                                  <p className="text-[11px] font-sans text-noir-500 italic truncate max-w-md">
                                    Headline: &ldquo;{slide.headline}&rdquo;
                                  </p>
                                ) : (
                                  <p className="text-[10px] font-mono text-noir-400">
                                    Using default headline
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 self-end md:self-center">
                              {/* Reorder Buttons */}
                              <div className="flex items-center border border-black/10 dark:border-white/10 rounded overflow-hidden">
                                <button
                                  type="button"
                                  disabled={isFirst}
                                  onClick={() => handleMoveSlide(sIdx, "up")}
                                  title="Move Up"
                                  className="p-2 text-noir-500 hover:text-noir-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black/5 dark:hover:bg-white/5"
                                >
                                  <ChevronUp size={14} />
                                </button>
                                <button
                                  type="button"
                                  disabled={isLast}
                                  onClick={() => handleMoveSlide(sIdx, "down")}
                                  title="Move Down"
                                  className="p-2 text-noir-500 hover:text-noir-900 dark:hover:text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-black/5 dark:hover:bg-white/5 border-l border-black/10 dark:border-white/10"
                                >
                                  <ChevronDown size={14} />
                                </button>
                              </div>

                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => openEditSlideModal(sIdx)}
                                className="p-2 border border-black/10 dark:border-white/10 text-xs font-mono flex items-center gap-1.5 hover:bg-black/5 dark:hover:bg-white/5 rounded"
                                title="Edit Slide Details"
                              >
                                <Edit size={13} />
                                <span className="hidden sm:inline">Edit</span>
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteSlide(sIdx)}
                                className="p-2 border border-red-200 dark:border-red-900/40 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-mono flex items-center gap-1 rounded"
                                title="Delete Slide"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 2. MAIN HEADLINE & DEFAULT TEXT */}
                <form onSubmit={handleSaveSettings} className="space-y-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 sm:p-8">
                  <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite pb-3 border-b border-black/5 dark:border-white/5">
                    Main Headline & Default Hero Typography
                  </h3>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Hero Main Headline (Displayed in large editorial serif)
                    </label>
                    <input
                      type="text"
                      value={settings.heroHeadline}
                      onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Hero Subtitle & Intro Description
                    </label>
                    <textarea
                      rows={3}
                      value={settings.heroSubtitle}
                      onChange={(e) => setSettings({ ...settings, heroSubtitle: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                        CTA Button Text
                      </label>
                      <input
                        type="text"
                        value={settings.heroCtaText}
                        onChange={(e) => setSettings({ ...settings, heroCtaText: e.target.value })}
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                        Studio Location Badge Text
                      </label>
                      <input
                        type="text"
                        value={settings.location}
                        onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                        className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      type="submit"
                      className="py-3 px-8 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
                    >
                      Save Homepage Settings
                    </button>
                  </div>
                </form>

                {/* 3. EDITORIAL SCATTER CANVAS ("The Scattered Archive") */}
                <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 sm:p-8 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/10 dark:border-white/10">
                    <div>
                      <div className="flex items-center gap-2 text-forest mb-1 font-mono text-[10px] uppercase tracking-widest">
                        <Layers size={14} />
                        <span>Homepage Magazine Canvas</span>
                      </div>
                      <h3 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                        Editorial Scatter Canvas ({settings.scatterItems?.length || 0} Photos)
                      </h3>
                      <p className="text-xs text-noir-500 font-sans mt-1">
                        Atur galeri foto asimetris khas editorial majalah pada halaman utama (&ldquo;The Scattered Archive&rdquo;). Setiap foto menempati posisi kanvas unik dengan caption & preview resolusi tinggi.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={openAddScatterModal}
                      className="py-2.5 px-4 bg-forest text-white text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest-light transition-colors flex items-center gap-2 self-start sm:self-auto"
                    >
                      <Plus size={14} />
                      <span>Add Canvas Photo</span>
                    </button>
                  </div>

                  {/* Section Title & Subtitle Settings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-offwhite-alt dark:bg-noir-950/60 border border-black/10 dark:border-white/10">
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                        Section Headline
                      </label>
                      <input
                        type="text"
                        value={settings.scatterHeadline || ""}
                        placeholder="The Scattered Archive"
                        onChange={(e) => {
                          const val = e.target.value;
                          setSettings({ ...settings, scatterHeadline: val });
                        }}
                        onBlur={() => {
                          fetch("/api/settings", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ ...settings, scatterHeadline: settings.scatterHeadline }),
                          });
                        }}
                        className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                        Section Subtitle / Narrative
                      </label>
                      <input
                        type="text"
                        value={settings.scatterSubtitle || ""}
                        placeholder="Delapanbelas Project asymmetric tapestry..."
                        onChange={(e) => {
                          const val = e.target.value;
                          setSettings({ ...settings, scatterSubtitle: val });
                        }}
                        onBlur={() => {
                          fetch("/api/settings", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ ...settings, scatterSubtitle: settings.scatterSubtitle }),
                          });
                        }}
                        className="w-full bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  {/* Scatter Items List */}
                  {(!settings.scatterItems || settings.scatterItems.length === 0) ? (
                    <div className="p-10 border border-dashed border-black/15 dark:border-white/15 text-center space-y-3">
                      <Images size={28} className="mx-auto text-noir-400" />
                      <p className="font-serif text-lg">No canvas photos added yet.</p>
                      <p className="text-xs text-noir-500 font-sans max-w-md mx-auto">
                        Tambahkan foto untuk mengisi susunan kolase asimetris di beranda.
                      </p>
                      <button
                        type="button"
                        onClick={openAddScatterModal}
                        className="py-2 px-5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
                      >
                        Add First Photo
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {settings.scatterItems.map((item, sIdx) => {
                        const isFirst = sIdx === 0;
                        const isLast = sIdx === (settings.scatterItems?.length || 1) - 1;

                        return (
                          <div
                            key={item.id || sIdx}
                            className="flex items-center justify-between gap-3 p-3.5 border border-black/10 dark:border-white/10 bg-offwhite-alt dark:bg-noir-950/60 hover:border-black/25 dark:hover:border-white/25 transition-all"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              {/* Slot Number */}
                              <div className="flex flex-col items-center justify-center w-7 flex-shrink-0">
                                <span className="font-mono text-[10px] font-semibold text-noir-400">
                                  #{sIdx + 1}
                                </span>
                              </div>

                              {/* Thumbnail preview */}
                              <div className="relative w-16 h-20 sm:w-20 sm:h-24 flex-shrink-0 bg-neutral-900 overflow-hidden border border-black/10 dark:border-white/10">
                                <Image
                                  src={item.url}
                                  alt={item.title || "Canvas item"}
                                  fill
                                  sizes="100px"
                                  className="object-cover"
                                />
                              </div>

                              {/* Metadata */}
                              <div className="space-y-0.5 min-w-0">
                                <span className="inline-block font-mono text-[9px] uppercase tracking-widest text-forest px-1.5 py-0.5 bg-forest/10 rounded">
                                  {item.category || "Editorial"}
                                </span>
                                <h4 className="font-serif text-sm text-noir-900 dark:text-offwhite font-normal truncate">
                                  {item.title || "Untitled"}
                                </h4>
                                {item.caption && (
                                  <p className="text-[10px] font-sans text-noir-500 italic truncate max-w-[200px] sm:max-w-[280px]">
                                    {item.caption}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              {/* Reorder Buttons */}
                              <div className="flex flex-col border border-black/10 dark:border-white/10 rounded overflow-hidden">
                                <button
                                  type="button"
                                  disabled={isFirst}
                                  onClick={() => handleMoveScatter(sIdx, "up")}
                                  title="Move Up"
                                  className="p-1 text-noir-500 hover:text-noir-900 dark:hover:text-white disabled:opacity-20 disabled:cursor-not-allowed hover:bg-black/5 dark:hover:bg-white/5"
                                >
                                  <ChevronUp size={12} />
                                </button>
                                <button
                                  type="button"
                                  disabled={isLast}
                                  onClick={() => handleMoveScatter(sIdx, "down")}
                                  title="Move Down"
                                  className="p-1 text-noir-500 hover:text-noir-900 dark:hover:text-white disabled:opacity-20 disabled:cursor-not-allowed hover:bg-black/5 dark:hover:bg-white/5 border-t border-black/10 dark:border-white/10"
                                >
                                  <ChevronDown size={12} />
                                </button>
                              </div>

                              {/* Edit Button */}
                              <button
                                type="button"
                                onClick={() => openEditScatterModal(sIdx)}
                                className="p-2 border border-black/10 dark:border-white/10 text-xs font-mono flex items-center gap-1 hover:bg-black/5 dark:hover:bg-white/5 rounded"
                                title="Edit Photo Details"
                              >
                                <Edit size={13} />
                              </button>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteScatter(sIdx)}
                                className="p-2 border border-red-200 dark:border-red-900/40 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 text-xs font-mono flex items-center rounded"
                                title="Delete Photo"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Page Editor: ABOUT PAGE */}
            {pageSubTab === "about" && (
              <form onSubmit={handleSaveSettings} className="space-y-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 sm:p-8">
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite pb-3 border-b border-black/5 dark:border-white/5">
                  About Page Narrative & Philosophy
                </h3>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                    Studio Short Bio
                  </label>
                  <textarea
                    rows={3}
                    value={settings.bioShort}
                    onChange={(e) => setSettings({ ...settings, bioShort: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                    Magazine-Style Comprehensive Story
                  </label>
                  <textarea
                    rows={4}
                    value={settings.bioLong}
                    onChange={(e) => setSettings({ ...settings, bioLong: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Photography Philosophy Quote
                    </label>
                    <textarea
                      rows={3}
                      value={settings.philosophy}
                      onChange={(e) => setSettings({ ...settings, philosophy: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Creative Approach
                    </label>
                    <textarea
                      rows={3}
                      value={settings.approach}
                      onChange={(e) => setSettings({ ...settings, approach: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block">
                      Director Profile Image URL (From Cloudinary 18web)
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="cursor-pointer text-[10px] font-mono uppercase text-noir-500 hover:text-forest flex items-center gap-1">
                        <Upload size={12} />
                        <span>{uploadingTarget === "aboutImage" ? "Uploading..." : "Upload Photo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleTargetFileUpload("aboutImage", e)}
                          className="hidden"
                          disabled={uploadingTarget !== null}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setMediaPickerTarget("aboutImage");
                          setIsMediaPickerOpen(true);
                        }}
                        className="text-[10px] font-mono uppercase text-forest hover:underline flex items-center gap-1"
                      >
                        <Cloud size={12} />
                        <span>Pick from Cloudinary 18web</span>
                      </button>
                    </div>
                  </div>
                  <input
                    type="url"
                    value={settings.founderImage}
                    onChange={(e) => setSettings({ ...settings, founderImage: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="py-3 px-8 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
                  >
                    Save About Page
                  </button>
                </div>
              </form>
            )}

            {/* Page Editor: CONTACT */}
            {pageSubTab === "contact" && (
              <form onSubmit={handleSaveSettings} className="space-y-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 sm:p-8">
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite pb-3 border-b border-black/5 dark:border-white/5">
                  Contact Information & WhatsApp Concierge
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      WhatsApp Concierge Number (e.g. +6283806123055)
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber}
                      onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Studio Email
                    </label>
                    <input
                      type="email"
                      value={settings.contactEmail}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Instagram Handle
                    </label>
                    <input
                      type="text"
                      value={settings.instagramHandle}
                      onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                      Operating / Working Hours
                    </label>
                    <input
                      type="text"
                      value={settings.operatingHours}
                      onChange={(e) => setSettings({ ...settings, operatingHours: e.target.value })}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="py-3 px-8 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
                  >
                    Save Contact Information
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* 4. PORTFOLIO WORKS */}
        {activeTab === "portfolio" && (
          <div className="space-y-8 max-w-6xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/10 dark:border-white/10">
              <div>
                <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
                  Catalog Manager
                </span>
                <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                  Portfolio Projects ({projects.length})
                </h1>
              </div>

              <button
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 py-3 px-6 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
              >
                <Plus size={14} />
                <span>Create New Project</span>
              </button>
            </div>

            <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 overflow-x-auto shadow-sm">
              <table className="w-full text-left text-xs font-sans">
                <thead className="bg-offwhite-alt dark:bg-noir-950 border-b border-black/10 dark:border-white/10 font-mono uppercase tracking-widest text-[10px] text-noir-400">
                  <tr>
                    <th className="p-4">Cover</th>
                    <th className="p-4">Title & Client</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Date / Location</th>
                    <th className="p-4">Featured</th>
                    <th className="p-4">Frames</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/5 dark:divide-white/5">
                  {projects.map((proj) => (
                    <tr key={proj.id} className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors">
                      <td className="p-4">
                        <div className="relative w-16 h-12 overflow-hidden bg-neutral-200">
                          <Image src={proj.coverImage} alt={proj.title} fill className="object-cover" />
                        </div>
                      </td>
                      <td className="p-4 font-medium">
                        <div className="font-serif text-sm text-noir-900 dark:text-offwhite">
                          {proj.title}
                        </div>
                        {proj.client && <div className="text-[11px] text-noir-400 font-sans">{proj.client}</div>}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-1 rounded bg-black/5 dark:bg-white/5 font-mono text-[10px] uppercase">
                          {proj.category}
                        </span>
                      </td>
                      <td className="p-4 text-noir-500 font-mono text-[11px]">
                        {proj.date} <br />
                        <span className="text-noir-400">{proj.location}</span>
                      </td>
                      <td className="p-4">
                        {proj.featured ? (
                          <span className="flex items-center gap-1 text-amber-500 font-mono text-[10px] uppercase">
                            <Star size={12} fill="currentColor" /> Yes
                          </span>
                        ) : (
                          <span className="text-noir-400 font-mono text-[10px]">No</span>
                        )}
                      </td>
                      <td className="p-4 font-mono text-[11px] text-noir-500">
                        {1 + (proj.images ? proj.images.length : 0)}
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <Link
                          href={`/portfolio/${proj.slug}`}
                          target="_blank"
                          className="p-1.5 inline-block text-noir-400 hover:text-noir-900 dark:hover:text-white"
                          title="View Live Case Study"
                        >
                          <Eye size={15} />
                        </Link>
                        <button
                          onClick={() => openEditModal(proj)}
                          className="p-1.5 text-noir-500 hover:text-noir-900 dark:hover:text-white"
                          title="Edit Details"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => handleDeleteProject(proj.slug || proj.id)}
                          className="p-1.5 text-red-500 hover:text-red-700"
                          title="Delete Project"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 5. GALLERY PHOTOS */}
        {activeTab === "gallery" && (
          <div className="space-y-8 max-w-6xl">
            <div className="pb-6 border-b border-black/10 dark:border-white/10">
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
                Visual Assets & Reordering
              </span>
              <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                Gallery Frame Manager
              </h1>
            </div>

            <div className="p-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                  Select Project to Manage Frames:
                </label>
                <select
                  value={selectedGalleryProjectId}
                  onChange={(e) => setSelectedGalleryProjectId(e.target.value)}
                  className="bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2 text-xs font-serif font-medium text-noir-900 dark:text-offwhite focus:outline-none"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.category})
                    </option>
                  ))}
                </select>
              </div>

              {selectedGalleryProject && (
                <div className="text-xs font-mono text-noir-400">
                  Total project frames: {1 + (selectedGalleryProject.images?.length || 0)}
                </div>
              )}
            </div>

            {selectedGalleryProject && (
              <div className="p-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-forest block">
                    Add New Photo to &ldquo;{selectedGalleryProject.title}&rdquo;
                  </span>
                  <div className="flex items-center gap-4">
                    <label className="cursor-pointer text-[10px] font-mono uppercase text-noir-500 hover:text-forest flex items-center gap-1">
                      <Upload size={12} />
                      <span>{uploadingTarget === "galleryAdd" ? "Uploading..." : "Upload from Computer"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleTargetFileUpload("galleryAdd", e)}
                        className="hidden"
                        disabled={uploadingTarget !== null}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMediaPickerTarget("galleryAdd");
                        setIsMediaPickerOpen(true);
                      }}
                      className="text-[10px] font-mono uppercase text-forest hover:underline flex items-center gap-1"
                    >
                      <Cloud size={12} />
                      <span>Pick from Cloudinary 18web ({cloudinaryAssets.length})</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-7">
                    <input
                      type="url"
                      placeholder="Cloudinary Photo URL (https://res.cloudinary.com/...)"
                      value={newPhotoUrl}
                      onChange={(e) => setNewPhotoUrl(e.target.value)}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <input
                      type="text"
                      placeholder="Caption / Subject notes"
                      value={newPhotoCaption}
                      onChange={(e) => setNewPhotoCaption(e.target.value)}
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="button"
                      onClick={handleAddPhotoToProject}
                      className="w-full py-2 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-widest font-medium hover:bg-forest hover:text-white transition-colors"
                    >
                      Add Photo
                    </button>
                  </div>
                </div>
              </div>
            )}

            {selectedGalleryProject && (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                <div className="border-2 border-forest p-3 bg-white dark:bg-noir-900 relative flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900 mb-2">
                      <Image
                        src={selectedGalleryProject.coverImage}
                        alt="Cover"
                        fill
                        className="object-cover"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 bg-forest text-white text-[9px] font-mono uppercase tracking-widest">
                        Main Cover
                      </span>
                    </div>
                    <span className="text-xs font-serif italic text-noir-900 dark:text-white block">
                      Primary Project Cover
                    </span>
                  </div>
                </div>

                {(selectedGalleryProject.images || []).map((img, idx) => (
                  <div
                    key={img.id}
                    className="border border-black/10 dark:border-white/10 p-3 bg-white dark:bg-noir-900 flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900 mb-2">
                        <Image src={img.url} alt="Frame" fill className="object-cover" />
                      </div>
                      <span className="text-xs font-serif italic text-noir-600 dark:text-noir-300 block truncate">
                        {img.caption || `Frame #${idx + 1}`}
                      </span>
                    </div>

                    <div className="pt-3 mt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMovePhoto(selectedGalleryProject.id, idx, "up")}
                          disabled={idx === 0}
                          className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded disabled:opacity-30"
                          title="Move Earlier"
                        >
                          <MoveUp size={13} />
                        </button>
                        <button
                          onClick={() => handleMovePhoto(selectedGalleryProject.id, idx, "down")}
                          disabled={idx === (selectedGalleryProject.images.length - 1)}
                          className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded disabled:opacity-30"
                          title="Move Later"
                        >
                          <MoveDown size={13} />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSetCoverPhoto(selectedGalleryProject.id, img.url)}
                          className="text-[10px] font-mono text-forest hover:underline uppercase"
                          title="Set as Project Cover"
                        >
                          Make Cover
                        </button>
                        <button
                          onClick={() => handleRemovePhotoFromProject(selectedGalleryProject.id, img.id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete photo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 6. SERVICES & PACKAGES */}
        {activeTab === "services" && (
          <div className="space-y-8 max-w-5xl">
            <div className="pb-6 border-b border-black/10 dark:border-white/10">
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
                Packages & Deliverables
              </span>
              <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                Photography Services ({services.length})
              </h1>
            </div>

            <div className="space-y-6">
              {services.map((srv) => (
                <div
                  key={srv.id}
                  className="p-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 flex flex-col md:flex-row gap-6 items-start"
                >
                  <div className="relative w-full md:w-48 h-32 overflow-hidden bg-neutral-900 flex-shrink-0">
                    <Image src={srv.image} alt={srv.name} fill className="object-cover" />
                  </div>

                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                        {srv.name}
                      </h3>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm text-forest font-semibold">
                          {srv.price}
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditServiceModal(srv)}
                          className="px-2.5 py-1 border border-black/10 dark:border-white/10 text-[10px] font-mono uppercase flex items-center gap-1 hover:border-forest hover:text-forest rounded transition-colors"
                        >
                          <Edit size={11} />
                          <span>Edit</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-xs font-mono text-noir-400 uppercase tracking-wider">
                      {srv.tagline}
                    </p>
                    <p className="text-xs text-noir-600 dark:text-noir-300 font-sans leading-relaxed">
                      {srv.description}
                    </p>
                    <div className="pt-2 flex flex-wrap gap-2">
                      {srv.deliverables.map((deliv, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-black/5 dark:bg-white/5 text-[10px] font-mono text-noir-500"
                        >
                          • {deliv}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. CATEGORIES */}
        {activeTab === "categories" && (
          <div className="space-y-8 max-w-4xl">
            <div className="pb-6 border-b border-black/10 dark:border-white/10">
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
                Taxonomy & Disciplines
              </span>
              <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                Photography Categories ({categories.length})
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {categories.map((cat, idx) => {
                const count = projects.filter((p) => p.category.toLowerCase() === cat.name.toLowerCase()).length;
                return (
                  <div
                    key={cat.id}
                    className="p-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 flex items-start justify-between"
                  >
                    <div>
                      <span className="font-mono text-[10px] text-forest block mb-1">
                        0{idx + 1}
                      </span>
                      <h3 className="font-serif text-xl font-normal text-noir-900 dark:text-offwhite mb-1">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-noir-400 font-sans">
                        {cat.description || "Active catalog category"}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 bg-black/5 dark:bg-white/5 font-mono text-xs rounded text-noir-500">
                      {count} works
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 8. CRM & CLIENT PIPELINE */}
        {activeTab === "inquiries" && (
          <CrmPanel
            inquiries={inquiries}
            invoices={invoices}
            services={services}
            onRefresh={fetchData}
            onCreateInvoiceFromLead={(lead) => {
              setInvoiceDraftLead(lead);
              setActiveTab("invoices");
            }}
            showToast={showToast}
          />
        )}

        {/* 9. INVOICE & PAYMENTS */}
        {activeTab === "invoices" && (
          <InvoicesPanel
            invoices={invoices}
            jobs={jobs}
            nextInvoiceNumber={nextInvoiceNumber}
            inquiries={inquiries}
            services={services}
            settings={settings}
            draftFromLead={invoiceDraftLead}
            onClearDraftFromLead={() => setInvoiceDraftLead(null)}
            onRefresh={fetchData}
            showToast={showToast}
          />
        )}

        {/* 10. STUDIO SCHEDULE CALENDAR */}
        {activeTab === "schedule" && (
          <ScheduleCalendarPanel
            jobs={jobs}
            inquiries={inquiries}
            invoices={invoices}
            onRefresh={fetchData}
            showToast={showToast}
          />
        )}

        {/* 11. PROJECT MANAGEMENT JOB BOARD */}
        {activeTab === "jobs" && (
          <JobsBoardPanel
            jobs={jobs}
            inquiries={inquiries}
            invoices={invoices}
            onRefresh={fetchData}
            onOpenCalendar={() => setActiveTab("schedule")}
            showToast={showToast}
          />
        )}

        {/* 12. SOCIAL MEDIA STUDIO (CANVA-STYLE IG FEEDS) */}
        {activeTab === "social" && (
          <SocialMediaStudio
            posts={socialPosts}
            cloudinaryAssets={cloudinaryAssets}
            onRefresh={fetchData}
            onRefreshCloudinary={fetchCloudinaryAssets}
            showToast={showToast}
          />
        )}

        {/* 10. SETTINGS & LOGO */}
        {activeTab === "settings" && settings && (
          <form onSubmit={handleSaveSettings} className="space-y-8 max-w-3xl">
            <div className="pb-6 border-b border-black/10 dark:border-white/10">
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono text-noir-400 block mb-1">
                Studio Configuration
              </span>
              <h1 className="font-serif text-3xl font-light text-noir-900 dark:text-offwhite">
                Website Global Settings & Logo
              </h1>
            </div>

            <div className="space-y-6 bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 p-6 sm:p-8">
              {/* Logo Preview & Path */}
              <div className="p-4 border border-black/10 dark:border-white/10 bg-offwhite-alt dark:bg-noir-950 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Current Active Logo
                  </span>
                  <DelapanBelasLogo size="lg" />
                </div>
                <div className="text-xs font-mono text-noir-400">
                  Cloudinary: <span className="text-forest">dn4bhcsuh / 18web</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                    Studio Brand Name
                  </label>
                  <input
                    type="text"
                    value={settings.studioName}
                    onChange={(e) => setSettings({ ...settings, studioName: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                    Domain
                  </label>
                  <input
                    type="text"
                    value={settings.domain}
                    onChange={(e) => setSettings({ ...settings, domain: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                  Tagline
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div className="pt-4 border-t border-black/5 dark:border-white/5 space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.rightClickProtection}
                    onChange={(e) => setSettings({ ...settings, rightClickProtection: e.target.checked })}
                    className="w-4 h-4 accent-forest"
                  />
                  <div>
                    <span className="text-xs font-sans text-noir-900 dark:text-offwhite font-medium block">
                      Enable Image Right-Click Download Protection
                    </span>
                    <span className="text-[11px] text-noir-400 block font-light">
                      Protects client photographs from right-click downloads with a copyright toast.
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.enableCustomCursor}
                    onChange={(e) => setSettings({ ...settings, enableCustomCursor: e.target.checked })}
                    className="w-4 h-4 accent-forest"
                  />
                  <div>
                    <span className="text-xs font-sans text-noir-900 dark:text-offwhite font-medium block">
                      Enable Editorial Custom Cursor
                    </span>
                    <span className="text-[11px] text-noir-400 block font-light">
                      Smooth trailing ring cursor on desktop screens.
                    </span>
                  </div>
                </label>
              </div>

              {/* Default Theme Selector (Ignore OS device preference) */}
              <div className="pt-6 border-t border-black/5 dark:border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block">
                    Default Website Theme (Mode Default Web 18)
                  </label>
                  <span className="text-[10px] font-mono text-forest bg-forest/10 px-2 py-0.5 rounded">
                    Device OS Setting Ignored
                  </span>
                </div>
                <p className="text-[11px] text-noir-500 dark:text-noir-400">
                  Pengaturan tema bawaan untuk seluruh pengunjung web 18. Pengaturan dark/light mode pada OS/device pengunjung akan diabaikan, memprioritaskan tema yang Anda pilih di bawah ini:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSettings({ ...settings, defaultTheme: "light" });
                      document.documentElement.classList.remove("dark");
                      try { localStorage.setItem("delapanbelas-theme", "light"); } catch { }
                    }}
                    className={`p-4 border text-left transition-all flex items-start gap-3 rounded ${settings.defaultTheme === "light"
                        ? "border-forest bg-forest/5 dark:bg-forest/10 ring-1 ring-forest"
                        : "border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 bg-offwhite-alt dark:bg-noir-950"
                      }`}
                  >
                    <Sun className={`w-5 h-5 mt-0.5 shrink-0 ${settings.defaultTheme === "light" ? "text-amber-500" : "text-noir-400"}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-noir-900 dark:text-offwhite">Editorial Light</span>
                        {settings.defaultTheme === "light" && (
                          <span className="text-[9px] uppercase tracking-wider font-mono bg-forest text-white px-1.5 py-0.5 rounded">Aktif</span>
                        )}
                      </div>
                      <p className="text-[11px] text-noir-500 dark:text-noir-400 mt-1 leading-relaxed">
                        Off-white minimal gallery aesthetic. Cerah, editorial, dan clean sebagai tampilan default.
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setSettings({ ...settings, defaultTheme: "dark" });
                      document.documentElement.classList.add("dark");
                      try { localStorage.setItem("delapanbelas-theme", "dark"); } catch { }
                    }}
                    className={`p-4 border text-left transition-all flex items-start gap-3 rounded ${settings.defaultTheme === "dark"
                        ? "border-forest bg-forest/5 dark:bg-forest/10 ring-1 ring-forest"
                        : "border-black/10 dark:border-white/10 hover:border-black/30 dark:hover:border-white/30 bg-offwhite-alt dark:bg-noir-950"
                      }`}
                  >
                    <Moon className={`w-5 h-5 mt-0.5 shrink-0 ${settings.defaultTheme === "dark" ? "text-forest" : "text-noir-400"}`} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-noir-900 dark:text-offwhite">Cinematic Noir</span>
                        {settings.defaultTheme === "dark" && (
                          <span className="text-[9px] uppercase tracking-wider font-mono bg-forest text-white px-1.5 py-0.5 rounded">Aktif</span>
                        )}
                      </div>
                      <p className="text-[11px] text-noir-500 dark:text-noir-400 mt-1 leading-relaxed">
                        Deep obsidian & charcoal darkroom mood. Sangat dramatis dan sinematik untuk galeri fotografi.
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Rekening Bank & Ketentuan Invoice */}
              <div className="pt-6 border-t border-black/5 dark:border-white/5 space-y-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-forest block">
                    Pengaturan Pembayaran Invoice
                  </span>
                  <p className="text-[11px] text-noir-500 dark:text-noir-400 mt-0.5">
                    Alamat studio, kontak, dan rekening bank ini otomatis muncul pada header &amp; footer PDF Invoice serta pesan WhatsApp tagihan klien.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                      Alamat Studio (Untuk Invoice)
                    </label>
                    <input
                      type="text"
                      value={settings.location || ""}
                      onChange={(e) => setSettings({ ...settings, location: e.target.value })}
                      placeholder="Jl. Pd. Cikampek, E7 no 23"
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                      Telp / WhatsApp Studio
                    </label>
                    <input
                      type="text"
                      value={settings.whatsappNumber || ""}
                      onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                      placeholder="087889642204"
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-mono text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                      Email Studio
                    </label>
                    <input
                      type="email"
                      value={settings.contactEmail || ""}
                      onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                      placeholder="delapanbelas.pro@gmail.com"
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                      Nama Bank
                    </label>
                    <input
                      type="text"
                      value={settings.bankName || ""}
                      onChange={(e) => setSettings({ ...settings, bankName: e.target.value })}
                      placeholder="BCA / Mandiri / BRI"
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      value={settings.bankAccountNumber || ""}
                      onChange={(e) => setSettings({ ...settings, bankAccountNumber: e.target.value })}
                      placeholder="1234567890"
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-mono text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                      Atas Nama Rekening
                    </label>
                    <input
                      type="text"
                      value={settings.bankAccountHolder || ""}
                      onChange={(e) => setSettings({ ...settings, bankAccountHolder: e.target.value })}
                      placeholder="Delapan Belas Studio"
                      className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1.5">
                    Ketentuan Default Invoice
                  </label>
                  <textarea
                    rows={2}
                    value={settings.invoiceTerms || ""}
                    onChange={(e) => setSettings({ ...settings, invoiceTerms: e.target.value })}
                    placeholder="Down payment (DP) 30% untuk mengunci tanggal..."
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="py-3 px-8 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-[0.2em] font-medium hover:bg-forest hover:text-white transition-colors"
              >
                Save Global Settings
              </button>
            </div>
          </form>
        )}
      </main>

      {/* Project Create / Edit Modal */}
      {isEditingProject && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsEditingProject(false);
          }}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
              <h2 className="font-serif text-2xl text-noir-900 dark:text-offwhite">
                {selectedProject ? `Edit: ${selectedProject.title}` : "New Portfolio Project"}
              </h2>
              <button
                type="button"
                onClick={() => setIsEditingProject(false)}
                className="text-noir-400 hover:text-noir-900 dark:hover:text-white text-xs font-mono uppercase"
              >
                Close (Esc)
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-4 text-xs font-sans">
              <div>
                <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={projectForm.title || ""}
                  onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                  Subtitle / One-line statement
                </label>
                <input
                  type="text"
                  value={projectForm.subtitle || ""}
                  onChange={(e) => setProjectForm({ ...projectForm, subtitle: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                    Category *
                  </label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                    Date
                  </label>
                  <input
                    type="text"
                    value={projectForm.date || ""}
                    onChange={(e) => setProjectForm({ ...projectForm, date: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={projectForm.location || ""}
                    onChange={(e) => setProjectForm({ ...projectForm, location: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                    Client / Publication
                  </label>
                  <input
                    type="text"
                    value={projectForm.client || ""}
                    onChange={(e) => setProjectForm({ ...projectForm, client: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="text-[10px] uppercase font-mono text-noir-400 block">
                    Cover Image URL (Cloudinary 18web) *
                  </label>
                  <div className="flex items-center gap-3">
                    <label className="cursor-pointer text-[10px] font-mono uppercase text-noir-500 hover:text-forest flex items-center gap-1">
                      <Upload size={12} />
                      <span>{uploadingTarget === "projectCover" ? "Uploading..." : "Upload Photo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleTargetFileUpload("projectCover", e)}
                        className="hidden"
                        disabled={uploadingTarget !== null}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setMediaPickerTarget("projectCover");
                        setIsMediaPickerOpen(true);
                      }}
                      className="text-[10px] font-mono uppercase text-forest hover:underline flex items-center gap-1"
                    >
                      <Cloud size={12} />
                      <span>Pick from Cloudinary 18web</span>
                    </button>
                  </div>
                </div>
                {projectForm.coverImage && (
                  <div className="relative aspect-[16/9] max-h-40 w-full mb-2 bg-neutral-900 overflow-hidden border border-black/10 dark:border-white/10">
                    <Image
                      src={projectForm.coverImage}
                      alt="Cover preview"
                      fill
                      sizes="400px"
                      className="object-cover"
                    />
                  </div>
                )}
                <input
                  type="url"
                  required
                  value={projectForm.coverImage || ""}
                  onChange={(e) => setProjectForm({ ...projectForm, coverImage: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-mono text-noir-400 block mb-1">
                  Project Description
                </label>
                <textarea
                  rows={3}
                  value={projectForm.description || ""}
                  onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={projectForm.featured || false}
                    onChange={(e) => setProjectForm({ ...projectForm, featured: e.target.checked })}
                    className="w-4 h-4 accent-forest"
                  />
                  <span className="font-medium text-noir-900 dark:text-offwhite">
                    Feature on Homepage Curated Stories
                  </span>
                </label>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditingProject(false)}
                  className="px-4 py-2.5 border border-black/15 dark:border-white/15 text-xs uppercase tracking-widest font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProject}
                  className="px-6 py-2.5 bg-noir-900 text-offwhite dark:bg-offwhite dark:text-noir-900 text-xs uppercase tracking-widest font-mono hover:bg-forest hover:text-white transition-colors disabled:opacity-60"
                >
                  {savingProject ? "Saving..." : "Save Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hero Slide Add / Edit Modal */}
      {slideModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSlideModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2 text-forest">
                <Sliders size={18} />
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite">
                  {editingSlideIndex !== null ? `Edit Hero Slide #${editingSlideIndex + 1}` : "Add New Hero Slide"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSlideModalOpen(false)}
                className="text-noir-400 hover:text-noir-900 dark:hover:text-white text-xs font-mono uppercase"
              >
                Close (Esc)
              </button>
            </div>

            <form onSubmit={handleSaveSlideModal} className="space-y-5">
              {/* Image Preview & Selection */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                  Slide Photography Image *
                </label>

                {slideForm.url && (
                  <div className="relative aspect-[16/9] w-full mb-3 bg-neutral-900 border border-black/10 dark:border-white/10 overflow-hidden">
                    <Image
                      src={slideForm.url}
                      alt="Slide preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 mb-2">
                  <input
                    type="url"
                    required
                    placeholder="Image URL (https://res.cloudinary.com/...)"
                    value={slideForm.url}
                    onChange={(e) => setSlideForm({ ...slideForm, url: e.target.value })}
                    className="flex-1 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerTarget("heroSlide");
                      setIsMediaPickerOpen(true);
                    }}
                    className="py-2.5 px-4 bg-forest text-white text-xs font-mono uppercase tracking-wider hover:bg-forest-light flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Cloud size={13} />
                    <span>Pick from 18web</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-mono text-noir-500 hover:text-forest">
                    {uploadingTarget === "heroSlide" ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    <span>{uploadingTarget === "heroSlide" ? (uploadStatusText || "Uploading photo...") : "Upload photo from computer to Cloudinary"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleTargetFileUpload("heroSlide", e)}
                      className="hidden"
                      disabled={uploadingTarget !== null}
                    />
                  </label>
                </div>
              </div>

              {/* Title, Category & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Slide Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Quiet Devotion"
                    value={slideForm.title}
                    onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Monochrome Prewedding"
                    value={slideForm.category}
                    onChange={(e) => setSlideForm({ ...slideForm, category: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Karawang, West Java"
                    value={slideForm.location}
                    onChange={(e) => setSlideForm({ ...slideForm, location: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {/* Optional Custom Headline & Subtitle */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                  Custom Headline (Optional override for this slide)
                </label>
                <input
                  type="text"
                  placeholder="Leave empty to use main homepage headline"
                  value={slideForm.headline || ""}
                  onChange={(e) => setSlideForm({ ...slideForm, headline: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                  Custom Subtitle / Description (Optional override)
                </label>
                <textarea
                  rows={2}
                  placeholder="Leave empty to use main homepage description"
                  value={slideForm.subtitle || ""}
                  onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              {/* CTA link & text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Explore Portfolio"
                    value={slideForm.ctaText || ""}
                    onChange={(e) => setSlideForm({ ...slideForm, ctaText: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    CTA Link Destination
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. /portfolio or /contact"
                    value={slideForm.ctaLink || ""}
                    onChange={(e) => setSlideForm({ ...slideForm, ctaLink: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {/* Modal Footer */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-black/10 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setSlideModalOpen(false)}
                  className="px-4 py-2 border border-black/15 dark:border-white/15 text-xs uppercase tracking-widest font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-forest text-white text-xs uppercase tracking-widest font-mono hover:bg-forest-light transition-colors"
                >
                  Save Slide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Scatter Item Add / Edit Modal */}
      {scatterModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setScatterModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 max-w-2xl w-full p-6 sm:p-8 space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2 text-forest">
                <Layers size={18} />
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite">
                  {editingScatterIndex !== null ? `Edit Canvas Slot #${editingScatterIndex + 1}` : "Add Photo to Canvas"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setScatterModalOpen(false)}
                className="text-noir-400 hover:text-noir-900 dark:hover:text-white text-xs font-mono uppercase"
              >
                Close (Esc)
              </button>
            </div>

            <form onSubmit={handleSaveScatterModal} className="space-y-5">
              {/* Image Preview & Selection */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-2">
                  Canvas Photography Image *
                </label>

                {scatterForm.url && (
                  <div className="relative aspect-[3/4] max-w-[200px] mx-auto mb-3 bg-neutral-900 border border-black/10 dark:border-white/10 overflow-hidden">
                    <Image
                      src={scatterForm.url}
                      alt="Scatter preview"
                      fill
                      sizes="200px"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2 mb-2">
                  <input
                    type="url"
                    required
                    placeholder="Image URL (https://res.cloudinary.com/...)"
                    value={scatterForm.url}
                    onChange={(e) => setScatterForm({ ...scatterForm, url: e.target.value })}
                    className="flex-1 bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-4 py-2.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerTarget("scatterItem");
                      setIsMediaPickerOpen(true);
                    }}
                    className="py-2.5 px-4 bg-forest text-white text-xs font-mono uppercase tracking-wider hover:bg-forest-light flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Cloud size={13} />
                    <span>Pick from 18web</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 text-[11px] font-mono text-noir-500 hover:text-forest">
                    {uploadingTarget === "scatterItem" ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                    <span>{uploadingTarget === "scatterItem" ? (uploadStatusText || "Uploading photo...") : "Upload photo from computer to Cloudinary"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleTargetFileUpload("scatterItem", e)}
                      className="hidden"
                      disabled={uploadingTarget !== null}
                    />
                  </label>
                </div>
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Photo Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Emerald Vows"
                    value={scatterForm.title}
                    onChange={(e) => setScatterForm({ ...scatterForm, title: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Category Tag
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Wedding, Graduation, Portrait"
                    value={scatterForm.category}
                    onChange={(e) => setScatterForm({ ...scatterForm, category: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              {/* Caption */}
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                  Editorial Caption / Story Details
                </label>
                <textarea
                  rows={2}
                  placeholder="Short description shown in lightbox"
                  value={scatterForm.caption || ""}
                  onChange={(e) => setScatterForm({ ...scatterForm, caption: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              {/* Modal Actions */}
              <div className="pt-4 border-t border-black/10 dark:border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setScatterModalOpen(false)}
                  className="py-2.5 px-5 border border-black/10 dark:border-white/10 text-xs font-mono uppercase text-noir-600 dark:text-noir-300 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2.5 px-6 bg-forest text-white text-xs font-mono uppercase tracking-wider hover:bg-forest-light transition-colors"
                >
                  Save Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Service Edit Modal */}
      {serviceModalOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setServiceModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 max-w-xl w-full p-6 sm:p-8 space-y-5 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2 text-forest">
                <Briefcase size={18} />
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite">
                  Edit Service: {serviceForm.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setServiceModalOpen(false)}
                className="text-noir-400 hover:text-noir-900 dark:hover:text-white text-xs font-mono uppercase"
              >
                Close (Esc)
              </button>
            </div>

            <form onSubmit={handleSaveServiceModal} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Service Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.name || ""}
                    onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                    Starting Price *
                  </label>
                  <input
                    type="text"
                    required
                    value={serviceForm.price || ""}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                    className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={serviceForm.tagline || ""}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block">
                    Thumbnail Image URL
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerTarget("serviceImage");
                      setIsMediaPickerOpen(true);
                    }}
                    className="text-[10px] font-mono uppercase text-forest hover:underline flex items-center gap-1"
                  >
                    <Cloud size={12} />
                    <span>Pick from 18web</span>
                  </button>
                </div>
                <input
                  type="url"
                  value={serviceForm.image || ""}
                  onChange={(e) => setServiceForm({ ...serviceForm, image: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-mono text-noir-400 block mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={serviceForm.description || ""}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 px-3 py-2 text-xs text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>

              <div className="pt-4 border-t border-black/10 dark:border-white/10 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="py-2 px-4 border border-black/15 dark:border-white/15 text-xs font-mono uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 px-6 bg-forest text-white text-xs font-mono uppercase hover:bg-forest-light transition-colors"
                >
                  Save Service
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cloudinary Media Picker Modal (Always top layer z-[70] so it never stacks behind Slide/Scatter/Project modals) */}
      {isMediaPickerOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsMediaPickerOpen(false);
          }}
          className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div className="bg-white dark:bg-noir-900 border border-black/10 dark:border-white/10 max-w-4xl w-full p-5 sm:p-8 space-y-5 max-h-[88vh] overflow-y-auto shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-black/10 dark:border-white/10">
              <div className="flex items-center gap-2 text-forest">
                <Cloud size={18} />
                <h3 className="font-serif text-xl text-noir-900 dark:text-offwhite">
                  Pick from Cloudinary &ldquo;18web&rdquo; ({cloudinaryAssets.length})
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchCloudinaryAssets}
                  disabled={loadingCloudinary}
                  className="px-2.5 py-1.5 border border-black/10 dark:border-white/10 text-[10px] font-mono uppercase flex items-center gap-1 hover:bg-black/5 dark:hover:bg-white/5"
                >
                  <RefreshCw size={12} className={loadingCloudinary ? "animate-spin" : ""} />
                  <span>Sync</span>
                </button>

                <label className={`cursor-pointer px-3 py-1.5 bg-forest text-white text-[10px] font-mono uppercase flex items-center gap-1 hover:bg-forest-light ${uploadingTarget === "mediaPicker" ? "opacity-75 pointer-events-none" : ""}`}>
                  {uploadingTarget === "mediaPicker" ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                  <span>{uploadingTarget === "mediaPicker" ? (uploadStatusText || "Uploading...") : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleTargetFileUpload("mediaPicker", e)}
                    className="hidden"
                    disabled={uploadingTarget !== null}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setIsMediaPickerOpen(false)}
                  className="p-1.5 text-noir-400 hover:text-noir-900 dark:hover:text-white text-xs font-mono uppercase flex items-center gap-1"
                >
                  <X size={14} />
                  <span>Close (Esc)</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-noir-500 font-sans">
                Klik foto untuk memilih langsung, atau upload foto baru ke <strong className="text-forest">public/18web</strong>.
              </p>
              <div className="relative sm:w-64">
                <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-noir-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari nama file / ID..."
                  value={mediaPickerSearch}
                  onChange={(e) => setMediaPickerSearch(e.target.value)}
                  className="w-full bg-offwhite-alt dark:bg-noir-950 border border-black/10 dark:border-white/10 pl-8 pr-3 py-1.5 text-xs font-sans text-noir-900 dark:text-offwhite focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {cloudinaryAssets
                .filter((a) =>
                  !mediaPickerSearch.trim() ||
                  a.public_id.toLowerCase().includes(mediaPickerSearch.toLowerCase())
                )
                .map((asset) => (
                  <button
                    key={asset.public_id}
                    type="button"
                    onClick={() => handleSelectCloudinaryAsset(asset.secure_url)}
                    className="group text-left cursor-pointer border border-black/10 dark:border-white/10 p-2 hover:border-forest transition-all bg-offwhite-alt dark:bg-noir-950 flex flex-col justify-between"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-neutral-900 mb-2">
                      <Image
                        src={asset.secure_url}
                        alt={asset.public_id}
                        fill
                        sizes="200px"
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[9px] font-mono text-noir-500 truncate block w-full">
                      {asset.public_id.replace(/^(public\/)?18web\//, "")}
                    </span>
                    <span className="mt-1 text-[9px] font-mono text-forest uppercase block">
                      {asset.width}×{asset.height} • Pilih
                    </span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
