interface ProgressBarProps {
  value: number;
  max?: number;
  className?: string;
}

export default function ProgressBar({
  value,
  max = 100,
  className = "",
}: ProgressBarProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  return (
    <div
      className={`w-full h-1.5 bg-gray-200/70 rounded-full overflow-hidden ${className}`}
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full bg-[#5B67F1]/70 rounded-full transition-all duration-300 ease-out"
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
}
