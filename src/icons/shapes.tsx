// Top-down outline icons, one per item type.
//
// House style (SPEC §5): everything seen from above, one line weight, no fill,
// no shading. Each icon draws inside its item's footprint, centred on 0,0,
// from -w/2..w/2 across and -h/2..h/2 deep. +y is the item's front, which
// faces the audience when rotation is 0. Icons stretch with the footprint, so
// they're drawn from fractions of w and h rather than fixed sizes.

import type { ReactElement } from 'react';
import type { ItemType } from '../model/types';

type Draw = (w: number, h: number) => ReactElement;

const box = (w: number, h: number, r = 0) => <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} />;

/** Small dot drawn as a circle outline (no fill, per house style). */
const knob = (x: number, y: number, r: number) => <circle cx={x} cy={y} r={r} />;

const ICONS: Record<ItemType, Draw> = {
  // A drum kit from above: kick in the middle, toms and cymbals around it,
  // throne at the back.
  'drum-kit': (w, h) => {
    const s = Math.min(w, h);
    return (
      <>
        <rect x={-w * 0.12} y={-h * 0.05} width={w * 0.24} height={h * 0.32} rx={s * 0.02} />
        <circle cx={-w * 0.24} cy={h * 0.12} r={s * 0.12} />
        <circle cx={-w * 0.4} cy={-h * 0.02} r={s * 0.09} />
        <circle cx={-w * 0.1} cy={-h * 0.22} r={s * 0.09} />
        <circle cx={w * 0.12} cy={-h * 0.22} r={s * 0.09} />
        <circle cx={w * 0.3} cy={h * 0.12} r={s * 0.14} />
        <circle cx={-w * 0.34} cy={-h * 0.32} r={s * 0.13} />
        <circle cx={w * 0.34} cy={-h * 0.28} r={s * 0.15} />
        <circle cx={0} cy={-h * 0.42} r={s * 0.07} />
      </>
    );
  },
  // Pad with a 3 x 3 grid of pads.
  'sample-pad': (w, h) => {
    const pads = [];
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 3; c++)
        pads.push(<rect key={`${r}${c}`} x={-w * 0.4 + c * w * 0.28} y={-h * 0.38 + r * h * 0.27} width={w * 0.22} height={h * 0.2} />);
    return (
      <>
        {box(w, h, Math.min(w, h) * 0.08)}
        {pads}
      </>
    );
  },
  // Guitar lying flat: body on the left, neck and headstock to the right.
  guitar: (w, h) => (
    <>
      <path
        d={`M ${-w * 0.08} ${-h * 0.18}
            C ${-w * 0.14} ${-h * 0.5}, ${-w * 0.5} ${-h * 0.5}, ${-w * 0.5} 0
            C ${-w * 0.5} ${h * 0.5}, ${-w * 0.14} ${h * 0.5}, ${-w * 0.08} ${h * 0.18} Z`}
      />
      <rect x={-w * 0.08} y={-h * 0.07} width={w * 0.44} height={h * 0.14} />
      <rect x={w * 0.36} y={-h * 0.12} width={w * 0.14} height={h * 0.24} />
      <circle cx={-w * 0.28} cy={0} r={Math.min(w, h) * 0.08} />
    </>
  ),
  // Bass: like the guitar but a longer neck.
  bass: (w, h) => (
    <>
      <path
        d={`M ${-w * 0.18} ${-h * 0.18}
            C ${-w * 0.22} ${-h * 0.5}, ${-w * 0.5} ${-h * 0.5}, ${-w * 0.5} 0
            C ${-w * 0.5} ${h * 0.5}, ${-w * 0.22} ${h * 0.5}, ${-w * 0.18} ${h * 0.18} Z`}
      />
      <rect x={-w * 0.18} y={-h * 0.06} width={w * 0.56} height={h * 0.12} />
      <rect x={w * 0.38} y={-h * 0.11} width={w * 0.12} height={h * 0.22} />
    </>
  ),
  // Combo amp from above: cabinet, carry handle, front edge doubled.
  'guitar-amp': (w, h) => (
    <>
      {box(w, h)}
      <line x1={-w * 0.46} y1={h * 0.3} x2={w * 0.46} y2={h * 0.3} />
      <rect x={-w * 0.15} y={-h * 0.12} width={w * 0.3} height={h * 0.18} rx={h * 0.08} />
    </>
  ),
  // Bass head on a cab: cab outline with the head as an inner box.
  'bass-amp': (w, h) => (
    <>
      {box(w, h)}
      <line x1={-w * 0.46} y1={h * 0.38} x2={w * 0.46} y2={h * 0.38} />
      <rect x={-w * 0.38} y={-h * 0.36} width={w * 0.76} height={h * 0.5} />
      <rect x={-w * 0.12} y={-h * 0.2} width={w * 0.24} height={h * 0.14} rx={h * 0.06} />
    </>
  ),
  // Board with pedals; footswitches along the front.
  'pedal-board': (w, h) => (
    <>
      {box(w, h, Math.min(w, h) * 0.06)}
      {[-0.33, -0.1, 0.13, 0.33].map((x, i) => (
        <g key={i}>
          <rect x={w * (x - 0.08)} y={-h * 0.36} width={w * 0.16} height={h * 0.62} />
          {knob(w * x, h * 0.12, Math.min(w, h) * 0.05)}
        </g>
      ))}
    </>
  ),
  // Keyboard: keys along the front half.
  keyboard: (w, h) => {
    const keys = [];
    const n = 14;
    for (let i = 1; i < n; i++) {
      const x = -w * 0.46 + (i * w * 0.92) / n;
      keys.push(<line key={i} x1={x} y1={0} x2={x} y2={h * 0.42} />);
    }
    return (
      <>
        {box(w, h)}
        <rect x={-w * 0.46} y={0} width={w * 0.92} height={h * 0.42} />
        {keys}
      </>
    );
  },

  // Vocal mic on a boom stand: round base, boom arm, mic head towards the front.
  'vocal-mic': (w, h) => {
    const s = Math.min(w, h);
    return (
      <>
        <circle cx={0} cy={-h * 0.12} r={s * 0.32} />
        <line x1={0} y1={-h * 0.12} x2={0} y2={h * 0.32} />
        <circle cx={0} cy={h * 0.38} r={s * 0.1} />
      </>
    );
  },
  // Instrument mic: short stand, mic angled in.
  'instrument-mic': (w, h) => {
    const s = Math.min(w, h);
    return (
      <>
        <circle cx={-w * 0.15} cy={-h * 0.15} r={s * 0.22} />
        <line x1={-w * 0.15} y1={-h * 0.15} x2={w * 0.25} y2={h * 0.25} />
        <rect x={w * 0.18} y={h * 0.18} width={s * 0.22} height={s * 0.22} transform={`rotate(45 ${w * 0.29} ${h * 0.29})`} />
      </>
    );
  },
  // DI box: small box with in and out jacks.
  'di-box': (w, h) => (
    <>
      {box(w, h, Math.min(w, h) * 0.1)}
      {knob(-w * 0.22, 0, Math.min(w, h) * 0.18)}
      {knob(w * 0.22, 0, Math.min(w, h) * 0.18)}
    </>
  ),
  // Wireless receiver: box with two antennas out the back.
  'wireless-receiver': (w, h) => (
    <>
      <rect x={-w / 2} y={-h * 0.2} width={w} height={h * 0.7} />
      <line x1={-w * 0.38} y1={-h * 0.2} x2={-w * 0.46} y2={-h / 2} />
      <line x1={w * 0.38} y1={-h * 0.2} x2={w * 0.46} y2={-h / 2} />
      <rect x={-w * 0.3} y={h * 0.02} width={w * 0.34} height={h * 0.22} />
      {knob(w * 0.25, h * 0.13, Math.min(w, h) * 0.08)}
    </>
  ),

  // Mixer: channel strips with faders along the front.
  mixer: (w, h) => {
    const strips = [];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x = -w * 0.42 + (i + 0.5) * ((w * 0.84) / n);
      strips.push(
        <g key={i}>
          <line x1={x} y1={0} x2={x} y2={h * 0.38} />
          {knob(x, -h * 0.2, Math.min(w, h) * 0.04)}
        </g>,
      );
    }
    return (
      <>
        {box(w, h, Math.min(w, h) * 0.04)}
        {strips}
      </>
    );
  },
  // Laptop open: screen at the back, keyboard at the front.
  laptop: (w, h) => (
    <>
      <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.42} />
      <rect x={-w / 2} y={-h * 0.04} width={w} height={h * 0.54} rx={Math.min(w, h) * 0.04} />
      <rect x={-w * 0.15} y={h * 0.26} width={w * 0.3} height={h * 0.16} />
    </>
  ),

  // Wedge from above: the sloped face is a line across, angled back.
  wedge: (w, h) => (
    <>
      <path d={`M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2} L ${w * 0.42} ${h / 2} L ${-w * 0.42} ${h / 2} Z`} />
      <line x1={-w * 0.46} y1={-h * 0.05} x2={w * 0.46} y2={-h * 0.05} />
    </>
  ),
  // PA top: cabinet with the horn flare at the front.
  'pa-speaker': (w, h) => (
    <>
      {box(w, h)}
      <path d={`M ${-w * 0.08} ${h * 0.05} L ${-w * 0.3} ${h * 0.5} M ${w * 0.08} ${h * 0.05} L ${w * 0.3} ${h * 0.5}`} />
      <line x1={-w * 0.08} y1={h * 0.05} x2={w * 0.08} y2={h * 0.05} />
    </>
  ),
  // Sub: a big box with a double front edge.
  sub: (w, h) => (
    <>
      {box(w, h)}
      <rect x={-w * 0.4} y={-h * 0.4} width={w * 0.8} height={h * 0.8} />
      <line x1={-w * 0.4} y1={h * 0.28} x2={w * 0.4} y2={h * 0.28} />
    </>
  ),
  // IEM transmitter: box, one antenna.
  'iem-transmitter': (w, h) => (
    <>
      <rect x={-w / 2} y={-h * 0.2} width={w} height={h * 0.7} />
      <line x1={w * 0.35} y1={-h * 0.2} x2={w * 0.42} y2={-h / 2} />
      {knob(-w * 0.2, h * 0.15, Math.min(w, h) * 0.12)}
    </>
  ),
  // Headphone amp: small box with a volume knob and jack.
  'headphone-amp': (w, h) => (
    <>
      {box(w, h, Math.min(w, h) * 0.1)}
      {knob(-w * 0.2, 0, Math.min(w, h) * 0.22)}
      {knob(w * 0.25, h * 0.1, Math.min(w, h) * 0.1)}
    </>
  ),

  // Riser: platform with a cross, the usual drawing convention for a raised deck.
  riser: (w, h) => (
    <>
      {box(w, h)}
      <line x1={-w / 2} y1={-h / 2} x2={w / 2} y2={h / 2} />
      <line x1={w / 2} y1={-h / 2} x2={-w / 2} y2={h / 2} />
    </>
  ),
  // Stage box: rows of XLR sockets.
  'stage-box': (w, h) => {
    const sockets = [];
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 4; c++)
        sockets.push(<g key={`${r}${c}`}>{knob(-w * 0.3 + c * w * 0.2, -h * 0.15 + r * h * 0.35, Math.min(w, h) * 0.08)}</g>);
    return (
      <>
        {box(w, h, Math.min(w, h) * 0.06)}
        {sockets}
      </>
    );
  },
  // Cable run: a line with plugs at each end.
  'cable-run': (w, h) => (
    <>
      <line x1={-w * 0.45} y1={0} x2={w * 0.45} y2={0} />
      <rect x={-w / 2} y={-h / 2} width={w * 0.05} height={h} />
      <rect x={w * 0.45} y={-h / 2} width={w * 0.05} height={h} />
    </>
  ),
  // Converter: small box with an arrow through it.
  converter: (w, h) => (
    <>
      {box(w, h, Math.min(w, h) * 0.1)}
      <path d={`M ${-w * 0.3} 0 L ${w * 0.3} 0 M ${w * 0.12} ${-h * 0.2} L ${w * 0.3} 0 L ${w * 0.12} ${h * 0.2}`} />
    </>
  ),
};

/** The icon for an item type, sized to a w x h footprint centred on 0,0. */
export function ItemIcon({ type, w, h }: { type: ItemType; w: number; h: number }) {
  return <g className="icon">{ICONS[type](w, h)}</g>;
}

/** A standalone small preview, for the palette. */
export function IconPreview({ type, w, h, size = 36 }: { type: ItemType; w: number; h: number; size?: number }) {
  const pad = Math.max(w, h) * 0.08;
  return (
    <svg
      className="icon-preview"
      width={size}
      height={size}
      viewBox={`${-w / 2 - pad} ${-h / 2 - pad} ${w + pad * 2} ${h + pad * 2}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <ItemIcon type={type} w={w} h={h} />
    </svg>
  );
}

export const ICON_TYPES = Object.keys(ICONS) as ItemType[];
