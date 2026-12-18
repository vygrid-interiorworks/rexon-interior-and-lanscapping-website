"use client";

/**
 * Off-screen honeypot input invisible to human visitors and screen readers.
 * Automated form-filling bots populate this field and get silently blocked.
 */
export default function SpamHoneypot({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        left: "-9999px",
        top: "-9999px",
        width: "1px",
        height: "1px",
        overflow: "hidden",
        opacity: 0,
        pointerEvents: "none",
      }}
    >
      <label htmlFor="company_website_url">Company Website</label>
      <input
        id="company_website_url"
        name="website"
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
