"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote, X, Leaf, MessageSquareHeart, ExternalLink } from "lucide-react";
import { apiService } from "@/lib/api";
import { useSpamGuard } from "@/lib/spamGuard";
import SpamHoneypot from "@/components/ui/SpamHoneypot";

interface ReviewItem {
  _id?: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  category: string;
}

export default function TestimonialsSlider() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { honeypot, setHoneypot, markInteracted, resetGuard, getSpamMeta } = useSpamGuard();
  const [categories] = useState<string[]>([
    "Interior Design",
    "Landscaping",
    "Modular Kitchen",
    "Garden Design",
    "Commercial Interior",
  ]);
  const [form, setForm] = useState({
    name: "",
    role: "",
    rating: 5,
    category: "Interior Design",
    text: "",
  });

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const data = await apiService.getTestimonials();
        if (data && Array.isArray(data)) {
          const normalized: ReviewItem[] = data
            .map((item: any) => ({
              _id: item._id,
              name: item.name || "Verified Client",
              role: item.role || item.designation || "Client",
              rating: Number(item.rating) || 5,
              text: item.text || item.comment || "",
              category: item.category || item.projectType || "Interior Design",
            }))
            .filter((item) => Boolean(item.text && item.text.trim().length > 0));

          setReviews(normalized);
        }
      } catch (err) {
        console.error("Failed to load reviews:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const total = reviews.length;
  const prev = () => {
    if (total <= 1) return;
    setCurrent((c) => (c - 1 + total) % total);
  };
  const next = () => {
    if (total <= 1) return;
    setCurrent((c) => (c + 1) % total);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        role: form.role.trim(),
        designation: form.role.trim(),
        rating: Number(form.rating) || 5,
        category: form.category,
        projectType: form.category === "Landscaping" || form.category === "Garden Design" ? "Landscaping" : "Interior",
        text: form.text.trim(),
        comment: form.text.trim(),
        ...getSpamMeta(),
      };
      const created = await apiService.submitTestimonial(payload);
      resetGuard();
      if ((created as any)?.filtered) {
        setSubmitted(true);
        return;
      }
      
      const newReview: ReviewItem = {
        _id: created._id || `temp-${Date.now()}`,
        name: payload.name,
        role: payload.role,
        rating: payload.rating,
        category: payload.category,
        text: payload.text,
      };

      setReviews((prevList) => [newReview, ...prevList]);
      setCurrent(0);
      setSubmitted(true);
      setTimeout(() => {
        setFormOpen(false);
        setSubmitted(false);
        setForm({
          name: "",
          role: "",
          rating: 5,
          category: "Interior Design",
          text: "",
        });
      }, 8000);
    } catch (error) {
      console.error("Failed to submit review:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const activeReview = reviews[current];

  return (
    <section className="py-14 sm:py-16 bg-[#F5F5F3] overflow-hidden font-sans border-t border-[#DCE8CC]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-2xl mx-auto mb-8 sm:mb-10"
        >
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-[#7CB342] mb-2">
            Client Stories
          </span>
          <h2 className="text-4xl lg:text-5xl font-megalky font-normal text-[#2B2C2E] mb-3">
            What Our Clients Say
          </h2>
          <div className="flex items-center justify-center gap-4 my-4">
            <div className="w-16 sm:w-24 h-px bg-gradient-to-r from-transparent via-[#7CB342]/60 to-[#7CB342]" />
            <div className="w-6 h-6 rounded-full bg-[#7CB342]/20 border border-[#7CB342]/40 flex items-center justify-center text-[#7CB342]">
              <Leaf className="w-3 h-3" />
            </div>
            <div className="w-16 sm:w-24 h-px bg-gradient-to-l from-transparent via-[#7CB342]/60 to-[#7CB342]" />
          </div>
          <p className="text-[#58595B] text-base leading-relaxed font-sans">
            Hear firsthand experiences from the families and businesses we&apos;ve transformed across Kerala.
          </p>
        </motion.div>

        {/* Dynamic Reviews Container */}
        <div className="relative">
          {loading ? (
            <div className="flex justify-center items-center min-h-[300px]">
              <div className="w-8 h-8 border-2 border-[#7CB342] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : total === 0 ? (
            /* Empty State: Zero default reviews */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-12 text-center border border-[#DCE8CC] shadow-lg"
            >
              <div className="w-16 h-16 rounded-full bg-[#DCE8CC]/50 text-[#7CB342] flex items-center justify-center mx-auto mb-4">
                <MessageSquareHeart className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-megalky font-bold text-[#2B2C2E] mb-2">
                Be the First to Share Your Experience
              </h3>
              <p className="text-sm text-[#58595B] font-sans leading-relaxed mb-6">
                We take immense pride in every space we build. Have you worked with Rexon Interiors &amp; Landscaping? We&apos;d love to feature your thoughts here.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => setFormOpen(true)}
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#2B2C2E] hover:bg-[#1A1A1B] text-white font-medium rounded-full text-xs tracking-wider transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
                >
                  Add Your Experience
                </button>
                <a
                  href="https://g.page/r/Ce3utedWjc51EAE/review"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-3.5 border border-[#7CB342] text-[#7CB342] hover:bg-[#7CB342] hover:text-white font-medium rounded-full text-xs tracking-wider transition-all duration-300 shadow-sm hover:shadow-md cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Review on Google
                </a>
              </div>
            </motion.div>
          ) : (
            <>
              {/* Main Card */}
              <div className="flex justify-center items-center min-h-[340px] relative">
                <AnimatePresence mode="wait">
                  {activeReview && (
                    <motion.div
                      key={activeReview._id || current}
                      initial={{ opacity: 0, x: 60, scale: 0.95 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -60, scale: 0.95 }}
                      transition={{ duration: 0.45, ease: "easeInOut" }}
                      className="w-full max-w-2xl bg-white rounded-3xl p-8 lg:p-12 relative border border-[#DCE8CC] shadow-xl"
                    >
                      {/* Oversized Quote icon graphic */}
                      <Quote className="absolute top-6 right-8 w-20 h-20 text-[#DCE8CC] stroke-[1.5]" />

                      {/* Stars */}
                      <div className="flex gap-1 mb-5 relative z-10">
                        {Array.from({ length: Math.min(5, Math.max(1, activeReview.rating)) }).map((_, i) => (
                          <Star key={i} className="w-5 h-5 text-[#F59E0B] fill-[#F59E0B]" />
                        ))}
                      </div>

                      <p className="text-[#2B2C2E] text-lg leading-[1.7] italic mb-8 relative z-10 font-sans">
                        &ldquo;{activeReview.text}&rdquo;
                      </p>

                      <div className="relative z-10">
                        <div className="font-megalky font-bold text-[#2B2C2E] text-lg">{activeReview.name}</div>
                        <div className="text-xs text-[#58595B] font-sans mt-0.5">{activeReview.role}</div>
                        <span className="inline-block mt-1 text-[10px] font-semibold uppercase tracking-widest text-[#7CB342] font-sans">
                          {activeReview.category}
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Navigation Controls (Visible only if more than 1 review) */}
              {total > 1 && (
                <div className="flex items-center justify-center gap-6 mt-10">
                  <button
                    onClick={prev}
                    className="w-11 h-11 rounded-full border border-[#7CB342] text-[#7CB342] hover:bg-[#7CB342] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer shadow-sm"
                    aria-label="Previous testimonial"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  {/* Dots */}
                  <div className="flex gap-2">
                    {reviews.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrent(i)}
                        className={`rounded-full transition-all duration-300 cursor-pointer ${
                          i === current ? "w-6 h-2.5 bg-[#7CB342]" : "w-2.5 h-2.5 bg-[#7CB342]/30 hover:bg-[#7CB342]/60"
                        }`}
                        aria-label={`Go to testimonial ${i + 1}`}
                      />
                    ))}
                  </div>

                  <button
                    onClick={next}
                    className="w-11 h-11 rounded-full border border-[#7CB342] text-[#7CB342] hover:bg-[#7CB342] hover:text-white flex items-center justify-center transition-all duration-300 cursor-pointer shadow-sm"
                    aria-label="Next testimonial"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              )}

              {/* Mini cards row for quick jumping (up to 4 items) */}
              {total > 1 && (
                <div className="hidden lg:flex justify-center gap-4 mt-10 flex-wrap">
                  {reviews.slice(0, 5).map((rev, idx) => (
                    <motion.div
                      key={rev._id || idx}
                      onClick={() => setCurrent(idx)}
                      whileHover={{ scale: 1.04 }}
                      className={`px-5 py-3 bg-white rounded-2xl border cursor-pointer transition-all duration-300 text-center shadow-sm max-w-[200px] ${
                        idx === current
                          ? "border-[#7CB342] ring-1 ring-[#7CB342] opacity-100"
                          : "border-[#DCE8CC] opacity-60 hover:opacity-100"
                      }`}
                    >
                      <div className="text-xs font-megalky font-bold text-[#2B2C2E] leading-tight truncate">
                        {rev.name}
                      </div>
                      <div className="text-[10px] text-[#58595B] font-sans mt-0.5 truncate">
                        {rev.category}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Add Testimonial CTA Button */}
              <div className="text-center mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  onClick={() => setFormOpen(true)}
                  className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#2B2C2E] hover:bg-[#1A1A1B] text-white font-medium rounded-full text-xs tracking-wider transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
                >
                  Add Your Experience
                </button>
                <a
                  href="https://g.page/r/Ce3utedWjc51EAE/review"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-8 py-3.5 border border-[#7CB342] text-[#7CB342] hover:bg-[#7CB342] hover:text-white font-medium rounded-full text-xs tracking-wider transition-all duration-300 shadow-sm hover:shadow-md"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                  </svg>
                  Review on Google
                </a>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add Testimonial Pop-up Modal */}
      <AnimatePresence>
        {formOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 pt-24 sm:pt-28 pb-8 bg-black/70 backdrop-blur-md overflow-y-auto"
          >
            <div className="fixed inset-0 cursor-pointer" onClick={() => setFormOpen(false)} />
            
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: "spring", damping: 25 }}
              className="relative bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 z-10 border border-gray-100 max-h-[78vh] overflow-y-auto my-auto"
            >
              <button 
                onClick={() => setFormOpen(false)} 
                className="absolute top-4 right-4 text-[#4A4A4A] hover:text-[#3A3A3A] transition-colors p-2 hover:bg-gray-100 rounded-full cursor-pointer z-20"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>

              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-[#DCE8CC] flex items-center justify-center mx-auto mb-4">
                    <Star className="w-9 h-9 text-[#7CB342] fill-[#7CB342]" />
                  </div>
                  <h3 className="text-2xl font-megalky font-bold text-[#2B2C2E] mb-2">Thank You!</h3>
                  <p className="text-[#58595B] text-sm leading-relaxed mb-6">
                    Your experience has been shared successfully. Would you also like to leave us a review on Google? It means the world to us!
                  </p>
                  <a
                    href="https://g.page/r/Ce3utedWjc51EAE/review"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full py-3 border-2 border-[#7CB342] text-[#7CB342] hover:bg-[#7CB342] hover:text-white font-semibold rounded-full text-sm tracking-wide transition-all duration-300"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    Also Review on Google
                  </a>
                </div>
              ) : (
                <>
                  <div className="mb-6 pr-6">
                    <h3 className="text-2xl font-megalky font-bold text-[#2B2C2E]">Add Your Experience</h3>
                    <p className="text-xs text-[#58595B] mt-1">We value your honest feedback and design experience.</p>
                  </div>

                  <form
                    onSubmit={handleSubmitReview}
                    onFocus={markInteracted}
                    onChange={markInteracted}
                    className="space-y-4 relative"
                  >
                    <SpamHoneypot value={honeypot} onChange={setHoneypot} />
                    <div>
                      <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-1.5 font-sans">
                        Your Name *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Rahul Varma"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full border border-[#DCE8CC] rounded-full px-5 py-3 text-sm focus:outline-none focus:border-[#7CB342] transition-colors text-[#2B2C2E] font-sans"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-1.5 font-sans">
                        Location / Role *
                      </label>
                      <input
                        required
                        type="text"
                        placeholder="e.g. Homeowner, Kochi"
                        value={form.role}
                        onChange={(e) => setForm({ ...form, role: e.target.value })}
                        className="w-full border border-[#DCE8CC] rounded-full px-5 py-3 text-sm focus:outline-none focus:border-[#7CB342] transition-colors placeholder:text-[#58595B]/50 text-[#2B2C2E] font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-1.5 font-sans">
                          Project Category
                        </label>
                        <select
                          value={form.category}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                          className="w-full border border-[#DCE8CC] rounded-full px-4 py-3 text-sm focus:outline-none focus:border-[#7CB342] transition-colors text-[#2B2C2E] font-sans"
                        >
                          {categories.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-1.5 font-sans">
                          Rating *
                        </label>
                        <div className="flex gap-1.5 h-11 items-center">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => setForm({ ...form, rating: star })}
                              className="focus:outline-none cursor-pointer"
                            >
                              <Star
                                className={`w-6 h-6 transition-all duration-150 ${
                                  star <= form.rating
                                    ? "text-[#F59E0B] fill-[#F59E0B] scale-110"
                                    : "text-gray-300 hover:text-[#F59E0B]"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-1.5 font-sans">
                        Share Your Experience *
                      </label>
                      <textarea
                        required
                        rows={4}
                        placeholder="Write about the design quality, work finish, timeline..."
                        value={form.text}
                        onChange={(e) => setForm({ ...form, text: e.target.value })}
                        className="w-full border border-[#DCE8CC] rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-[#7CB342] transition-colors text-[#2B2C2E] font-sans"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full bg-[#2B2C2E] hover:bg-[#1A1A1B] text-white font-medium py-3.5 rounded-full transition-colors duration-300 text-sm tracking-wider shadow-md focus:outline-none disabled:opacity-50 cursor-pointer"
                    >
                      {submitting ? "Submitting..." : "Submit Experience"}
                    </button>
                  </form>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
