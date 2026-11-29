export default function Logo({ size = 40, light = false }) {
  const bar = light ? '#166534' : '#0F3D2E';
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Logo Gestion Budgétaire">
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A8D5BA" />
          <stop offset="1" stopColor="#4C956C" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="14" fill={light ? '#ffffff' : 'url(#logoGrad)'} />
      <circle cx="15" cy="14" r="4.5" fill={light ? '#A8D5BA' : '#ffffff'} opacity="0.95" />
      <rect x="11" y="27" width="7" height="11" rx="2.5" fill={bar} />
      <rect x="21" y="20" width="7" height="18" rx="2.5" fill={bar} opacity="0.85" />
      <rect x="31" y="12" width="7" height="26" rx="2.5" fill={bar} opacity="0.7" />
    </svg>
  );
}
