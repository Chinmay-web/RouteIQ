import numpy as np

from app.engine.research import load_research_data
from app.engine.simulator import run_simulation
from app.engine.metrics import calculate_metrics


benchmarks = load_research_data("benchmarks")

matched = 0
mismatched = 0

for _, row in benchmarks.iterrows():

    results = run_simulation(
        algorithm=row["algorithm"],
        scenario=row["scenario"],
        n=1000,
        seed=int(row["seed"]),
        use_research_data=True
    )

    metrics = calculate_metrics(results)

    comparisons = [
        (metrics["total_profit"], row["profit"]),
        (metrics["approval_rate"], row["approval_rate"]),
        (metrics["total_fees"], row["fees"]),
        (metrics["average_latency"], row["latency"])
    ]

    matches = all(
        np.isclose(actual, expected, atol=0.005001, rtol=0)
        for actual, expected in comparisons
    )

    if matches:
        matched += 1
    else:
        mismatched += 1

        if mismatched <= 5:
            print(
                "Mismatch:",
                row["algorithm"],
                row["scenario"],
                row["seed"]
            )

            print("Backend:", comparisons)


print("\nResearch verification complete")
print("Total experiments:", len(benchmarks))
print("Matched:", matched)
print("Mismatched:", mismatched)
print(
    "Reproduction rate:",
    round(matched / len(benchmarks) * 100, 2),
    "%"
)