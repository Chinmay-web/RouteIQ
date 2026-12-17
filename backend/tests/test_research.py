import pytest

from fastapi.testclient import TestClient

from app.main import app
from app.engine.research import load_research_data


client = TestClient(app)


EXPECTED_ROWS = {
    "transactions": 1000,
    "benchmarks": 3500,
    "algorithms": 7,
    "scenarios": 5,
    "adaptive_significance": 10,
    "static_significance": 20,
    "hyperparameters": 25,
    "validation": 300
}


@pytest.mark.parametrize("dataset", EXPECTED_ROWS)
def test_research_data(dataset):

    df = load_research_data(dataset)

    assert len(df) == EXPECTED_ROWS[dataset]


@pytest.mark.parametrize("dataset", EXPECTED_ROWS)
def test_research_endpoint(dataset):

    response = client.get(f"/research/{dataset}")

    assert response.status_code == 200

    data = response.json()

    assert data["dataset"] == dataset
    assert data["total_rows"] == EXPECTED_ROWS[dataset]
    assert len(data["records"]) == EXPECTED_ROWS[dataset]


def test_research_metadata():

    response = client.get("/research")

    assert response.status_code == 200
    assert len(response.json()["datasets"]) == 8


def test_invalid_dataset():

    response = client.get("/research/invalid")

    assert response.status_code == 404


def test_invalid_research_file():

    with pytest.raises(ValueError):
        load_research_data("invalid")


def test_benchmark_coverage():

    df = load_research_data("benchmarks")

    assert df["algorithm"].nunique() == 7
    assert df["scenario"].nunique() == 5
    assert df["seed"].nunique() == 100

    counts = df.groupby(
        ["algorithm", "scenario", "seed"]
    ).size()

    assert len(counts) == 3500
    assert (counts == 1).all()