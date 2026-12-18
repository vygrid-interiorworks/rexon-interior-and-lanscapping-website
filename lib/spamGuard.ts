"use client";

import { useRef, useState } from "react";

const SPAM_PHRASE_PATTERNS: RegExp[] = [
  /\bvendor\s+shortlist\b/i,
  /\bcapability\s+deck\b/i,
  /\bcommercial\s+terms\b/i,
  /\bturnaround\s+times\b/i,
  /\bsolutions\s+your\s+organization\s+provides\b/i,
  /\bstood\s+out\s+during\s+our\s+research\b/i,
  /\boverview\s+of\s+your\s+services,?\s+pricing\s+details\b/i,
  /\bschedule\s+a\s+brief\s+introductory\s+call\b/i,
  /\breaching\s+out\s+from\s+.+\s+inc\b/i,
  /\bseo\s+services\b|\bbacklinks\b|\bcrypto\b|\bcasino\b|\bviagra\b/i,
  /<a\s+href=|<script/i,
];

const RATE_LIMIT_KEY = "rexon_enquiry_timestamps";
const MAX_SUBMISSIONS_PER_WINDOW = 3;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MIN_HUMAN_FILL_MS = 2500; // 2.5 seconds

export type SpamMeta = {
  _hp?: string;
  _loadedAt?: number;
  _interacted?: boolean;
};

export function isValidPhoneNumber(phone: string): boolean {
  const digits = (phone || "").replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15;
}

export function evaluateLeadSpam(
  payload: {
    name?: string;
    email?: string;
    phone?: string;
    message?: string;
    text?: string;
    _hp?: string;
    _loadedAt?: number;
    _interacted?: boolean;
  },
  scope: "enquiry" | "review" = "enquiry"
): { isSpam: boolean; reason?: string } {
  // 1. Honeypot trap: real users never see or fill this field
  if (payload._hp && payload._hp.trim().length > 0) {
    return { isSpam: true, reason: "honeypot" };
  }

  // 2. Instant bot submission check (< 2.5s since page/form mount)
  if (typeof payload._loadedAt === "number" && payload._loadedAt > 0) {
    const elapsed = Date.now() - payload._loadedAt;
    if (elapsed < MIN_HUMAN_FILL_MS) {
      return { isSpam: true, reason: "too_fast" };
    }
  }

  // 3. Scripted DOM submission without user keyboard/pointer interaction
  if (payload._interacted === false) {
    return { isSpam: true, reason: "no_interaction" };
  }

  // 4. Known B2B outreach / SEO bot templates & link spam
  const body = `${payload.name || ""}\n${payload.message || payload.text || ""}`;
  for (const pattern of SPAM_PHRASE_PATTERNS) {
    if (pattern.test(body)) {
      return { isSpam: true, reason: "spam_template" };
    }
  }

  const urlMatches = body.match(/https?:\/\/\S+/gi) || [];
  if (urlMatches.length >= 2) {
    return { isSpam: true, reason: "too_many_links" };
  }

  // 5. Browser rate-limiting
  if (typeof window !== "undefined") {
    try {
      const now = Date.now();
      const key = `${RATE_LIMIT_KEY}_${scope}`;
      const raw = localStorage.getItem(key);
      const timestamps: number[] = raw ? JSON.parse(raw) : [];
      const recent = timestamps.filter((ts) => typeof ts === "number" && now - ts < WINDOW_MS);
      if (recent.length >= MAX_SUBMISSIONS_PER_WINDOW) {
        return { isSpam: true, reason: "rate_limited" };
      }
      localStorage.setItem(key, JSON.stringify([...recent, now]));
    } catch {
      // Ignore storage errors
    }
  }

  return { isSpam: false };
}

export function stripSpamMeta<T extends Record<string, any>>(payload: T): Omit<T, "_hp" | "_loadedAt" | "_interacted"> {
  const { _hp, _loadedAt, _interacted, ...clean } = payload;
  return clean;
}

/**
 * Shared React hook for enquiry/quote forms to track fill timing, interaction, and honeypot value.
 */
export function useSpamGuard() {
  const [honeypot, setHoneypot] = useState("");
  const loadedAtRef = useRef<number>(Date.now());
  const interactedRef = useRef<boolean>(false);

  const markInteracted = () => {
    interactedRef.current = true;
  };

  const resetGuard = () => {
    setHoneypot("");
    loadedAtRef.current = Date.now();
    interactedRef.current = false;
  };

  const getSpamMeta = (): SpamMeta => ({
    _hp: honeypot,
    _loadedAt: loadedAtRef.current,
    _interacted: interactedRef.current,
  });

  return {
    honeypot,
    setHoneypot,
    markInteracted,
    resetGuard,
    getSpamMeta,
  };
}
