interface MetricCardProps {
  label: string;
  value: string;
  description?: string;
}

export default function MetricCard({
  label,
  value,
  description,
}: MetricCardProps) {
  return (
    <div className="min-w-0 bg-white px-5 py-4">
      <p className="text-[13px] font-medium text-slate-600">
        {label}
      </p>

      <p className="mt-2 break-words text-[clamp(1.35rem,2vw,1.875rem)] leading-tight font-semibold tabular-nums text-slate-900">
        {value}
      </p>

      {description && (
        <p className="mt-2 text-[12px] leading-relaxed text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
}
