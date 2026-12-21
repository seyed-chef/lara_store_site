/**
 * Quiet line drawings used as supporting marks. They are static, inherit the
 * text colour and never loop or pulse, so they stay still under reading.
 */

type Props = { className?: string };

/** Sensor grid with one measured point. */
export function SensorSweep({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="46" stroke="currentColor" strokeOpacity="0.22" />
      <circle cx="60" cy="60" r="30" stroke="currentColor" strokeOpacity="0.16" />
      <circle cx="60" cy="60" r="14" stroke="currentColor" strokeOpacity="0.12" />
      <path d="M60 14v92M14 60h92" stroke="currentColor" strokeOpacity="0.1" />
      <path d="M60 60L92 30A46 46 0 0 0 60 14Z" fill="currentColor" fillOpacity="0.14" />
      <circle cx="60" cy="60" r="2.4" fill="currentColor" />
      <circle cx="82" cy="48" r="2" stroke="currentColor" strokeOpacity="0.6" />
    </svg>
  );
}

/** Keyboard grid. */
export function KeycapWave({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 160 96" className={className} fill="none" aria-hidden="true">
      {Array.from({ length: 15 }).map((_, index) => {
        const col = index % 5;
        const row = Math.floor(index / 5);
        return (
          <rect
            key={index}
            x={8 + col * 30}
            y={8 + row * 28}
            width="26"
            height="24"
            rx="4"
            stroke="currentColor"
            strokeOpacity="0.3"
            fill="currentColor"
            fillOpacity={index === 2 ? 0.22 : 0.04}
          />
        );
      })}
    </svg>
  );
}

/** Static level bars for the review summary. */
export function Waveform({ className = "", bars = 22 }: Props & { bars?: number }) {
  const heights = [18, 30, 44, 26, 54, 38, 60, 34, 48, 22, 56, 40, 28, 50, 32, 46, 24, 42, 30, 20, 36, 16];
  return (
    <svg viewBox="0 0 220 80" className={className} fill="none" aria-hidden="true">
      {Array.from({ length: bars }).map((_, index) => {
        const height = heights[index % heights.length];
        const x = 6 + index * ((220 - 12) / bars);
        return (
          <rect
            key={index}
            x={x}
            y={40 - height / 2}
            width="4"
            height={height}
            rx="2"
            fill="currentColor"
            fillOpacity={index % 5 === 0 ? 0.55 : 0.28}
          />
        );
      })}
    </svg>
  );
}

/** Tracking curve on a grid. */
export function AimTrack({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 240 120" className={className} fill="none" aria-hidden="true">
      <path d="M0 40h240M0 80h240M60 0v120M120 0v120M180 0v120" stroke="currentColor" strokeOpacity="0.1" />
      <path
        d="M18 96C54 96 62 34 104 34s42 52 84 52 34-44 34-44"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M18 104C60 104 70 58 112 58s46 34 88 34"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeDasharray="4 5"
        strokeOpacity="0.55"
      />
      <circle cx="222" cy="42" r="3" fill="currentColor" />
    </svg>
  );
}

/** Desk and screen height diagram. */
export function PostureDiagram({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 260 150" className={className} fill="none" aria-hidden="true">
      <path d="M16 118h228" stroke="currentColor" strokeOpacity="0.35" />
      <rect x="150" y="36" width="76" height="48" rx="3" stroke="currentColor" strokeOpacity="0.45" />
      <path d="M188 84v26M170 110h36" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M188 36v-8" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 4" />
      <path d="M40 118v-16h34v-8h26" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="100" cy="94" r="3.2" fill="currentColor" />
      <path d="M118 42h22M118 52h16" stroke="currentColor" strokeOpacity="0.3" />
      <path d="M118 62h26" stroke="currentColor" strokeOpacity="0.5" strokeDasharray="3 4" />
    </svg>
  );
}

/** Latency dial with one filled arc. */
export function LatencyRing({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" aria-hidden="true">
      <circle cx="50" cy="50" r="38" stroke="currentColor" strokeOpacity="0.2" />
      <path
        d="M50 12a38 38 0 0 1 32.9 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="50" cy="50" r="24" stroke="currentColor" strokeOpacity="0.12" />
      <path d="M50 30v20l12 8" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.4" />
    </svg>
  );
}

/** Mark: a centre point inside two rings. */
export function OrbitMark({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 60 60" className={className} fill="none" aria-hidden="true">
      <circle cx="30" cy="30" r="25" stroke="currentColor" strokeOpacity="0.22" />
      <circle cx="30" cy="30" r="16" stroke="currentColor" strokeOpacity="0.14" />
      <circle cx="30" cy="30" r="3.2" fill="currentColor" />
      <circle cx="30" cy="5" r="2" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
}

/** Scroll hint. */
export function ScrollCue({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 24 44" className={className} fill="none" aria-hidden="true">
      <rect x="9" y="2" width="6" height="14" rx="3" stroke="currentColor" strokeOpacity="0.35" />
      <path d="M12 24v12M8 32l4 4 4-4" stroke="currentColor" strokeOpacity="0.4" strokeLinecap="round" />
    </svg>
  );
}
