import { memo } from 'react';

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Deterministic pixel "screenshot" generated from a seed + accent colour.
 * Used until real screenshots are dropped into /public/projects.
 */
export const ScreenArt = memo(function ScreenArt({ seed, accent, className }: { seed: string; accent: string; className?: string }) {
  const r = hash(seed);
  const blocks: React.ReactNode[] = [];
  const layout = Math.floor(r() * 3);

  // sidebar / hero / grid variants so screenshots of one project differ
  if (layout === 0) {
    blocks.push(<rect key="side" x={4} y={14} width={30} height={82} fill="#1b2420" />);
    for (let i = 0; i < 6; i++) blocks.push(<rect key={`s${i}`} x={8} y={20 + i * 10} width={14 + Math.floor(r() * 10)} height={4} fill={i === 1 ? accent : '#3d5146'} />);
    for (let i = 0; i < 6; i++) {
      const x = 40 + (i % 3) * 38;
      const y = 18 + Math.floor(i / 3) * 40;
      blocks.push(<rect key={`c${i}`} x={x} y={y} width={34} height={34} fill="#1b2420" />);
      blocks.push(<rect key={`ci${i}`} x={x + 3} y={y + 3} width={28} height={16} fill={r() > 0.5 ? accent : '#2c3b33'} opacity={0.85} />);
      blocks.push(<rect key={`ct${i}`} x={x + 3} y={y + 23} width={10 + Math.floor(r() * 16)} height={3} fill="#a89d7c" />);
    }
  } else if (layout === 1) {
    blocks.push(<rect key="hero" x={4} y={14} width={152} height={40} fill="#1b2420" />);
    blocks.push(<rect key="h1" x={12} y={22} width={70} height={6} fill="#efe7cc" />);
    blocks.push(<rect key="h2" x={12} y={32} width={50} height={3} fill="#a89d7c" />);
    blocks.push(<rect key="h3" x={12} y={42} width={26} height={7} fill={accent} />);
    for (let i = 0; i < 12; i++) {
      const h = 6 + Math.floor(r() * 30);
      blocks.push(<rect key={`b${i}`} x={96 + i * 5} y={50 - h} width={3} height={h} fill={accent} opacity={0.5 + r() * 0.5} />);
    }
    for (let i = 0; i < 4; i++) blocks.push(<rect key={`row${i}`} x={4} y={60 + i * 9} width={152} height={7} fill={i % 2 ? '#1b2420' : '#222c27'} />);
    for (let i = 0; i < 4; i++) blocks.push(<rect key={`rt${i}`} x={8} y={62 + i * 9} width={30 + Math.floor(r() * 60)} height={3} fill={i === 0 ? accent : '#557061'} />);
  } else {
    blocks.push(<rect key="ed" x={4} y={14} width={100} height={82} fill="#0d1a14" />);
    for (let i = 0; i < 14; i++) {
      const indent = Math.floor(r() * 4) * 6;
      blocks.push(<rect key={`ln${i}`} x={8} y={18 + i * 5.5} width={4} height={2} fill="#3d5146" />);
      blocks.push(<rect key={`l${i}`} x={16 + indent} y={18 + i * 5.5} width={12 + Math.floor(r() * 50)} height={2} fill={r() > 0.7 ? accent : r() > 0.5 ? '#efe7cc' : '#557061'} />);
    }
    blocks.push(<rect key="pane" x={108} y={14} width={48} height={82} fill="#1b2420" />);
    for (let i = 0; i < 7; i++) blocks.push(<rect key={`p${i}`} x={112} y={20 + i * 10} width={20 + Math.floor(r() * 18)} height={3} fill={i === 0 ? accent : '#a89d7c'} />);
  }

  return (
    <svg className={className} viewBox="0 0 160 100" shapeRendering="crispEdges" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect width="160" height="100" fill="#141b18" />
      <rect width="160" height="10" fill="#2c3b33" />
      <rect x="4" y="3" width="4" height="4" fill={accent} />
      <rect x="10" y="3" width="4" height="4" fill="#557061" />
      <rect x="40" y="3" width="80" height="4" fill="#1b2420" />
      {blocks}
    </svg>
  );
});
