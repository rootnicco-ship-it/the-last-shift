// ---------------------------------------------------------------
// BACKDROP
// Every background in the game is drawn in code (SVG + CSS), so
// there are no image files that can fail to load.
// Colors come from CSS variables, so the same drawing gets darker
// and more desaturated as the chapters progress.
// ---------------------------------------------------------------

import { memo, useId } from 'react';

const W = 1600;
const H = 900;
const NEAR = { x1: -160, y1: -120, x2: 1760, y2: 1020 };

const lerp = (a, b, t) => a + (b - a) * t;
const pts = (list) => list.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');

/** Returns a function z -> rectangle, for a one-point-perspective room. */
function perspective(far, depth) {
  const norm = 1 - 1 / (1 + depth);
  return (z) => {
    const t = Math.min(1, (1 - 1 / (1 + z)) / norm);
    return {
      x1: lerp(NEAR.x1, far.x1, t),
      y1: lerp(NEAR.y1, far.y1, t),
      x2: lerp(NEAR.x2, far.x2, t),
      y2: lerp(NEAR.y2, far.y2, t),
    };
  };
}

/** A generic room / corridor shell with ceiling lights and doors. */
function Room({ id, far, depth, lights = 5, doors = true, rail = true, flicker = [], children, lightWidth = 0.11 }) {
  const R = perspective(far, depth);
  const step = depth / (lights + 0.5);
  const panels = [];
  for (let i = 0; i < lights; i++) {
    const z0 = 0.25 + i * step;
    const z1 = z0 + step * 0.42;
    if (z1 >= depth) break;
    const a = R(z0);
    const b = R(z1);
    const ca = (a.x1 + a.x2) / 2;
    const cb = (b.x1 + b.x2) / 2;
    const wa = (a.x2 - a.x1) * lightWidth;
    const wb = (b.x2 - b.x1) * lightWidth;
    const ya = a.y1 + (a.y2 - a.y1) * 0.002;
    const yb = b.y1 + (b.y2 - b.y1) * 0.002;
    panels.push({
      key: i,
      flicker: flicker.includes(i),
      ceiling: [
        [ca - wa, ya],
        [ca + wa, ya],
        [cb + wb, yb],
        [cb - wb, yb],
      ],
      floor: [
        [ca - wa * 1.3, a.y2],
        [ca + wa * 1.3, a.y2],
        [cb + wb * 1.3, b.y2],
        [cb - wb * 1.3, b.y2],
      ],
    });
  }

  const doorList = [];
  if (doors) {
    for (let i = 0; i < 4; i++) {
      const z0 = 0.5 + i * (depth / 4.2);
      const z1 = z0 + depth / 14;
      if (z1 >= depth) break;
      const a = R(z0);
      const b = R(z1);
      const top = (r) => r.y1 + (r.y2 - r.y1) * 0.3;
      doorList.push({
        key: `l${i}`,
        poly: [
          [a.x1, top(a)],
          [b.x1, top(b)],
          [b.x1, b.y2],
          [a.x1, a.y2],
        ],
      });
      if (i % 2 === 0)
        doorList.push({
          key: `r${i}`,
          poly: [
            [a.x2, top(a)],
            [b.x2, top(b)],
            [b.x2, b.y2],
            [a.x2, a.y2],
          ],
        });
    }
  }

  const railY = (r) => r.y1 + (r.y2 - r.y1) * 0.58;
  const n = R(0);

  return (
    <g>
      <defs>
        <linearGradient id={`${id}-wl`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--wall-near)' }} />
          <stop offset="1" style={{ stopColor: 'var(--wall-far)' }} />
        </linearGradient>
        <linearGradient id={`${id}-wr`} x1="1" x2="0" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--wall-near)' }} />
          <stop offset="1" style={{ stopColor: 'var(--wall-far)' }} />
        </linearGradient>
        <linearGradient id={`${id}-fl`} x1="0" x2="0" y1="1" y2="0">
          <stop offset="0" style={{ stopColor: 'var(--floor-near)' }} />
          <stop offset="1" style={{ stopColor: 'var(--floor-far)' }} />
        </linearGradient>
        <linearGradient id={`${id}-cl`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--ceiling-near)' }} />
          <stop offset="1" style={{ stopColor: 'var(--ceiling-far)' }} />
        </linearGradient>
        <radialGradient id={`${id}-end`} cx="0.5" cy="0.5" r="0.7">
          <stop offset="0" style={{ stopColor: 'var(--end-glow)' }} />
          <stop offset="1" style={{ stopColor: 'var(--end-wall)' }} />
        </radialGradient>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>
      <polygon points={pts([[n.x1, n.y1], [n.x2, n.y1], [far.x2, far.y1], [far.x1, far.y1]])} fill={`url(#${id}-cl)`} />
      <polygon points={pts([[n.x1, n.y2], [n.x2, n.y2], [far.x2, far.y2], [far.x1, far.y2]])} fill={`url(#${id}-fl)`} />
      <polygon points={pts([[n.x1, n.y1], [far.x1, far.y1], [far.x1, far.y2], [n.x1, n.y2]])} fill={`url(#${id}-wl)`} />
      <polygon points={pts([[n.x2, n.y1], [far.x2, far.y1], [far.x2, far.y2], [n.x2, n.y2]])} fill={`url(#${id}-wr)`} />
      <rect x={far.x1} y={far.y1} width={far.x2 - far.x1} height={far.y2 - far.y1} fill={`url(#${id}-end)`} />
      {rail && (
        <g className="bd-rail">
          <line x1={n.x1} y1={railY(n)} x2={far.x1} y2={railY(far)} />
          <line x1={n.x2} y1={railY(n)} x2={far.x2} y2={railY(far)} />
        </g>
      )}
      {doorList.map((d) => (
        <polygon key={d.key} className="bd-door" points={pts(d.poly)} />
      ))}
      {panels.map((p) => (
        <g key={p.key} className={p.flicker ? 'bd-flicker' : undefined}>
          <polygon className="bd-floorglow" points={pts(p.floor)} filter={`url(#${id}-blur)`} />
          <polygon className="bd-lightglow" points={pts(p.ceiling)} filter={`url(#${id}-blur)`} />
          <polygon className="bd-light" points={pts(p.ceiling)} />
        </g>
      ))}
      {children}
    </g>
  );
}

// ---------- scene-specific set pieces ----------

const Chairs = ({ y = 760, count = 7, x0 = 520, gap = 150, scale = 1 }) => (
  <g className="bd-silhouette">
    {Array.from({ length: count }, (_, i) => (
      <g key={i} transform={`translate(${x0 + i * gap} ${y}) scale(${scale})`}>
        <rect x="-50" y="-70" width="100" height="70" rx="8" />
        <rect x="-56" y="-8" width="112" height="22" rx="6" />
        <rect x="-44" y="12" width="8" height="60" />
        <rect x="36" y="12" width="8" height="60" />
      </g>
    ))}
  </g>
);

const NightWindow = ({ x, y, w, h, panes = 3, className = 'bd-window' }) => (
  <g className={className}>
    <rect x={x} y={y} width={w} height={h} />
    {Array.from({ length: panes - 1 }, (_, i) => (
      <line key={i} x1={x + ((i + 1) * w) / panes} y1={y} x2={x + ((i + 1) * w) / panes} y2={y + h} className="bd-frame" />
    ))}
    <line x1={x} y1={y + h * 0.5} x2={x + w} y2={y + h * 0.5} className="bd-frame" />
  </g>
);

const Blinds = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} className="bd-moon" />
    {Array.from({ length: Math.floor(h / 16) }, (_, i) => (
      <rect key={i} x={x} y={y + i * 16} width={w} height={9} className="bd-blind" />
    ))}
  </g>
);

const Monitor = ({ x, y, s = 1, line = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x="-46" y="-34" width="92" height="64" rx="4" className="bd-monitor" />
    <rect x="-40" y="-28" width="80" height="52" className="bd-screen" />
    {line && (
      <polyline
        className="bd-ecg"
        points="-38,4 -22,4 -16,-2 -10,4 -4,4 0,-20 4,18 8,4 18,4 24,-4 30,4 38,4"
      />
    )}
    <rect x="-4" y="30" width="8" height="40" className="bd-silhouette-fill" />
  </g>
);

const Curtain = ({ x, y, w, h, id }) => (
  <g>
    <defs>
      <pattern id={`${id}-folds`} width="38" height="10" patternUnits="userSpaceOnUse">
        <rect width="38" height="10" className="bd-curtain-a" />
        <rect width="14" height="10" className="bd-curtain-b" />
      </pattern>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-folds)`} className="bd-curtain" />
    <line x1={x - 20} y1={y - 6} x2={x + w + 20} y2={y - 6} className="bd-rod" />
  </g>
);

const VendingMachine = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x="-210" y="-160" width="420" height="560" rx="30" className="bd-vend-halo" />
    <rect x="-130" y="-120" width="260" height="480" rx="6" className="bd-vend-body" />
    <rect x="-112" y="-100" width="170" height="350" className="bd-vend-glass" />
    {Array.from({ length: 5 }, (_, r) =>
      Array.from({ length: 4 }, (_, c) => (
        <rect
          key={`${r}-${c}`}
          x={-104 + c * 41}
          y={-90 + r * 68}
          width="30"
          height="46"
          rx="3"
          className={`bd-vend-item v${(r + c) % 3}`}
        />
      )),
    )}
    <rect x="72" y="-100" width="40" height="120" className="bd-vend-panel" />
    <rect x="-112" y="280" width="170" height="44" className="bd-vend-slot" />
  </g>
);

const Desk = ({ y = 760 }) => (
  <g className="bd-silhouette">
    <rect x="300" y={y} width="1400" height="40" />
    <rect x="300" y={y + 40} width="1400" height="200" className="bd-shadow" />
  </g>
);

const ScreenText = ({ x, y, w, rows = 9, highlight = 3 }) => (
  <g>
    {Array.from({ length: rows }, (_, i) => (
      <rect
        key={i}
        x={x}
        y={y + i * 34}
        width={w * (0.45 + ((i * 37) % 50) / 100)}
        height="12"
        rx="3"
        className={i === highlight ? 'bd-text-hl' : 'bd-text-line'}
      />
    ))}
  </g>
);

const Rain = () => (
  <g className="bd-rain">
    {Array.from({ length: 70 }, (_, i) => {
      const x = (i * 97) % W;
      const y = (i * 53) % H;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 40} />;
    })}
  </g>
);

// ---------- variants ----------

const CORRIDOR_FAR = { x1: 930, y1: 380, x2: 1090, y2: 500 };

function Variant({ name, id }) {
  switch (name) {
    case 'corridor':
    case 'title':
    case 'critical':
    case 'ending-red':
      return (
        <Room id={id} far={CORRIDOR_FAR} depth={7} lights={7} flicker={[2, 5]}>
          <rect x="985" y="392" width="50" height="14" rx="2" className="bd-exit" />
          <rect x="968" y="420" width="84" height="80" className="bd-enddoor" />
          <line x1="1010" y1="420" x2="1010" y2="500" className="bd-frame" />
        </Room>
      );
    case 'waiting':
      return (
        <Room id={id} far={{ x1: 380, y1: 170, x2: 1500, y2: 660 }} depth={1.6} lights={3} doors={false}>
          <NightWindow x={560} y={230} w={560} h={250} panes={4} />
          <g className="bd-citylights">
            {Array.from({ length: 26 }, (_, i) => (
              <circle key={i} cx={575 + ((i * 89) % 530)} cy={380 + ((i * 47) % 90)} r={i % 4 === 0 ? 3 : 2} />
            ))}
          </g>
          <rect x="1200" y="470" width="260" height="190" className="bd-desk" />
          <rect x="1200" y="462" width="260" height="10" className="bd-desk-top" />
          <Monitor x={1300} y={430} s={0.7} line={false} />
          <Chairs y={800} count={6} x0={430} gap={170} />
        </Room>
      );
    case 'bays':
      return (
        <Room id={id} far={{ x1: 360, y1: 150, x2: 1520, y2: 680 }} depth={1.4} lights={3} doors={false} rail={false}>
          <Curtain x={420} y={200} w={480} h={470} id={`${id}-c1`} />
          <Curtain x={980} y={200} w={480} h={470} id={`${id}-c2`} />
          <Monitor x={880} y={360} s={1.2} />
          <Monitor x={1430} y={360} s={1.1} />
          <line x1="1080" y1="260" x2="1080" y2="700" className="bd-pole" />
        </Room>
      );
    case 'staffroom':
    case 'ending-warm':
      return (
        <Room id={id} far={{ x1: 380, y1: 160, x2: 1540, y2: 680 }} depth={1.3} lights={2} doors={false} flicker={[1]}>
          <rect x="1300" y="250" width="200" height="430" rx="6" className="bd-fridge" />
          <rect x="760" y="520" width="480" height="160" className="bd-desk" />
          <rect x="760" y="512" width="480" height="10" className="bd-desk-top" />
          <rect x="780" y="250" width="440" height="140" className="bd-cabinet" />
          <polygon points="990,390 900,520 1080,520" className="bd-cone bd-flicker" />
          <NightWindow x={460} y={240} w={240} h={220} panes={2} />
          <g className="bd-silhouette">
            <ellipse cx="760" cy="860" rx="420" ry="70" />
            <rect x="420" y="760" width="680" height="30" rx="8" />
          </g>
        </Room>
      );
    case 'vending':
      return (
        <Room id={id} far={CORRIDOR_FAR} depth={6} lights={6} flicker={[0, 3]}>
          <VendingMachine x={1260} y={420} />
        </Room>
      );
    case 'workstation':
      return (
        <g>
          <rect width={W} height={H} className="bd-dark" />
          <ellipse cx="1100" cy="420" rx="520" ry="340" className="bd-screen-halo" />
          <rect x="820" y="210" width="560" height="360" rx="12" className="bd-monitor" />
          <rect x="840" y="230" width="520" height="320" className="bd-screen" />
          <ScreenText x={880} y={270} w={440} rows={8} highlight={-1} />
          <rect x="1080" y="570" width="40" height="90" className="bd-silhouette-fill" />
          <Desk y={660} />
          <polygon points="820,740 1380,740 1440,820 760,820" className="bd-keyboard" />
        </g>
      );
    case 'records':
      return (
        <g>
          <rect width={W} height={H} className="bd-screen-full" />
          <ScreenText x={620} y={170} w={880} rows={17} highlight={4} />
          <rect x="0" y="0" width={W} height={H} className="bd-scanlines" />
        </g>
      );
    case 'breakroom':
      return (
        <Room id={id} far={{ x1: 360, y1: 160, x2: 1540, y2: 690 }} depth={1.2} lights={1} doors={false}>
          <Blinds x={760} y={220} w={460} h={300} />
          <polygon points="760,520 1220,520 1380,900 560,900" className="bd-moonbeam" />
          <g className="bd-silhouette">
            <rect x="1260" y="600" width="200" height="40" rx="10" />
            <rect x="1270" y="500" width="30" height="110" rx="8" />
            <rect x="1270" y="640" width="12" height="80" />
            <rect x="1438" y="640" width="12" height="80" />
          </g>
        </Room>
      );
    case 'nightstation':
      return (
        <Room id={id} far={{ x1: 900, y1: 360, x2: 1120, y2: 520 }} depth={3} lights={4} flicker={[1]}>
          <ellipse cx="1240" cy="700" rx="320" ry="110" className="bd-lamp-pool" />
          <g className="bd-silhouette">
            <rect x="460" y="700" width="1200" height="260" />
          </g>
          <rect x="460" y="690" width="1200" height="14" className="bd-desk-top" />
          <Monitor x={760} y={650} s={1.2} />
          <Monitor x={980} y={650} s={1.2} />
          <polygon points="1240,560 1180,690 1300,690" className="bd-cone" />
        </Room>
      );
    case 'trauma':
      return (
        <Room id={id} far={{ x1: 360, y1: 140, x2: 1540, y2: 680 }} depth={1.5} lights={2} doors={false} lightWidth={0.06}>
          <ellipse cx="980" cy="190" rx="240" ry="70" className="bd-or-light" />
          <ellipse cx="980" cy="182" rx="150" ry="34" className="bd-or-housing" />
          {[-90, -30, 30, 90].map((dx) => (
            <ellipse key={dx} cx={980 + dx} cy="190" rx="22" ry="9" className="bd-or-core" />
          ))}
          <polygon points="860,200 1100,200 1260,620 700,620" className="bd-or-beam" />
          <circle cx="1460" cy="90" r="26" className="bd-alarm" />
          <g className="bd-silhouette">
            <rect x="620" y="560" width="720" height="60" rx="16" />
            <rect x="660" y="620" width="16" height="200" />
            <rect x="1280" y="620" width="16" height="200" />
          </g>
          <Monitor x={1440} y={420} s={1.3} />
        </Room>
      );
    case 'handoff':
      return (
        <Room id={id} far={{ x1: 360, y1: 160, x2: 1540, y2: 680 }} depth={1.3} lights={2} doors={false}>
          <NightWindow x={820} y={210} w={520} h={300} panes={3} className="bd-window bd-window-grey" />
          <g className="bd-silhouette">
            <rect x="520" y="700" width="1100" height="34" rx="6" />
            <rect x="560" y="734" width="20" height="180" />
            <rect x="1560" y="734" width="20" height="180" />
          </g>
          <rect x="900" y="640" width="54" height="62" rx="6" className="bd-cup" />
          <rect x="1180" y="646" width="50" height="56" rx="6" className="bd-cup" />
          <rect x="1000" y="680" width="140" height="18" className="bd-paper" />
        </Room>
      );
    case 'ending-dawn':
      return (
        <g>
          <defs>
            <linearGradient id={`${id}-sky`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1a2540" />
              <stop offset="0.25" stopColor="#4d4a6b" />
              <stop offset="0.45" stopColor="#c07a68" />
              <stop offset="0.56" stopColor="#f0b07a" />
              <stop offset="0.6" stopColor="#ffd9a3" />
            </linearGradient>
            <radialGradient id={`${id}-sun`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#fff3d6" stopOpacity="1" />
              <stop offset="0.25" stopColor="#ffd59a" stopOpacity="0.85" />
              <stop offset="1" stopColor="#ff9f6a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill={`url(#${id}-sky)`} />
          <g transform="translate(0 -220)">
          <rect x="0" y="880" width={W} height="300" fill="#0d0b10" />
          <circle cx="1120" cy="700" r="420" fill={`url(#${id}-sun)`} className="bd-sunrise-glow" />
          <circle cx="1120" cy="700" r="62" fill="#fff4dc" />
          <g fill="#0d0b10">
            <rect x="0" y="420" width="520" height="480" />
            <rect x="80" y="360" width="300" height="70" />
            <rect x="1420" y="520" width="180" height="380" />
            <rect x="0" y="700" width={W} height="200" />
          </g>
          {Array.from({ length: 24 }, (_, i) => (
            <rect
              key={i}
              x={40 + (i % 8) * 58}
              y={470 + Math.floor(i / 8) * 60}
              width="26"
              height="18"
              fill={i % 5 === 0 ? '#f2c98e' : '#2a2530'}
              opacity={i % 5 === 0 ? 0.8 : 1}
            />
          ))}
          <rect x="0" y="700" width={W} height="4" fill="#f0b07a" opacity="0.25" />
          <polygon points="1060,704 1180,704 1500,900 760,900" fill="#ffcf96" opacity="0.12" />
          {[640, 900, 1340].map((x) => (
            <g key={x} fill="#0d0b10">
              <rect x={x} y="520" width="6" height="190" />
              <rect x={x - 26} y="516" width="34" height="8" />
            </g>
          ))}
          </g>
        </g>
      );
    case 'dawn':
      return (
        <Room id={id} far={{ x1: 340, y1: 140, x2: 1560, y2: 690 }} depth={1.4} lights={2} doors={false}>
          <rect x="460" y="200" width="1000" height="360" className="bd-sunrise" />
          <circle cx="1080" cy="560" r="120" className="bd-sun" />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={460 + i * 333} y1="200" x2={460 + i * 333} y2="560" className="bd-frame" />
          ))}
          <polygon points="460,560 1460,560 1700,900 220,900" className="bd-sunbeam" />
          <Chairs y={820} count={5} x0={520} gap={220} />
        </Room>
      );
    case 'ending-grey':
      return (
        <g>
          <rect width={W} height={H} className="bd-sky-grey" />
          <rect x="0" y="620" width={W} height="280" className="bd-ground" />
          {[200, 560, 920, 1280].map((x) => (
            <g key={x}>
              <line x1={x} y1="320" x2={x} y2="640" className="bd-lamp-post" />
              <ellipse cx={x} cy="324" rx="70" ry="22" className="bd-lamp-glow" />
            </g>
          ))}
          <rect x="980" y="560" width="200" height="70" rx="14" className="bd-silhouette-fill" />
          <Rain />
        </g>
      );
    default:
      return <rect width={W} height={H} className="bd-dark" />;
  }
}

function Backdrop({ name = 'corridor', className = '' }) {
  const id = useId().replace(/:/g, '');
  return (
    <div className={`backdrop bd-${name} ${className}`} aria-hidden="true">
      <div className="bd-stage">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="bd-svg">
          <Variant name={name} id={id} />
        </svg>
      </div>
      <div className="bd-haze" />
      <div className="bd-grain" />
      <div className="bd-vignette" />
    </div>
  );
}

export default memo(Backdrop);
