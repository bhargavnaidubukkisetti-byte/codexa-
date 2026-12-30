import { ReactNode } from 'react';

interface CircularProgressProps {
  value: number; // 0..200+ (ring fills cleanly up to 100%, shows extra glow above 100%)
  size?: number;
  strokeWidth?: number;
  color?: string;
  children?: ReactNode;
  className?: string;
}

export function CircularProgress({
  value,
  size = 176,
  strokeWidth = 10,
  color = '#6366F1',
  children,
  className = '',
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedForRing = Math.max(0, Math.min(100, value));
  const strokeDashoffset = circumference * (1 - clampedForRing / 100);
  const overflowRatio = value > 100 ? Math.min(100, value - 100) : 0;
  const innerRadius = radius - strokeWidth - 2;
  const innerCircumference = 2 * Math.PI * innerRadius;
  const innerOffset = innerCircumference * (1 - overflowRatio / 100);

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-800"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{
            transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1), stroke 300ms ease',
          }}
        />
        {overflowRatio > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={innerRadius}
            fill="none"
            stroke="#8B5CF6"
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={innerCircumference}
            strokeDashoffset={innerOffset}
            opacity={0.75}
            style={{
              transition: 'stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        {children}
      </div>
    </div>
  );
}
