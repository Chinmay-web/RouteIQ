const methodology = [
  {
    title: "Transaction dataset",
    description:
      "A fixed dataset of 1,000 synthetic transactions with varying amounts, card networks, card types, merchant categories, transaction hours and contribution margins.",
  },
  {
    title: "Processor modeling",
    description:
      "Three simulated payment processors with distinct approval probabilities, percentage-based fees, fixed fees and processing latencies.",
  },
  {
    title: "Controlled experiments",
    description:
      "Shared random approval draws allow routing strategies to be evaluated under equivalent stochastic conditions for each experiment seed.",
  },
  {
    title: "Parameter optimization",
    description:
      "Grid search across five exploration rates and five sliding window sizes, evaluated using 30 random seeds per configuration.",
  },
  {
    title: "Held-out validation",
    description:
      "The selected configuration is evaluated across 100 previously unused random seeds using post-disruption contribution as the primary financial objective.",
  },
  {
    title: "Stress testing",
    description:
      "Seven routing strategies are evaluated across five operating scenarios, with 100 random seeds per strategy and scenario.",
  },
  {
    title: "Financial objective",
    description:
      "Maximize merchant contribution after processing fees while monitoring transaction approval rates, processing costs and latency.",
  },
  {
    title: "Statistical analysis",
    description:
      "Paired t-tests evaluate contribution differences between strategies, with Bonferroni corrections applied within each comparison family.",
  },
];

const limitations = [
  "Transactions and processor outcomes are synthetic rather than collected from live payment networks.",
  "Processor approval probabilities are simplified and do not account for every transaction-specific risk factor.",
  "Processing fees are applied only to approved transactions under the simulation's fee model.",
  "Processor latencies are fixed rather than sampled from real latency distributions.",
  "The adaptive algorithms learn processor-level rewards without contextual transaction segmentation.",
  "Held-out validation uses new random seeds but retains the original transaction dataset and disruption scenario.",
  "The simulation excludes production concerns such as settlement, chargebacks, fraud detection and regulatory compliance.",
];

export default function Methodology() {
  // Recorded results from the historical backend
  // verification, not a live verification request.
  const verifiedExperiments = 3500;
  const mismatches = 0;

  const reproductionRate =
    ((verifiedExperiments - mismatches) /
      verifiedExperiments) *
    100;

  return (
    <div className="space-y-5">
      <section className="bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Research methodology
        </h2>

        <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
          Experimental design and evaluation framework
          used to develop and benchmark RouteIQ&apos;s
          payment routing algorithms.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-2">
          {methodology.map((item) => (
            <div key={item.title}>
              <h3 className="text-sm font-semibold text-slate-900">
                {item.title}
              </h3>

              <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Research reproducibility
        </h2>

        <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
          The modular Python simulation engine was checked against the original research notebook using the exported transactions and historical experiment configurations.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <p className="text-xs text-slate-500">
              Verified benchmark runs
            </p>

            <p className="mt-2 text-[28px] font-semibold tabular-nums text-slate-900">
              {verifiedExperiments.toLocaleString("en-US")}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Mismatched runs
            </p>

            <p className="mt-2 text-[28px] font-semibold tabular-nums text-slate-900">
              {mismatches}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-500">
              Aggregate reproduction rate
            </p>

            <p className="mt-2 text-[28px] font-semibold tabular-nums text-emerald-700">
              {reproductionRate.toFixed(0)}%
            </p>
          </div>
        </div>

        <div
          className="mt-5 h-2 overflow-hidden bg-slate-100"
          role="progressbar"
          aria-label="Historical research reproduction rate"
          aria-valuenow={reproductionRate}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full bg-emerald-600"
            style={{
              width: `${reproductionRate}%`,
            }}
          />
        </div>

        <p className="mt-3 text-xs text-slate-500">
          Historical verification of aggregate contribution, fees, approval and latency within the comparison tolerances. Not a live engine check or a guarantee of transaction-level identity.
        </p>

        <div className="mt-5 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Numerical consistency
          </h3>

          <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
            During verification, differences between
            Python and NumPy rounding behavior produced
            discrepancies in calculated processing fees.
            These differences could propagate through
            adaptive reward updates and alter subsequent
            routing decisions.
          </p>

          <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
            The engine&apos;s fee calculation was aligned
            with the numerical behavior of the original
            notebook. Regression testing was added to
            preserve consistency, resulting in successful
            reproduction of all 3,500 historical
            benchmark experiments.
          </p>
        </div>
      </section>

      <section className="bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Research limitations
        </h2>

        <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
          RouteIQ is an experimental payment routing
          simulator. The following assumptions define
          the scope of its findings.
        </p>

        <ul className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 md:grid-cols-2">
          {limitations.map((limitation) => (
            <li
              key={limitation}
              className="flex items-start gap-3 text-[13px] leading-relaxed text-slate-600"
            >
              <span
                aria-hidden="true"
                className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400"
              />

              <span>{limitation}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 border-t border-slate-200 pt-5 text-xs leading-relaxed text-slate-500">
          Findings should be interpreted within the
          simulated experimental environment and do not
          establish commercial viability or real-world
          payment processing performance.
        </p>
      </section>
    </div>
  );
}
