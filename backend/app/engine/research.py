from pathlib import Path

import pandas as pd


RESEARCH_DIR = (
    Path(__file__).resolve().parents[3] / "research"
)


RESEARCH_FILES = {
    "transactions": "transactions.csv",
    "benchmarks": "benchmark_results.csv",
    "algorithms": "algorithm_summary.csv",
    "scenarios": "scenario_summary.csv",
    "adaptive_significance": "adaptive_significance.csv",
    "static_significance": "static_significance.csv",
    "hyperparameters": "hyperparameter_results.csv",
    "validation": "validation_results.csv"
}


def load_research_data(dataset: str) -> pd.DataFrame:

    if dataset not in RESEARCH_FILES:
        raise ValueError("Invalid research dataset")

    file_path = RESEARCH_DIR / RESEARCH_FILES[dataset]

    if not file_path.is_file():
        raise FileNotFoundError(
            f"Research file not found: {file_path.name}"
        )

    return pd.read_csv(file_path)


def get_research_records(dataset: str) -> list:

    df = load_research_data(dataset)

    df = df.astype(object).where(pd.notna(df), None)

    return df.to_dict(orient="records")


def get_research_metadata() -> dict:

    metadata = {}

    for dataset, filename in RESEARCH_FILES.items():

        df = load_research_data(dataset)

        metadata[dataset] = {
            "filename": filename,
            "rows": len(df),
            "columns": list(df.columns)
        }

    return metadata