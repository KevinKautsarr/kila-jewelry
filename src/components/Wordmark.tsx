// TODO: Ganti dengan path <svg> logo vektor asli KILA jika aset SVG tersedia.
export default function Wordmark({ className = "h-7" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 112 36"
      fill="none"
      role="img"
      aria-label="KILA"
      className={`w-auto text-foreground ${className}`}
    >
      <text
        x="0"
        y="28"
        fill="currentColor"
        fontFamily="var(--font-playfair-display), Georgia, serif"
        fontSize="30"
        fontWeight="500"
        letterSpacing="6"
      >
        KILA
      </text>
    </svg>
  );
}
