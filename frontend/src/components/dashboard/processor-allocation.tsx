type ProcessorMetrics = {
  total_transactions: number;
  approval_rate: number | null;
  routing_share: number;
};

type ProcessorAllocationProps = {
  processorMetrics: Record<string, ProcessorMetrics>;
};

const colors: Record<string, string> = {
  A: "#3158d4",
  B: "#64748b",
  C: "#a3b5cf",
};

export default function ProcessorAllocation({
  processorMetrics,
}: ProcessorAllocationProps) {
  const processors = Object.entries(processorMetrics).sort(([a], [b]) => a.localeCompare(b));

  return (
    <section className="min-w-0 rounded-md bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">
        Processor allocation
      </h2>

      <div className="mt-5 flex h-4 overflow-hidden rounded-sm">
        {processors.map(([processor, metrics]) => (
          <div
            key={processor}
            style={{
              width: `${metrics.routing_share}%`,
              backgroundColor: colors[processor],
            }}
            title={`Processor ${processor}: ${metrics.routing_share}%`}
          />
        ))}
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs text-slate-600">
            <tr>
              <th scope="col" className="pb-3 font-medium">Processor</th>
              <th scope="col" className="pb-3 text-right font-medium">Share</th>
              <th scope="col" className="pb-3 text-right font-medium">Approval</th>
            </tr>
          </thead>

          <tbody>
            {processors.map(([processor, metrics]) => (
              <tr key={processor}>
                <td className="py-2.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{
                        backgroundColor: colors[processor],
                      }}
                    />

                    <span className="font-medium text-slate-700">
                      Processor {processor}
                    </span>
                  </div>
                </td>

                <td className="py-2.5 text-right tabular-nums text-slate-700">
                  {metrics.routing_share.toFixed(1)}%
                </td>

                <td className="py-2.5 text-right tabular-nums text-slate-700">
                  {metrics.approval_rate === null
  ? "—"
  : `${metrics.approval_rate.toFixed(2)}%`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
