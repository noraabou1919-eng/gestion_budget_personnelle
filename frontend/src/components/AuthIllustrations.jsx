// Illustrations et icônes de la page de connexion (SVG intégrés : aucune image externe)

const SVG = 'http://www.w3.org/2000/svg';

/* ---------- Icônes ---------- */
const base = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const MailIcon = () => (
  <svg xmlns={SVG} {...base}><rect x="2" y="4" width="20" height="16" rx="3" /><polyline points="2 7 12 13 22 7" /></svg>
);
export const LockIcon = () => (
  <svg xmlns={SVG} {...base}><rect x="4" y="11" width="16" height="10" rx="3" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const UserIcon = () => (
  <svg xmlns={SVG} {...base}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
);
export const EyeIcon = () => (
  <svg xmlns={SVG} {...base}><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z" /><circle cx="12" cy="12" r="3" /></svg>
);
export const EyeOffIcon = () => (
  <svg xmlns={SVG} {...base}><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19c-7 0-11-7-11-7a19 19 0 0 1 5.06-5.94" /><path d="M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 7 11 7a19 19 0 0 1-3.17 4.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
);
export const LoginIcon = () => (
  <svg xmlns={SVG} {...base}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" /></svg>
);
export const ChevronIcon = () => (
  <svg xmlns={SVG} {...base} width="18" height="18"><polyline points="9 6 15 12 9 18" /></svg>
);
export const CheckIcon = () => (
  <svg xmlns={SVG} width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
    <circle cx="13" cy="13" r="12" fill="#6cc28a" />
    <polyline points="7.5 13.5 11.5 17.5 18.5 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ---------- Petits éléments ---------- */
const Leaf = ({ x, y, r = 0, s = 1, fill = '#3f9a5d' }) => (
  <path d="M0 0C16-26 50-30 70-8C52 14 20 22 0 0Z" fill={fill} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} />
);
const Spark = ({ x, y, s = 1 }) => (
  <path d="M0-12L3-3L12 0L3 3L0 12L-3 3L-12 0L-3-3Z" fill="#f5c542" transform={`translate(${x} ${y}) scale(${s})`} />
);
const CoinStack = ({ cx, baseY, n }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const y = baseY - i * 13;
      return (
        <g key={i}>
          <rect x={cx - 30} y={y} width="60" height="13" fill="#e3a21f" />
          <ellipse cx={cx} cy={y + 13} rx="30" ry="8" fill="#e3a21f" />
          <ellipse cx={cx} cy={y} rx="30" ry="8" fill="#f8d35e" stroke="#d99a1c" strokeWidth="2" />
        </g>
      );
    })}
  </g>
);

/* ---------- Logo portefeuille (en-tête du panneau gauche) ---------- */
export function WalletLogo({ size = 118 }) {
  return (
    <svg xmlns={SVG} width={size} height={size * 0.85} viewBox="0 0 120 102" aria-label="Logo">
      <rect x="26" y="8" width="62" height="40" rx="7" fill="#b6e3b9" transform="rotate(-14 57 28)" />
      <rect x="22" y="16" width="64" height="40" rx="7" fill="#7fca95" transform="rotate(-5 54 36)" />
      <rect x="6" y="34" width="96" height="62" rx="13" fill="#4fae6e" />
      <rect x="6" y="34" width="96" height="22" rx="13" fill="#63c183" />
      <rect x="70" y="52" width="46" height="28" rx="14" fill="#2f7d47" />
      <circle cx="90" cy="66" r="8" fill="#b5703a" />
      <circle cx="90" cy="66" r="3.2" fill="#f5d9a6" />
    </svg>
  );
}

/* ---------- Médaillon portefeuille (haut du panneau droit) ---------- */
export function WalletBadge({ width = 210 }) {
  return (
    <svg xmlns={SVG} width={width} viewBox="0 0 280 240" aria-hidden="true">
      <defs>
        <linearGradient id="wbBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2f9a5a" /><stop offset="1" stopColor="#176a3a" />
        </linearGradient>
      </defs>
      <circle cx="140" cy="122" r="100" fill="#dcefe3" />
      <Leaf x={46} y={196} r={-160} s={0.9} fill="#3f9a5d" />
      <Leaf x={52} y={170} r={-125} s={0.75} fill="#2e7d4f" />
      <Leaf x={222} y={116} r={-70} s={1.1} fill="#3f9a5d" />
      <Leaf x={226} y={92} r={-100} s={0.85} fill="#2e7d4f" />
      <circle cx="92" cy="96" r="18" fill="#f5c542" stroke="#d99a1c" strokeWidth="3" />
      <circle cx="118" cy="82" r="24" fill="#f8d35e" stroke="#d99a1c" strokeWidth="3" />
      <text x="118" y="91" textAnchor="middle" fontSize="24" fontWeight="800" fill="#b9811b">$</text>
      <circle cx="156" cy="88" r="22" fill="#f5c542" stroke="#d99a1c" strokeWidth="3" />
      <text x="156" y="96" textAnchor="middle" fontSize="22" fontWeight="800" fill="#b9811b">$</text>
      <rect x="62" y="96" width="152" height="104" rx="18" fill="url(#wbBody)" />
      <rect x="72" y="106" width="132" height="84" rx="12" fill="none" stroke="#7bd69a" strokeWidth="2" strokeDasharray="5 5" opacity=".7" />
      <rect x="170" y="128" width="58" height="38" rx="19" fill="#145c35" />
      <circle cx="198" cy="147" r="11" fill="#2a8a52" stroke="#0f3d2e" strokeWidth="3" />
      <circle cx="198" cy="147" r="4" fill="#f5d9a6" />
    </svg>
  );
}

/* ---------- Grande scène (bas du panneau gauche) ---------- */
export function HeroScene() {
  const calCells = [1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0];
  const keys = [];
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) keys.push([r, c]);
  const bars = [[400, 80], [450, 125], [500, 170], [550, 215], [600, 265]];

  return (
    <svg xmlns={SVG} viewBox="0 0 680 360" width="100%" aria-hidden="true" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="hsBar" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9ecaa" /><stop offset="1" stopColor="#6fc27a" />
        </linearGradient>
        <linearGradient id="hsHill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ccf84" /><stop offset="1" stopColor="#3f9a5d" />
        </linearGradient>
      </defs>

      {/* barres + flèche */}
      {bars.map(([x, h]) => (
        <rect key={x} x={x} y={330 - h} width="38" height={h + 10} rx="9" fill="url(#hsBar)" />
      ))}
      <polyline points="330,250 410,175 470,200 560,105 606,74" fill="none" stroke="#8ed081" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="630,58 615.2,86 598.4,61.2" fill="#8ed081" />

      {/* colline */}
      <path d="M0 316C110 274 250 266 360 290C470 314 570 304 680 276L680 360L0 360Z" fill="url(#hsHill)" />

      {/* feuilles */}
      <Leaf x={40} y={338} r={-70} s={1.1} fill="#2e7d4f" />
      <Leaf x={20} y={306} r={-30} s={0.9} fill="#4fae6e" />
      <Leaf x={64} y={318} r={-110} s={0.8} fill="#3f9a5d" />
      <Leaf x={672} y={340} r={-120} s={1.1} fill="#2e7d4f" />
      <Leaf x={640} y={318} r={-80} s={0.9} fill="#4fae6e" />

      {/* calendrier */}
      <g transform="rotate(-7 150 270)">
        <rect x="76" y="214" width="160" height="118" rx="12" fill="#cfd8d2" />
        <rect x="70" y="206" width="160" height="118" rx="12" fill="#f3f5f3" />
        <path d="M70 218a12 12 0 0 1 12-12h136a12 12 0 0 1 12 12v22H70z" fill="#3f9a5d" />
        {[100, 130, 160, 190].map(x => (
          <rect key={x} x={x} y="192" width="9" height="26" rx="4.5" fill="#2e7d4f" stroke="#1a5a35" strokeWidth="1.5" />
        ))}
        {calCells.map((on, i) => (
          <rect key={i} x={84 + (i % 5) * 29} y={252 + Math.floor(i / 5) * 23} width="21" height="17" rx="4" fill={on ? '#6cc28a' : '#dfe6e1'} />
        ))}
      </g>

      {/* calculatrice */}
      <g transform="rotate(-8 300 275)">
        <rect x="240" y="205" width="118" height="132" rx="14" fill="#14633c" stroke="#0b4a2f" strokeWidth="3" />
        <rect x="252" y="218" width="94" height="30" rx="6" fill="#a8e0a3" />
        {keys.map(([r, c]) => (
          <rect key={`${r}-${c}`} x={254 + c * 23} y={258 + r * 18} width="19" height="13" rx="3.5" fill={(r + c) % 2 ? '#2e8b57' : '#1f7a45'} />
        ))}
      </g>

      {/* pièces */}
      <CoinStack cx={470} baseY={296} n={3} />
      <CoinStack cx={536} baseY={310} n={5} />

      {/* étincelles */}
      <Spark x={540} y={142} s={0.9} />
      <Spark x={420} y={118} s={0.7} />
      <Spark x={648} y={196} s={0.8} />
      <Spark x={52} y={262} s={0.8} />
      <Spark x={612} y={254} s={0.6} />
    </svg>
  );
}
