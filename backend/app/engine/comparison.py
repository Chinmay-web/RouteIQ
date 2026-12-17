from app.engine.simulator import run_simulation
from app.engine.metrics import (
    calculate_metrics,
    calculate_processor_metrics
)


def compare_algorithms(
    algorithms: list,
    scenario: str,
    n: int = 1000,
    seed: int = 42
) -> list:

    comparison = []

    for algorithm in dict.fromkeys(algorithms):

        results = run_simulation(
            algorithm=algorithm,
            scenario=scenario,
            n=n,
            seed=seed
        )

        comparison.append({
            "algorithm": algorithm,
            "metrics": calculate_metrics(results),
            "processor_metrics": calculate_processor_metrics(results)
        })

    comparison.sort(
        key=lambda x: x["metrics"]["total_profit"],
        reverse=True
    )

    for rank, result in enumerate(comparison, start=1):
        result["rank"] = rank

    return comparison