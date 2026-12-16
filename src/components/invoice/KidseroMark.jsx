export default function KidseroMark({ size = 40, className }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="18" fill="var(--primary)" />
      <rect x="12" y="20" width="40" height="5" rx="2.5" fill="var(--primary-foreground)" />
      <rect x="12" y="39" width="40" height="5" rx="2.5" fill="var(--primary-foreground)" />
      <circle cx="21" cy="50" r="4" fill="var(--primary-foreground)" />
      <circle cx="43" cy="50" r="4" fill="var(--primary-foreground)" />
    </svg>
  );
}
