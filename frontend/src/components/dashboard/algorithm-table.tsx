type AlgorithmResult = {
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
};

type AlgorithmTableProps = {
  algorithms: AlgorithmResult[];
};

const currency = (value: number) =>
  value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

export default function AlgorithmTable({
  algorithms,
}: AlgorithmTableProps) {
  const sorted = [...algorithms].sort(
    (a, b) => b.profit - a.profit
  );

  return (
    <section className="min-w-0 rounded-md bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Algorithm performance
        </h2>

        <span className="text-xs text-slate-600">
          3,500 benchmark experiments
        </span>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-b border-slate-200 text-xs text-slate-600">
            <tr>
              <th scope="col" className="py-2.5 pr-6 font-medium">
                Routing strategy
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">
                Net contribution
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">
                Approval rate
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-medium">
                Processing fees
              </th>
              <th scope="col" className="py-2.5 pl-4 text-right font-medium">
                Avg. latency
              </th>
            </tr>
          </thead>

          <tbody>
            {sorted.map((algorithm, index) => (
              <tr
                key={algorithm.algorithm}
                className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
              >
                <td className="py-2.5 pr-6 font-medium text-slate-800">
                  {algorithm.algorithm}
                </td>

                <td
                  className={`px-4 py-2.5 text-right tabular-nums ${
                    index === 0
                      ? "font-semibold text-emerald-700"
                      : "text-slate-700"
                  }`}
                >
                  {currency(algorithm.profit)}
                </td>

                <td className="px-4 py-2.5 text-right tabular-nums text-slate-700">
                  {algorithm.approval_rate.toFixed(2)}%
                </td>

                <td className="px-4 py-2.5 text-right tabular-nums text-slate-700">
                  {currency(algorithm.fees)}
                </td>

                <td className="py-2.5 pl-4 text-right tabular-nums text-slate-700">
                  {algorithm.latency.toFixed(2)} ms
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-xs text-slate-600">
        Mean results across five simulated operating scenarios
        and 100 seeds per scenario.
      </p>
    </section>
  );
}
