import { useId } from "react";

export type Colors = Record<"copper" | "highlight" | "orange" | "espresso", string>;

const layers = [
  "w-[443px] h-[121px] -translate-x-1/2 -translate-y-1/2",
  "w-[443px] h-[121px] -translate-x-1/2 -translate-y-1/2 rotate-[164.971deg]",
  "w-[443px] h-[121px] -translate-x-[53%] -translate-y-[53%] rotate-[-11.61deg]",
  "w-[756px] h-[207px] -translate-x-1/2 -translate-y-[57%] rotate-[-179.012deg]",
  "w-[756px] h-[207px] -translate-x-[57%] -translate-y-1/2 rotate-[-29.722deg]",
  "w-[756px] h-[207px] -translate-x-[62%] -translate-y-[24%] rotate-[160.227deg]",
  "w-[756px] h-[207px] -translate-x-[67%] -translate-y-[29%] rotate-180",
];

export function Liquid({ colors }: { colors: Colors }) {
  const gradientId = useId();
  const stops = [
    { offset: 0, stopColor: colors.copper },
    { offset: 0.188423, stopColor: colors.highlight },
    { offset: 0.260417, stopColor: colors.orange },
    { offset: 0.328792, stopColor: colors.copper },
    { offset: 0.328892, stopColor: colors.espresso },
    { offset: 0.328992, stopColor: colors.copper },
    { offset: 0.442708, stopColor: colors.copper },
    { offset: 0.537556, stopColor: colors.orange },
    { offset: 0.631738, stopColor: colors.copper },
    { offset: 0.725645, stopColor: colors.copper },
    { offset: 0.817779, stopColor: colors.orange },
    { offset: 0.84375, stopColor: colors.copper },
    { offset: 0.90569, stopColor: colors.copper },
    { offset: 1, stopColor: colors.espresso },
  ];

  return (
    <span aria-hidden className="absolute inset-0 motion-safe:animate-[liquid-drift_10s_ease-in-out_infinite_alternate]">
      <svg className="absolute size-0">
        <defs>
          <radialGradient
            id={gradientId}
            cx="0"
            cy="0"
            r="1"
            gradientUnits="userSpaceOnUse"
            gradientTransform="translate(287.5 280) rotate(-29.0546) scale(689.807 1000)"
          >
            {stops.map(({ offset, stopColor }) => <stop key={offset} offset={offset} stopColor={stopColor} />)}
          </radialGradient>
        </defs>
      </svg>

      {layers.map((layer) => (
        <span key={layer} className={`absolute top-1/2 left-1/2 ${layer}`}>
          <svg className="h-full w-full" viewBox="0 0 1030 280">
            <rect width="1030" height="280" rx="140" fill={`url(#${gradientId})`} />
          </svg>
        </span>
      ))}
    </span>
  );
}
