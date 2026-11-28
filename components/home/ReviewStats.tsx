"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { apiService } from "@/lib/api";

const GOOGLE_REVIEW_LINK = "https://g.page/r/Ce3utedWjc51EaE/review";

function parseVal(v: any, fallback: number) {
  if (v === undefined || v === null || v === "") return fallback;
  const n = Number(v);
  return isNaN(n) ? fallback : n;
}

export default function ReviewStats() {
  const [stats, setStats] = useState({
    averageRating: "4.8",
    projectCompletion: 120,
    clientSatisfaction: 98
  });

  useEffect(() => {
    const fetchReviewStats = async () => {
      try {
        const data = await apiService.getSettings();
        if (data) {
          setStats({
            averageRating: data.averageRating || "4.8",
            projectCompletion: parseVal(data.projectCompletion, 120),
            clientSatisfaction: parseVal(data.clientSatisfaction, 98)
          });
        }
      } catch (err) {
        console.error("Failed to load settings review stats:", err);
      }
    };
    fetchReviewStats();
  }, []);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 mb-12 pt-16 font-sans">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-white rounded-3xl shadow-md p-8 border border-[#DCE8CC] grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center md:text-left"
      >
        <div className="flex flex-col items-center md:items-start">
          <h3 className="text-5xl font-serif font-bold text-[#7CB342] mb-2">
            {stats.averageRating}
          </h3>
          <div className="flex text-amber-400 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 fill-current" />
            ))}
          </div>
          <p className="text-xs font-medium text-[#58595B] font-sans">Average Customer Rating</p>
        </div>

        <div className="flex flex-col items-center md:items-start border-y md:border-y-0 md:border-x border-[#DCE8CC]/60 py-6 md:py-0 md:px-8">
          <h3 className="text-5xl font-serif font-bold text-[#2B2C2E] mb-2">{stats.projectCompletion}+</h3>
          <p className="text-xs font-medium text-[#58595B] font-sans">Completed Residential &amp; Commercial Projects</p>
        </div>

        <div className="flex flex-col items-center md:items-start md:pl-8">
          <h3 className="text-5xl font-serif font-bold text-[#2B2C2E] mb-2">{stats.clientSatisfaction}%</h3>
          <p className="text-xs font-medium text-[#58595B] font-sans">Client Satisfaction &amp; Referral Rate</p>
        </div>
      </motion.div>

      {/* Google Review CTA */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.35 }}
        className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3 text-center"
      >
        <p className="text-sm text-[#58595B] font-sans">
          Happy with our work? Share your experience on Google —
        </p>
        <a
          href={GOOGLE_REVIEW_LINK}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-6 py-2.5 border border-[#7CB342] text-[#7CB342] hover:bg-[#7CB342] hover:text-white font-semibold rounded-full text-xs tracking-wider transition-all duration-300 shadow-sm hover:shadow-md shrink-0"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Write a Google Review
        </a>
      </motion.div>
    </section>
  );
}
