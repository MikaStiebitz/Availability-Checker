export default function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <rect width="64" height="64" rx="14" fill="#f5e663" />
      <path d="M19 47V17l26 30V17" fill="none" stroke="#14171f" strokeWidth="8" strokeLinecap="square" />
    </svg>
  );
}
