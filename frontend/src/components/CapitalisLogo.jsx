import './Capitalis.css';

const SVG = 'http://www.w3.org/2000/svg';

const LEAF = 'M0 0C16-26 50-30 70-8C52 14 20 22 0 0Z';

// Pastille « $ »
const Coin = ({ cx, cy, r }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill="#f8d35e" stroke="#d99a1c" strokeWidth="3" />
    <circle cx={cx} cy={cy} r={r - 6} fill="none" stroke="#e3a21f" strokeWidth="1.5" />
    <text x={cx} y={cy + r * 0.38} textAnchor="middle" fontSize={r * 1.05} fontWeight="800" fill="#b9811b">$</text>
  </g>
);

/* ---------- Pictogramme : portefeuille + pièces + barres + flèche ---------- */
export function CapitalisMark({ size = 100, onDark = false }) {
  const c = onDark
    ? { halo: 'rgba(255,255,255,.09)', wallet: '#4fae6e', walletDark: '#2f7d47', stitch: '#b6ef8c', bar1: '#a8e0a3', bar2: '#7ccf84', arrow: '#b6ef8c', leaf: '#6cc28a', leaf2: '#3f9a5d', swoosh: '#8ed081', btn: '#e8f5ec' }
    : { halo: '#e3f2e8', wallet: '#1b6b3f', walletDark: '#14532f', stitch: '#7bd69a', bar1: '#9be08a', bar2: '#4fae6e', arrow: '#2e8b4f', leaf: '#3f9a5d', leaf2: '#2e7d4f', swoosh: '#7ccf84', btn: '#e8f5ec' };

  return (
    <svg xmlns={SVG} className="cap-mark" width={size} viewBox="-18 0 238 190" role="img" aria-label="Capitalis">
      <defs>
        <linearGradient id="capWallet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.wallet} /><stop offset="1" stopColor={c.walletDark} />
        </linearGradient>
      </defs>
      <circle cx="112" cy="84" r="78" fill={c.halo} />

      {/* barres */}
      <rect x="116" y="66" width="18" height="40" rx="4" fill={c.bar1} />
      <rect x="140" y="50" width="18" height="56" rx="4" fill={c.bar2} />
      <rect x="164" y="30" width="18" height="76" rx="4" fill={c.bar1} />

      {/* flèche */}
      <path d="M112 100C146 98 168 74 180 42" fill="none" stroke={c.arrow} strokeWidth="7" strokeLinecap="round" />
      <polygon points="190,18 192.4,45.2 168.4,34.8" fill={c.arrow} />

      {/* pièces */}
      <Coin cx={64} cy={86} r={18} />
      <Coin cx={90} cy={72} r={22} />

      {/* portefeuille */}
      <rect x="40" y="84" width="124" height="82" rx="20" fill="url(#capWallet)" />
      <rect x="52" y="96" width="100" height="58" rx="13" fill="none" stroke={c.stitch} strokeWidth="2" strokeDasharray="6 5" opacity=".85" />
      <path d="M148 108h32a12 12 0 0 1 12 12v14a12 12 0 0 1-12 12h-32z" fill={c.walletDark} />
      <circle cx="168" cy="127" r="8" fill={c.btn} stroke={c.walletDark} strokeWidth="3" />

      {/* feuilles */}
      <path d={LEAF} fill={c.leaf} transform="translate(44 120) rotate(-155) scale(.85)" />
      <path d={LEAF} fill={c.leaf2} transform="translate(42 144) rotate(-125) scale(.7)" />

      {/* courbe */}
      <path d="M30 164C60 188 156 186 198 142C208 130 206 118 198 114" fill="none" stroke={c.swoosh} strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Mot « Capitalis » (la dernière lettre « i » porte une feuille) ---------- */
export function CapitalisWordmark({ light = false, size = '2rem' }) {
  return (
    <span className={light ? 'cap-word cap-word-light' : 'cap-word'} style={{ fontSize: size }}>
      Capital<span className="cap-i">ı
        <svg xmlns={SVG} viewBox="-4 -30 76 46" aria-hidden="true">
          <path d={LEAF} fill={light ? '#8ed081' : '#4fae6e'} transform="rotate(-35) scale(.9)" />
        </svg>
      </span>s
    </span>
  );
}

/* ---------- Logo complet ---------- */
export default function CapitalisLogo({ layout = 'stacked', onDark = false, markSize = 96, wordSize = '2rem', tagline = false }) {
  return (
    <div className={`cap-brand cap-brand-${layout}`}>
      <CapitalisMark size={markSize} onDark={onDark} />
      <div className="cap-text">
        <CapitalisWordmark light={onDark} size={wordSize} />
        {tagline && <span className={onDark ? 'cap-tagline cap-tagline-light' : 'cap-tagline'}>Gérez votre argent intelligemment.</span>}
      </div>
    </div>
  );
}
