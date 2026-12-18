"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Sofa, ChefHat, TreePine, Paintbrush, Layers, Flower2,
  Lightbulb, Hammer, BrickWall, Droplets, ArrowRight, Leaf
} from "lucide-react";
import { apiService } from "@/lib/api";

const iconMap: Record<string, any> = {
  Sofa,
  ChefHat,
  TreePine,
  Paintbrush,
  Layers,
  Flower2,
  Lightbulb,
  Hammer,
  BrickWall,
  Droplets
};

const defaultServices = [
  {
    icon: "Sofa",
    title: "Interior Design",
    desc: "Elegant and functional living spaces — from concept mood boards and 3D renders to material selection and final installation.",
    color: "#7CB342",
    slug: "interior-design",
    tag: "Interiors",
    img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
    showOnHome: true,
  },
  {
    icon: "TreePine",
    title: "Landscaping & Gardens",
    desc: "Transforming land into living art — outdoor architecture, stone pathways, water features, and lush green retreats.",
    color: "#7CB342",
    slug: "landscaping",
    tag: "Outdoors",
    img: "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&w=800&q=80",
    showOnHome: true,
  },
];

const FALLBACK_IMGS: Record<string, string> = {
  interiors: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
  outdoors:  "https://images.unsplash.com/photo-1590073844006-33379778ae09?auto=format&fit=crop&w=800&q=80",
  kitchen:   "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=800&q=80",
  default:   "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80",
};

function getImgFallback(tag?: string) {
  const t = (tag || "").toLowerCase();
  if (t === "outdoors") return FALLBACK_IMGS.outdoors;
  if (t === "kitchen")  return FALLBACK_IMGS.kitchen;
  return FALLBACK_IMGS.interiors;
}

function normalizeServiceCard(s: any) {
  const rawImg = (s.img || s.image || "").trim();
  const safeImg = rawImg && !rawImg.startsWith("blob:") ? rawImg : getImgFallback(s.tag);
  return {
    ...s,
    title: s.title || s.name || "Service",
    desc: s.desc || s.description || "",
    icon: s.icon || "Sofa",
    slug: s.slug || (s.title || s.name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    color: s.color || "#7CB342",
    tag: s.tag || "Interiors",
    img: safeImg,
    showOnHome: s.showOnHome !== false,
  };
}

export default function ServicesGrid() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadServicesData = async () => {
      try {
        const fetched = await apiService.getServices();
        if (!active) return;

        if (fetched && Array.isArray(fetched) && fetched.length > 0) {
          const normalized = fetched.map(normalizeServiceCard);
          const homeEnabled = normalized.filter((s: any) => s.showOnHome !== false);
          setServices(homeEnabled.length > 0 ? homeEnabled : normalized);
        } else {
          setServices(defaultServices.map(normalizeServiceCard));
        }
      } catch (err) {
        console.error("Failed to load services for grid:", err);
        if (active) {
          setServices(defaultServices.map(normalizeServiceCard));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    loadServicesData();
    return () => {
      active = false;
    };
  }, []);

  // Determine optimal responsive grid class based on service count
  const getGridColsClass = () => {
    const count = services.length;
    if (count === 1) return "grid-cols-1 max-w-md mx-auto";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2 max-w-4xl mx-auto";
    if (count === 3) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto";
    if (count === 4) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto";
    if (count === 5 || count === 6) return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto";
    return "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 max-w-7xl mx-auto";
  };

  return (
    <section className="py-10 sm:py-14 bg-[#F5F5F3] font-sans relative overflow-hidden" id="services">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-7 sm:mb-9"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#7CB342] mb-2">
            Our Services
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-megalky font-normal text-[#2B2C2E] mb-3">
            Our Premium Services
          </h2>
          <div className="flex items-center justify-center gap-4 my-3">
            <div className="w-16 sm:w-24 h-px bg-gradient-to-r from-transparent via-[#7CB342]/60 to-[#7CB342]" />
            <div className="w-6 h-6 rounded-full bg-[#7CB342]/20 border border-[#7CB342]/40 flex items-center justify-center text-[#7CB342]">
              <Leaf className="w-3 h-3" />
            </div>
            <div className="w-16 sm:w-24 h-px bg-gradient-to-l from-transparent via-[#7CB342]/60 to-[#7CB342]" />
          </div>
          <p className="text-[#58595B] text-sm sm:text-base leading-relaxed font-sans">
            A complete spectrum of interior and exterior solutions — all under one roof,
            delivered with craftsmanship that exceeds expectations.
          </p>
        </motion.div>

        {/* Dynamic Responsive Feature Grid */}
        {loading && services.length === 0 ? (
          <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-6xl mx-auto">
            {[0, 1, 2].map((skeletonIdx) => (
              <div
                key={skeletonIdx}
                className="bg-white rounded-[22px] border border-[#DCE8CC] overflow-hidden shadow-sm animate-pulse"
              >
                <div className="aspect-[16/9] w-full bg-[#DCE8CC]/40" />
                <div className="p-5 space-y-3">
                  <div className="h-5 w-2/3 bg-[#DCE8CC]/50 rounded-full" />
                  <div className="h-3.5 w-full bg-gray-200/70 rounded-full" />
                  <div className="h-3.5 w-4/5 bg-gray-200/70 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid gap-5 sm:gap-6 items-stretch ${getGridColsClass()}`}>
            {services.map((service, index) => {
              const Icon = iconMap[service.icon] || Sofa;
              const formattedIndex = (index + 1).toString().padStart(2, "0");

              return (
                <motion.div
                  key={service.slug || service.id || service._id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6 }}
                  transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.35), ease: "easeOut" }}
                  className="group bg-white rounded-[22px] border border-[#DCE8CC] hover:border-[#7CB342]/60 cursor-pointer flex flex-col overflow-hidden shadow-[0_4px_16px_rgba(0,0,0,0.03),0_12px_28px_rgba(0,0,0,0.04)] hover:shadow-[0_16px_36px_rgba(124,179,66,0.14),0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-300 relative h-full"
                >
                    {/* Top Image Block */}
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-gray-100 border-b border-[#DCE8CC]/50 shrink-0">
                      <img
                        src={service.img}
                        alt={service.title}
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        onError={(e) => {
                          const target = e.currentTarget;
                          const fallback = getImgFallback(service.tag);
                          if (target.dataset.fallbackApplied) {
                            target.style.display = "none";
                            return;
                          }
                          target.dataset.fallbackApplied = "true";
                          target.src = fallback;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#2B2C2E]/60 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity duration-300" />
                      
                      {/* Category Pill Tag */}
                      <div className="absolute top-3 left-3 z-10">
                        <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#7CB342] bg-white/90 backdrop-blur-md border border-[#7CB342]/20 px-2.5 py-0.5 rounded-full shadow-sm font-sans">
                          {service.tag}
                        </span>
                      </div>

                      {/* Faint Editorial Number Badge */}
                      <span className="absolute top-2.5 right-3.5 z-10 font-megalky font-bold text-2xl text-white/75 drop-shadow-md select-none">
                        {formattedIndex}
                      </span>
                    </div>

                    {/* Card Content Body */}
                    <div className="p-5 flex flex-col flex-grow relative bg-white">
                      
                      {/* Floating Gradient Icon Badge */}
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-3 bg-gradient-to-br from-[#DCE8CC]/80 via-white to-[#DCE8CC]/50 border border-[#7CB342]/30 text-[#7CB342] shadow-sm group-hover:scale-110 group-hover:rotate-3 group-hover:shadow-[0_0_20px_rgba(124,179,66,0.3)] transition-all duration-300 -mt-10 relative z-20">
                        <Icon className="w-5 h-5" />
                      </div>

                      {/* Title & Description */}
                      <h3 className="text-xl font-megalky font-normal text-[#2B2C2E] mb-2 leading-snug group-hover:text-[#7CB342] transition-colors duration-300 line-clamp-1">
                        {service.title}
                      </h3>
                      
                      <p className="text-xs sm:text-sm text-[#58595B] leading-relaxed flex-grow font-sans mb-4 line-clamp-2">
                        {service.desc}
                      </p>

                      {/* Interactive CTA Link */}
                      <div className="pt-3 border-t border-[#DCE8CC]/40 flex items-center justify-between text-xs font-semibold text-[#7CB342] uppercase tracking-wider font-sans mt-auto">
                        <span className="group-hover:translate-x-1 transition-transform duration-300 flex items-center gap-1.5">
                          Explore Details <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                        </span>
                      </div>
                    </div>

                    <Link
                      href={`/services?id=${encodeURIComponent(service.slug || service.id || service.title)}`}
                      className="absolute inset-0 z-30 focus:outline-none"
                      aria-label={`View ${service.title} details`}
                    />
              </motion.div>
              );
            })}
          </div>
        )}

        {/* View All Services Button */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.5 }}
          className="text-center mt-10"
        >
          <Link
            href="/services"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#2B2C2E] hover:bg-[#1A1A1B] text-white font-medium rounded-full text-sm tracking-wider transition-all duration-300 shadow-md hover:shadow-lg"
          >
            View All Services
            <ArrowRight className="w-4 h-4 text-[#7CB342]" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
