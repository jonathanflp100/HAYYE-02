import React from 'react';

export function BotanicalCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M112 8C74 14 42 44 26 84C58 76 92 48 112 8Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.22"
      />
      <path
        d="M112 8C80 34 52 66 20 108"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.25"
        strokeLinecap="round"
      />
      <path
        d="M72 44C54 36 38 38 22 48C34 58 54 60 72 44Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.18"
      />
      <path
        d="M52 72C56 90 68 102 84 110C84 92 72 78 52 72Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.18"
      />
    </svg>
  );
}

export function HayyeLogo({
  light = false,
  size = 'md',
}: {
  light?: boolean;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass =
    size === 'lg' ? 'text-4xl tracking-[0.22em]' : size === 'sm' ? 'text-xl tracking-[0.15em]' : 'text-2xl tracking-[0.16em]';
  const textColor = light ? 'text-[#FBF8F2]' : 'text-[#163A2B]';

  return (
    <span className={`inline-flex items-center gap-2 font-serif-display font-semibold ${sizeClass} ${textColor} whitespace-nowrap`}>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        aria-hidden="true"
        className={size === 'lg' ? 'h-7 w-7' : size === 'sm' ? 'h-4 w-4' : 'h-5 w-5'}
      >
        <path
          d="M14 2C18 8 22 12.5 22 17.5C22 22 18.5 25.5 14 25.5C9.5 25.5 6 22 6 17.5C6 12.5 10 8 14 2Z"
          fill="#C9A35A"
          fillOpacity={light ? '0.95' : '0.9'}
        />
        <path
          d="M14 7.5V24"
          stroke={light ? '#163A2B' : '#FBF8F2'}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
      <span>HAYYE</span>
    </span>
  );
}
