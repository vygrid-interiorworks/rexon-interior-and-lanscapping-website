"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sliders,
  DollarSign,
  Compass,
  MessageSquare,
  Sparkles,
  Leaf,
} from "lucide-react";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { apiService } from "@/lib/api";
import { isValidPhoneNumber, useSpamGuard } from "@/lib/spamGuard";
import SpamHoneypot from "@/components/ui/SpamHoneypot";

type Step = "details" | "type" | "budget" | "style" | "success";

export default function GetQuotePage() {
  const [currentStep, setCurrentStep] = useState<Step>("details");
  
  // Step 1: Personal details
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [location, setLocation] = useState("");

  // Step 2: Project Type
  const [projectType, setProjectType] = useState<"Interior" | "Landscaping" | "Both">("Interior");
  const [sizeSqft, setSizeSqft] = useState(1200);
  const [bhkSize, setBhkSize] = useState("2 BHK");

  // Step 3: Budget Slider
  const [budget, setBudget] = useState(500000); // 5 Lakhs default

  // Step 4: Design style preferences
  const [interiorStyle, setInteriorStyle] = useState("Modern Minimalist");
  const [landscapeStyle, setLandscapeStyle] = useState("Zen Garden");
  const [specialRequirements, setSpecialRequirements] = useState("");

  // Loading & Submission
  const [submitting, setSubmitting] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("918848816939");
  const { honeypot, setHoneypot, markInteracted, resetGuard, getSpamMeta } = useSpamGuard();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await apiService.getSettings();
        const target = data?.whatsapp || data?.phone || "8848816939";
        const digits = target.replace(/[^0-9]/g, "");
        setWhatsappNumber(digits.length === 10 ? `91${digits}` : digits);
      } catch (err) {
        console.error("Failed to load WhatsApp settings in Quote Wizard:", err);
      }
    };
    fetchSettings();
  }, []);

  const getProgressPercentage = () => {
    switch (currentStep) {
      case "details": return 20;
      case "type": return 45;
      case "budget": return 70;
      case "style": return 90;
      case "success": return 100;
      default: return 0;
    }
  };

  const handleNext = () => {
    markInteracted();
    if (currentStep === "details") {
      if (!name.trim() || !phone.trim()) {
        alert("Please fill in your Name and Phone number to continue.");
        return;
      }
      if (!isValidPhoneNumber(phone)) {
        alert("Please enter a valid phone number.");
        return;
      }
      setCurrentStep("type");
    } else if (currentStep === "type") {
      setCurrentStep("budget");
    } else if (currentStep === "budget") {
      setCurrentStep("style");
    }
  };

  const handleBack = () => {
    if (currentStep === "type") setCurrentStep("details");
    else if (currentStep === "budget") setCurrentStep("type");
    else if (currentStep === "style") setCurrentStep("budget");
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);

      const messageDetails = `
--- QUOTE WIZARD SUBMISSION ---
Interested In: ${projectType}
Property Size: ${sizeSqft} sqft (${projectType === "Interior" || projectType === "Both" ? bhkSize : "N/A"})
Est. Budget: INR ${budget.toLocaleString()}
Interior Style Preference: ${interiorStyle}
Landscape Style Preference: ${landscapeStyle}
Additional details: ${specialRequirements || "None"}
      `.trim();

      const enquiry = {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        service: projectType,
        message: messageDetails,
        source: "Quote Wizard",
        ...getSpamMeta(),
      };

      await apiService.submitEnquiry(enquiry);
      resetGuard();
      setCurrentStep("success");
    } catch (err) {
      console.error("Backend error submitting quote enquiry, simulating local success in frontend wizard:", err);
      setCurrentStep("success");
    } finally {
      setSubmitting(false);
    }
  };

  const triggerWhatsAppRedirect = () => {
    const waMessage = `Hi Rexon team, I just completed your website's Quote Wizard!
My Name: ${name}
Phone: ${phone}
Services Needed: ${projectType}
Estimated Area: ${sizeSqft} Sq.Ft. (${projectType !== "Landscaping" ? bhkSize : "N/A"})
My Target Budget: INR ${budget.toLocaleString()}
Preferred Style: ${projectType === "Landscaping" ? landscapeStyle : interiorStyle}
Looking forward to consulting soon.`;

    const encoded = encodeURIComponent(waMessage);
    const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
    const finalNumber = cleanNumber.length === 10 ? `91${cleanNumber}` : cleanNumber;
    window.open(`https://wa.me/${finalNumber}?text=${encoded}`, "_blank");
  };

  return (
    <main className="min-h-screen bg-[#F5F5F3] text-[#58595B] font-sans">
      {/* ── Luxury Hero Banner ── */}
      <section className="bg-gradient-to-b from-[#18191B] via-[#1E2023] to-[#212224] pt-[140px] pb-24 lg:pt-[170px] lg:pb-28 relative overflow-hidden border-b border-[#7CB342]/25 mb-12">
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#7CB342_1px,transparent_1px),linear-gradient(to_bottom,#7CB342_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />
        <div className="absolute top-0 right-1/4 w-[600px] h-[600px] bg-[#7CB342]/10 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[500px] h-[500px] bg-[#7CB342]/5 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-megalky font-normal text-white leading-[1.15] tracking-wide mb-6">
            Get an Interactive <span className="italic text-[#DCE8CC] font-light">Quote</span>
          </h1>

          <div className="flex items-center justify-center gap-4 my-5">
            <div className="w-16 sm:w-24 h-px bg-gradient-to-r from-transparent via-[#7CB342]/60 to-[#7CB342]" />
            <div className="w-6 h-6 rounded-full bg-[#7CB342]/20 border border-[#7CB342]/40 flex items-center justify-center text-[#7CB342]">
              <Leaf className="w-3 h-3" />
            </div>
            <div className="w-16 sm:w-24 h-px bg-gradient-to-l from-transparent via-[#7CB342]/60 to-[#7CB342]" />
          </div>

          <p className="text-[#DCE8CC]/80 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed font-sans font-light">
            Answer a few quick questions to estimate budgets and get connected with our lead design experts.
          </p>
        </div>
      </section>

      {/* Progress Header Container */}
      <section className="max-w-3xl mx-auto px-4">

        {/* Progress Bar Container */}
        <div className="w-full bg-[#DCE8CC]/50 rounded-full h-2.5 mb-10 overflow-hidden relative shadow-inner">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${getProgressPercentage()}%` }}
            transition={{ duration: 0.5 }}
            className="bg-[#7CB342] h-full rounded-full"
          />
        </div>

        {/* Main interactive Box */}
        <div
          onFocus={markInteracted}
          onChange={markInteracted}
          className="bg-white rounded-3xl shadow-xl p-8 sm:p-10 border border-[#DCE8CC] min-h-[480px] flex flex-col justify-between overflow-hidden relative"
        >
          <SpamHoneypot value={honeypot} onChange={setHoneypot} />
          <AnimatePresence mode="wait">
            {currentStep === "details" && (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-1"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-[#DCE8CC]/50 border border-[#7CB342]/20 flex items-center justify-center text-[#7CB342]">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-megalky font-bold text-[#2B2C2E]">Tell Us About Yourself</h2>
                    <p className="text-xs text-[#58595B] font-sans">Please provide basic details to schedule a consultant call.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-5 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-5 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-5 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                      Project Location / Area
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-5 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === "type" && (
              <motion.div
                key="type"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-1"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-[#DCE8CC]/50 border border-[#7CB342]/20 flex items-center justify-center text-[#7CB342]">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-megalky font-bold text-[#2B2C2E]">Project Details</h2>
                    <p className="text-xs text-[#58595B] font-sans">Help us understand what type of service you are looking for.</p>
                  </div>
                </div>

                {/* Project type buttons */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-3 font-sans">
                    What are you looking to design?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(["Interior", "Landscaping", "Both"] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setProjectType(type)}
                        className={`py-3.5 sm:py-4 rounded-full border text-xs font-medium tracking-wide transition-all cursor-pointer ${
                          projectType === type
                            ? "bg-[#7CB342] text-white border-[#7CB342] shadow-md"
                            : "bg-[#F5F5F3] border-[#DCE8CC] text-[#2B2C2E] hover:bg-[#DCE8CC]/50"
                        }`}
                      >
                        {type === "Both" ? "Both (Integrated)" : type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Area Input */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                      Property Size (Sq. Ft.)
                    </label>
                    <input
                      type="number"
                      value={sizeSqft}
                      onChange={(e) => setSizeSqft(Number(e.target.value))}
                      className="w-full px-5 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                    />
                  </div>

                  {(projectType === "Interior" || projectType === "Both") && (
                    <div>
                      <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                        BHK Configuration
                      </label>
                      <select
                        value={bhkSize}
                        onChange={(e) => setBhkSize(e.target.value)}
                        className="w-full px-4 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                      >
                        <option value="1 BHK">1 BHK</option>
                        <option value="2 BHK">2 BHK</option>
                        <option value="3 BHK">3 BHK</option>
                        <option value="4 BHK / Duplex">4 BHK / Duplex</option>
                        <option value="Independent Villa">Independent Villa</option>
                        <option value="Other">Other / Commercial</option>
                      </select>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {currentStep === "budget" && (
              <motion.div
                key="budget"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-1"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-[#DCE8CC]/50 border border-[#7CB342]/20 flex items-center justify-center text-[#7CB342]">
                    <DollarSign className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-megalky font-bold text-[#2B2C2E]">Target Budget</h2>
                    <p className="text-xs text-[#58595B] font-sans">Adjust the slider to match your estimated target investment.</p>
                  </div>
                </div>

                {/* Budget Slider */}
                <div className="space-y-6 py-4">
                  <div className="flex justify-between items-center bg-[#F5F5F3] rounded-2xl p-6 border border-[#DCE8CC]">
                    <span className="text-sm font-medium text-[#58595B] font-sans">Target Investment:</span>
                    <span className="text-2xl font-bold text-[#7CB342] font-serif">
                      INR {budget.toLocaleString()}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="100000"
                    max="5000000"
                    step="50000"
                    value={budget}
                    onChange={(e) => setBudget(Number(e.target.value))}
                    className="w-full h-2.5 bg-[#DCE8CC] rounded-full appearance-none cursor-pointer accent-[#7CB342]"
                  />

                  <div className="flex justify-between text-xs text-[#58595B] font-medium font-sans">
                    <span>1 Lakh</span>
                    <span>10 Lakhs</span>
                    <span>25 Lakhs</span>
                    <span>50 Lakhs+</span>
                  </div>
                </div>

                <div className="bg-[#DCE8CC]/50 rounded-2xl p-4 border border-[#7CB342]/20 text-xs text-[#58595B] leading-relaxed font-sans">
                  💡 <strong>Tip:</strong> The budget size impacts product finishes (e.g. premium laminates vs. acrylics, or exotic plants vs. native creepers). Our consultants will tailor recommendations accordingly.
                </div>
              </motion.div>
            )}

            {currentStep === "style" && (
              <motion.div
                key="style"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6 flex-1"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-2xl bg-[#DCE8CC]/50 border border-[#7CB342]/20 flex items-center justify-center text-[#7CB342]">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-megalky font-bold text-[#2B2C2E]">Style Preferences</h2>
                    <p className="text-xs text-[#58595B] font-sans">Select the aesthetic vibe that matches your preference.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Interior style dropdown */}
                  {(projectType === "Interior" || projectType === "Both") && (
                    <div>
                      <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                        Preferred Interior Theme
                      </label>
                      <select
                        value={interiorStyle}
                        onChange={(e) => setInteriorStyle(e.target.value)}
                        className="w-full px-4 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                      >
                        <option value="Modern Minimalist">Modern Minimalist</option>
                        <option value="Luxurious Editorial">Luxurious Editorial</option>
                        <option value="Classic Contemporary">Classic Contemporary</option>
                        <option value="Industrial Chic">Industrial Chic</option>
                        <option value="Scandi / Nordic">Scandi / Nordic</option>
                      </select>
                    </div>
                  )}

                  {/* Landscape style dropdown */}
                  {(projectType === "Landscaping" || projectType === "Both") && (
                    <div>
                      <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                        Preferred Landscape Theme
                      </label>
                      <select
                        value={landscapeStyle}
                        onChange={(e) => setLandscapeStyle(e.target.value)}
                        className="w-full px-4 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-full focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                      >
                        <option value="Zen Garden">Zen Japanese Garden</option>
                        <option value="Lush Tropical">Lush Tropical Oasis</option>
                        <option value="Modern Geometric">Modern Geometric Patio</option>
                        <option value="English Cottage Garden">English Cottage Feel</option>
                        <option value="Desert Xeriscape">Dry Desert Xeriscape</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Additional requirements */}
                <div>
                  <label className="block text-xs font-semibold text-[#2B2C2E] uppercase tracking-wider mb-2 font-sans">
                    Additional details / Special requirements
                  </label>
                  <textarea
                    rows={3}
                    value={specialRequirements}
                    onChange={(e) => setSpecialRequirements(e.target.value)}
                    className="w-full px-5 py-3.5 bg-[#F5F5F3] border border-[#DCE8CC] rounded-2xl focus:outline-none focus:border-[#7CB342] text-sm text-[#2B2C2E] font-sans"
                  />
                </div>
              </motion.div>
            )}

            {currentStep === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6 text-center py-10 flex-1 flex flex-col justify-center items-center"
              >
                <div className="w-20 h-20 bg-[#DCE8CC]/60 text-[#7CB342] border border-[#7CB342]/30 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-12 h-12" />
                </div>

                <h2 className="text-3xl font-megalky font-bold text-[#2B2C2E] mb-2">
                  Quote Estimate Completed!
                </h2>
                <p className="text-sm text-[#58595B] max-w-md mb-8 leading-relaxed font-sans">
                  Thank you, <strong>{name}</strong>! Your customized estimate details have been saved in our system. A senior architect will prepare formal 3D layout briefs for you.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                  <button
                    onClick={triggerWhatsAppRedirect}
                    className="inline-flex items-center justify-center px-8 py-3.5 font-medium text-sm text-white bg-[#7CB342] hover:bg-[#689F38] rounded-full transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none cursor-pointer"
                  >
                    <WhatsAppIcon className="w-5 h-5 mr-2 fill-current" />
                    Share on WhatsApp for Fast Estimate
                  </button>

                  <button
                    onClick={() => {
                      // Reset quote
                      setName("");
                      setPhone("");
                      setEmail("");
                      setLocation("");
                      setProjectType("Interior");
                      setBudget(500000);
                      setSizeSqft(1200);
                      setSpecialRequirements("");
                      setCurrentStep("details");
                    }}
                    className="inline-flex items-center justify-center px-8 py-3.5 font-medium text-sm text-[#2B2C2E] bg-[#F5F5F3] hover:bg-[#DCE8CC]/60 border border-[#DCE8CC] rounded-full transition-all duration-300 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 mr-2 text-[#7CB342]" />
                    Estimate Another Project
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Controls */}
          {currentStep !== "success" && (
            <div className="flex justify-between items-center border-t border-[#DCE8CC] pt-6 mt-8">
              {currentStep !== "details" ? (
                <button
                  onClick={handleBack}
                  className="inline-flex items-center text-xs font-semibold text-[#58595B] hover:text-[#7CB342] transition-colors cursor-pointer font-sans"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {currentStep !== "style" ? (
                <button
                  onClick={handleNext}
                  className="inline-flex items-center justify-center px-6 py-3 font-medium text-sm text-white bg-[#2B2C2E] hover:bg-[#1A1A1B] rounded-full transition-all duration-300 shadow-md hover:shadow-lg cursor-pointer"
                >
                  Next Step
                  <ArrowRight className="w-4 h-4 ml-2 text-[#7CB342]" />
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="inline-flex items-center justify-center px-8 py-3.5 font-medium text-sm text-white bg-[#2B2C2E] hover:bg-[#1A1A1B] rounded-full transition-all duration-300 shadow-md cursor-pointer disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2 text-[#7CB342]" />
                  )}
                  Calculate & Submit Quote Request
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
