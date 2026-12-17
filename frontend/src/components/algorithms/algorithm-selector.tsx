"use client";

export const algorithmOptions = [
  {
    name: "Random",
    category: "Static",
  },
  {
    name: "Lowest Cost",
    category: "Static",
  },
  {
    name: "Highest Approval",
    category: "Static",
  },
  {
    name: "Expected Value",
    category: "Static",
  },
  {
    name: "Lifetime Average",
    category: "Adaptive",
  },
  {
    name: "Original Sliding Window",
    category: "Adaptive",
  },
  {
    name: "Optimized Sliding Window",
    category: "Adaptive",
  },
];

type AlgorithmSelectorProps = {
  selected: string;
  onSelect: (algorithm: string) => void;
};

export default function AlgorithmSelector({
  selected,
  onSelect,
}: AlgorithmSelectorProps) {
  return (
    <section className="min-w-0 rounded-md border border-slate-200 bg-white p-4">
      <h2 className="text-base font-semibold text-slate-900">
        Routing strategies
      </h2>

      <div className="mt-4 space-y-4">
        {["Static", "Adaptive"].map((category) => (
          <div key={category}>
            <h3 className="mb-2 px-3 text-xs font-medium text-slate-600">
              {category} strategies
            </h3>

            <div className="space-y-0.5">
              {algorithmOptions
                .filter(
                  (algorithm) =>
                    algorithm.category === category
                )
                .map((algorithm) => (
                  <button
                    key={algorithm.name}
                    onClick={() => onSelect(algorithm.name)}
                    aria-pressed={selected === algorithm.name}
                    className={`w-full border-l-2 px-3 py-2 text-left text-[13px] transition-colors ${
                      selected === algorithm.name
                        ? "border-[#3158d4] bg-[#edf2ff] font-medium text-[#3158d4]"
                        : "border-transparent text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {algorithm.name}
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
