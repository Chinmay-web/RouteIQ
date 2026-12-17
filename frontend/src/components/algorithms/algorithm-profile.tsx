import {
  formatCurrency,
  formatPercentage,
  formatLatency,
} from "@/lib/format";

type AlgorithmResult = {
  algorithm: string;
  profit: number;
  approval_rate: number;
  fees: number;
  latency: number;
};

type AlgorithmProfileProps = {
  algorithm: string;
  result?: AlgorithmResult;
};

const profiles: Record<
  string,
  {
    category: string;
    description: string;
    logic: string;
    strengths: string[];
    limitations: string[];
    exploration: string;
    window: string;
  }
> = {
  Random: {
    category: "Static routing",
    description:
      "Distributes transactions randomly across available processors without considering cost or approval probability.",
    logic: "P(processor i) = 1 / N",
    strengths: [
      "Simple and unbiased processor selection",
      "Provides a useful experimental baseline",
    ],
    limitations: [
      "Does not optimize financial contribution",
      "Cannot respond intelligently to processor disruptions",
    ],
    exploration: "Uniform random",
    window: "Not applicable",
  },

  "Lowest Cost": {
    category: "Static routing",
    description:
      "Selects the processor offering the lowest processing fee for each transaction.",
    logic: "Select processor minimizing: amount × fee rate + fixed fee",
    strengths: [
      "Minimizes the quoted processing fee",
      "Simple and predictable routing decisions",
    ],
    limitations: [
      "Ignores differences in approval probability",
      "Lower fees may not maximize contribution",
    ],
    exploration: "None",
    window: "Not applicable",
  },

  "Highest Approval": {
    category: "Static routing",
    description:
      "Routes transactions to the processor with the highest configured initial approval probability.",
    logic: "Select processor maximizing initial approval probability",
    strengths: [
      "Prioritizes successful payment attempts",
      "Effective when approval probabilities remain stable",
    ],
    limitations: [
      "Ignores processing costs",
      "Cannot adapt to deteriorating processor performance",
    ],
    exploration: "None",
    window: "Not applicable",
  },

  "Expected Value": {
    category: "Static routing",
    description:
      "Selects the processor with the highest expected financial contribution using transaction-specific margins, processing fees and initial approval probabilities.",
    logic: "EV = P(approval) × (gross contribution − processing fee)",
    strengths: [
      "Balances approval probability and processing costs",
      "Accounts for individual transaction economics",
    ],
    limitations: [
      "Depends on accurate initial approval probabilities",
      "Does not learn from changing processor conditions",
    ],
    exploration: "None",
    window: "Not applicable",
  },

  "Lifetime Average": {
    category: "Adaptive routing",
    description:
      "Uses an epsilon-greedy multi-armed bandit to estimate processor rewards from all previously observed outcomes.",
    logic: "Q(new) = Q(old) + (reward − Q(old)) / n",
    strengths: [
      "Learns from transaction outcomes",
      "Balances exploration and exploitation",
    ],
    limitations: [
      "Historical observations can delay adaptation",
      "Older rewards retain influence after disruptions",
    ],
    exploration: "10%",
    window: "All observations",
  },

  "Original Sliding Window": {
    category: "Adaptive routing",
    description:
      "Uses an epsilon-greedy bandit with a rolling history of recent rewards for each processor, allowing outdated observations to expire.",
    logic: "Q(processor) = mean of its most recent 50 rewards",
    strengths: [
      "More responsive to changing processor performance",
      "Reduces the influence of outdated observations",
    ],
    limitations: [
      "Exploration can reduce short-term contribution",
      "Recent reward estimates can be noisy",
    ],
    exploration: "10%",
    window: "50 observations",
  },

  "Optimized Sliding Window": {
    category: "Adaptive routing",
    description:
      "A tuned epsilon-greedy sliding-window bandit designed to improve financial contribution under changing processor conditions.",
    logic: "Q(processor) = mean of its most recent 25 rewards",
    strengths: [
      "Highest overall mean contribution in our benchmark",
      "Reduces unnecessary random exploration",
      "Responds to recent changes in processor rewards",
    ],
    limitations: [
      "May underexplore alternative processors",
      "Optimized using synthetic simulation data",
      "Does not outperform every strategy in stable conditions",
    ],
    exploration: "1%",
    window: "25 observations",
  },
};

export default function AlgorithmProfile({
  algorithm,
  result,
}: AlgorithmProfileProps) {
  const profile = profiles[algorithm];

  if (!profile) return null;

  return (
    <section className="min-w-0 rounded-md border border-slate-200 bg-white p-4 sm:p-5">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          {algorithm}
        </h2>

        <p className="mt-1 text-xs text-slate-600">
          {profile.category}
        </p>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600">
          {profile.description}
        </p>
      </div>

      <div className="mt-4 rounded-sm bg-slate-50 p-3">
        <p className="text-xs font-medium text-slate-500">
          Decision logic
        </p>

        <p className="mt-2 text-sm font-medium text-slate-800">
          {profile.logic}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-600">
            Exploration rate
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-900">
            {profile.exploration}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-600">
            Learning window
          </p>

          <p className="mt-1 text-xl font-semibold text-slate-900">
            {profile.window}
          </p>
        </div>
      </div>

      {result && (
        <div className="mt-4 border-t border-slate-200 pt-4">
          <h3 className="text-sm font-semibold text-slate-900">
            Mean benchmark performance
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-4 xl:grid-cols-4">
            {[
              {
                label: "Net contribution",
                value: formatCurrency(result.profit),
              },
              {
                label: "Approval rate",
                value: formatPercentage(result.approval_rate),
              },
              {
                label: "Processing fees",
                value: formatCurrency(result.fees),
              },
              {
                label: "Average latency",
                value: formatLatency(result.latency),
              },
            ].map((metric) => (
              <div key={metric.label}>
                <p className="text-xs text-slate-600">
                  {metric.label}
                </p>

                <p className="mt-1 text-lg font-semibold tabular-nums text-slate-900">
                  {metric.value}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-3 text-xs text-slate-600">
            Based on 500 benchmark runs for this strategy
            across five simulated operating scenarios.
          </p>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-6 border-t border-slate-200 pt-4 md:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Strengths
          </h3>

          <ul className="mt-3 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-slate-600">
            {profile.strengths.map((strength) => (
              <li key={strength}>{strength}</li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Limitations
          </h3>

          <ul className="mt-3 list-disc space-y-1 pl-4 text-[13px] leading-relaxed text-slate-600">
            {profile.limitations.map((limitation) => (
              <li key={limitation}>{limitation}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
