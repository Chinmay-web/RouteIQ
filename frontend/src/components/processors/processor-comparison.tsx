import type { ProcessorMetrics } from "@/lib/types";
import {
  formatCurrency,
  formatNumber,
  formatPercentage,
  formatLatency,
} from "@/lib/format";

type ProcessorComparisonProps = {
  processorMetrics: Record<string, ProcessorMetrics>;
};

export default function ProcessorComparison({
  processorMetrics,
}: ProcessorComparisonProps) {
  const processors = Object.entries(processorMetrics).sort(
    ([a], [b]) => a.localeCompare(b)
  );

  const rows = [
    {
      label: "Transaction attempts",
      value: (m: ProcessorMetrics) =>
        formatNumber(m.total_transactions),
    },
    {
      label: "Approved transactions",
      value: (m: ProcessorMetrics) =>
        formatNumber(m.approved_transactions),
    },
    {
      label: "Declined transactions",
      value: (m: ProcessorMetrics) =>
        formatNumber(m.declined_transactions),
    },
    {
      label: "Approval rate",
      value: (m: ProcessorMetrics) =>
        formatPercentage(m.approval_rate),
    },
    {
      label: "Routing share",
      value: (m: ProcessorMetrics) =>
        formatPercentage(m.routing_share),
    },
    {
      label: "Total payment volume",
      value: (m: ProcessorMetrics) =>
        formatCurrency(m.total_volume),
    },
    {
      label: "Approved payment volume",
      value: (m: ProcessorMetrics) =>
        formatCurrency(m.approved_volume),
    },
    {
      label: "Total processing fees",
      value: (m: ProcessorMetrics) =>
        formatCurrency(m.total_fees),
    },
    {
      label: "Net contribution",
      value: (m: ProcessorMetrics) =>
        formatCurrency(m.total_profit),
    },
    {
      label: "Contribution per attempt",
      value: (m: ProcessorMetrics) =>
        formatCurrency(m.average_profit),
    },
    {
      label: "Average fee per approval",
      value: (m: ProcessorMetrics) =>
        m.approved_transactions > 0
          ? formatCurrency(
              m.total_fees / m.approved_transactions
            )
          : "—",
    },
    {
      label: "Average latency",
      value: (m: ProcessorMetrics) =>
        formatLatency(m.average_latency),
    },
  ];

  return (
    <section className="min-w-0 rounded-md bg-white p-5">
      <h2 className="text-base font-semibold text-slate-900">
        Processor comparison
      </h2>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-[13px]">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
            <tr>
              <th scope="col" className="py-2 pl-3 pr-6 font-medium">
                Performance metric
              </th>

              {processors.map(([name]) => (
                <th
                  key={name}
                  scope="col"
                  className="px-5 py-2 text-right font-medium"
                >
                  Processor {name}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
              >
                <th
                  scope="row"
                  className="py-2 pl-3 pr-6 font-normal text-slate-600"
                >
                  {row.label}
                </th>

                {processors.map(([name, metrics]) => (
                  <td
                    key={name}
                    className="px-5 py-2 text-right font-medium tabular-nums text-slate-800"
                  >
                    {row.value(metrics)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Observed performance reflects the selected simulation, not a controlled comparison of identical routed transactions.
        Transaction characteristics and routing decisions may
        differ between processors.
      </p>
    </section>
  );
}
