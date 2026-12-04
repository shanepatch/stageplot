// The more detailed instrument icons: drum kit, guitar and bass.
// Same rules as shapes.tsx: top-down, outlines only, drawn inside a w x h
// footprint centred on 0,0, front (+y) towards the audience.

import type { ReactElement } from 'react';

/** A drum: shell plus hoop, seen from above. */
const drum = (cx: number, cy: number, r: number, key: string) => (
  <g key={key}>
    <circle cx={cx} cy={cy} r={r} />
    <circle cx={cx} cy={cy} r={r * 0.86} />
  </g>
);

/** A cymbal: thin disc with its bell, seen from above. */
const cymbal = (cx: number, cy: number, r: number, key: string) => (
  <g key={key}>
    <circle cx={cx} cy={cy} r={r} />
    <circle cx={cx} cy={cy} r={r * 0.2} />
  </g>
);

/**
 * Four-piece kit, one up one down, from above. The drummer sits at the back
 * (top of the plot) facing the audience, so the drummer's LEFT is on the
 * plot's RIGHT:
 *  - drummer's left (plot right): hi-hat, snare, crash
 *  - centre: kick out front, rack tom on top of it
 *  - drummer's right (plot left): floor tom, ride, crash
 */
export function drumKit(w: number, h: number): ReactElement {
  // Laid out in metres for the default 1.6 x 1.4 m footprint (real drum and
  // cymbal sizes), then scaled to whatever footprint the item has.
  const X = (m: number) => (m / 1.6) * w;
  const Y = (m: number) => (m / 1.4) * h;
  const R = (m: number) => (m / 1.4) * Math.min(w, h);
  return (
    <>
      {/* Throne */}
      <circle cx={0} cy={Y(-0.5)} r={R(0.16)} />
      {/* Kick pedal */}
      <rect x={X(-0.035)} y={Y(-0.28)} width={X(0.07)} height={Y(0.13)} />
      {/* Kick (22"): a shell on its side reads as a rectangle from above, hoops at each end */}
      <rect x={X(-0.28)} y={Y(-0.15)} width={X(0.56)} height={Y(0.45)} rx={R(0.02)} />
      <line x1={X(-0.28)} y1={Y(-0.1)} x2={X(0.28)} y2={Y(-0.1)} />
      <line x1={X(-0.28)} y1={Y(0.25)} x2={X(0.28)} y2={Y(0.25)} />
      {drum(X(0.3), Y(-0.25), R(0.18), 'snare')}
      {drum(X(0.12), Y(0.05), R(0.15), 'rack-tom')}
      {drum(X(-0.42), Y(-0.2), R(0.2), 'floor-tom')}
      {cymbal(X(0.62), Y(-0.38), R(0.16), 'hi-hat')}
      {cymbal(X(0.52), Y(0.32), R(0.2), 'crash-left')}
      {cymbal(X(-0.08), Y(0.5), R(0.19), 'crash-right')}
      {cymbal(X(-0.52), Y(0.25), R(0.25), 'ride')}
    </>
  );
}

interface GuitarShape {
  /** Share of the length taken by the body (the rest is neck and headstock). */
  body: number;
  /** Share of the length taken by the headstock. */
  head: number;
  /** Neck width as a share of the height. */
  neck: number;
  frets: number;
  tuners: number;
  pickups: number;
}

/**
 * A solid-body guitar lying flat, body on the left, headstock on the right.
 * Offset double-cutaway outline (the shape most people picture), with
 * pickups, bridge, fret lines and a six-in-line or 2+2 headstock.
 */
function solidBody(w: number, h: number, g: GuitarShape): ReactElement {
  const left = -w / 2;
  const bodyLen = w * g.body;
  // Body outline in body units: bx 0..1 along the guitar, by -0.5..0.5 across.
  const B = (bx: number, by: number) => `${left + bx * bodyLen} ${by * h}`;
  const outline = [
    `M ${B(0.97, -0.13)}`,
    `C ${B(1.02, -0.22)} ${B(1.06, -0.44)} ${B(0.93, -0.46)}`, // upper horn
    `C ${B(0.82, -0.48)} ${B(0.74, -0.33)} ${B(0.62, -0.33)}`, // waist
    `C ${B(0.48, -0.34)} ${B(0.36, -0.5)} ${B(0.18, -0.49)}`, // upper bout
    `C ${B(-0.02, -0.47)} ${B(-0.02, 0.47)} ${B(0.18, 0.49)}`, // round end
    `C ${B(0.36, 0.5)} ${B(0.48, 0.36)} ${B(0.62, 0.35)}`, // lower bout
    `C ${B(0.74, 0.34)} ${B(0.8, 0.44)} ${B(0.88, 0.43)}`, // lower horn
    `C ${B(0.97, 0.41)} ${B(1.0, 0.24)} ${B(0.97, 0.13)}`,
    'Z',
  ].join(' ');

  const neckStart = left + bodyLen * 0.9; // neck sits into the body
  const headStart = w / 2 - w * g.head;
  const nw = h * g.neck;

  // Real fret spacing: fret n sits at scale x (1 - 2^(-n/12)) from the nut,
  // so they get closer together towards the body.
  const nut = headStart;
  const bridge = left + bodyLen * 0.3;
  const scale = nut - bridge;
  const neckEnd = left + bodyLen * 0.95;
  const frets = [];
  for (let i = 1; i <= g.frets; i++) {
    const fx = nut - scale * (1 - Math.pow(2, -i / 12));
    if (fx > neckEnd) frets.push(<line key={i} x1={fx} y1={-nw / 2} x2={fx} y2={nw / 2} />);
  }

  const pickups = [];
  for (let i = 0; i < g.pickups; i++) {
    const px = left + bodyLen * (0.5 + i * 0.13);
    pickups.push(<rect key={i} x={px - w * 0.012} y={-h * 0.15} width={w * 0.024} height={h * 0.3} rx={w * 0.006} />);
  }

  // Headstock: flares slightly away from the nut, tuners along the top
  // edge (six-in-line) or split 2+2 (bass).
  const headLen = w * g.head;
  const head = `M ${headStart} ${-nw / 2}
    L ${headStart + headLen * 0.35} ${-h * 0.2}
    L ${w / 2} ${-h * 0.22}
    L ${w / 2} ${h * 0.05}
    L ${headStart + headLen * 0.3} ${nw / 2} Z`;
  const tuners = [];
  const perSide = g.tuners === 6 ? 6 : g.tuners / 2;
  for (let i = 0; i < perSide; i++) {
    const tx = headStart + headLen * (0.3 + (0.62 * (i + 0.5)) / perSide);
    tuners.push(<circle key={`t${i}`} cx={tx} cy={-h * 0.27} r={Math.min(h * 0.035, (headLen * 0.62) / perSide / 2.6)} />);
    if (g.tuners !== 6) tuners.push(<circle key={`b${i}`} cx={tx} cy={h * 0.1} r={h * 0.04} />);
  }

  return (
    <>
      <path d={outline} />
      {pickups}
      {/* Bridge */}
      <rect x={left + bodyLen * 0.3} y={-h * 0.13} width={w * 0.02} height={h * 0.26} />
      {/* Neck and frets */}
      <rect x={neckStart} y={-nw / 2} width={headStart - neckStart} height={nw} />
      {frets}
      <path d={head} />
      {tuners}
    </>
  );
}

export const electricGuitar = (w: number, h: number) =>
  solidBody(w, h, { body: 0.42, head: 0.19, neck: 0.15, frets: 21, tuners: 6, pickups: 3 });

export const electricBass = (w: number, h: number) =>
  solidBody(w, h, { body: 0.36, head: 0.15, neck: 0.13, frets: 20, tuners: 4, pickups: 2 });
