import pandas as pd

from app.engine.research import load_research_data
from app.engine.simulator import run_simulation
from app.engine.metrics import calculate_metrics


benchmarks = load_research_data("benchmarks")

differences = []

for _, row in benchmarks.iterrows():

    results = run_simulation(
        algorithm=row["algorithm"],
        scenario=row["scenario"],
        n=1000,
        seed=int(row["seed"]),
        use_research_data=True
    )

    metrics = calculate_metrics(results)

    differences.append({
        "algorithm": row["algorithm"],
        "scenario": row["scenario"],
        "seed": row["seed"],

        "profit_difference": round(
            abs(metrics["total_profit"] - row["profit"]), 6
        ),

        "fee_difference": round(
            abs(metrics["total_fees"] - row["fees"]), 6
        ),

        "approval_difference": round(
            abs(metrics["approval_rate"] - row["approval_rate"]), 6
        ),

        "latency_difference": round(
            abs(metrics["average_latency"] - row["latency"]), 6
        )
    })


df = pd.DataFrame(differences)

columns = [
    "profit_difference",
    "fee_difference",
    "approval_difference",
    "latency_difference"
]

print("\nMAXIMUM DIFFERENCES")
print(df[columns].max())

print("\nAVERAGE DIFFERENCES")
print(df[columns].mean())

print("\nMAXIMUM DIFFERENCES BY ALGORITHM")
print(df.groupby("algorithm")[columns].max().to_string())

print("\nFINANCIAL DIFFERENCE DISTRIBUTION")

for tolerance in [0.01, 0.05, 0.10, 1.00]:

    matched = (
        (df["profit_difference"] <= tolerance)
        & (df["fee_difference"] <= tolerance)
        & (df["approval_difference"] <= 0.005001)
        & (df["latency_difference"] <= 0.005001)
    ).sum()

    print(f"Within ${tolerance:.2f}: {matched}/3500")

print("\nAPPROVAL MISMATCHES")
print((df["approval_difference"] > 0.005001).sum())

print("\nLATENCY MISMATCHES")
print((df["latency_difference"] > 0.005001).sum())

df.to_csv("research_diagnostics.csv", index=False)

print("\nDiagnostics saved.")