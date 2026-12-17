from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_health():
    response = client.get("/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"


def test_processors():
    response = client.get("/processors")

    assert response.status_code == 200
    assert len(response.json()) == 3


def test_algorithms():
    response = client.get("/algorithms")

    assert response.status_code == 200
    assert len(response.json()) == 7


def test_scenarios():
    response = client.get("/scenarios")

    assert response.status_code == 200
    assert len(response.json()) == 5


def test_simulation_endpoint():
    response = client.post(
        "/simulate",
        json={
            "algorithm": "Optimized Sliding Window",
            "scenario": "permanent_disruption",
            "n": 100,
            "seed": 42
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["metrics"]["total_transactions"] == 100
    assert len(data["transactions"]) == 100
    assert len(data["processor_metrics"]) == 3


def test_oversized_simulation():
    response = client.post(
        "/simulate",
        json={"n": 1000000}
    )

    assert response.status_code == 422


def test_invalid_algorithm():
    response = client.post(
        "/simulate",
        json={"algorithm": "invalid"}
    )

    assert response.status_code == 422


def test_invalid_scenario():
    response = client.post(
        "/simulate",
        json={"scenario": "invalid"}
    )

    assert response.status_code == 422


def test_negative_seed():
    response = client.post(
        "/simulate",
        json={"seed": -1}
    )

    assert response.status_code == 422
def test_comparison_endpoint():
    response = client.post(
        "/compare",
        json={
            "scenario": "permanent_disruption",
            "n": 100,
            "seed": 42
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert len(data["comparison"]) == 7
    assert data["winner"] == data["comparison"][0]["algorithm"]


def test_comparison_ranking():
    response = client.post("/compare", json={"n": 100})

    assert response.status_code == 200

    results = response.json()["comparison"]

    profits = [
        r["metrics"]["total_profit"]
        for r in results
    ]

    assert profits == sorted(profits, reverse=True)

    assert [r["rank"] for r in results] == list(range(1, 8))


def test_selected_algorithms():
    response = client.post(
        "/compare",
        json={
            "algorithms": ["Random", "Lowest Cost"],
            "n": 100
        }
    )

    assert response.status_code == 200
    assert len(response.json()["comparison"]) == 2


def test_duplicate_algorithms():
    response = client.post(
        "/compare",
        json={
            "algorithms": ["Random", "Random"],
            "n": 100
        }
    )

    assert response.status_code == 422


def test_empty_algorithms():
    response = client.post(
        "/compare",
        json={"algorithms": []}
    )

    assert response.status_code == 422


def test_comparison_consistency():
    payload = {
        "scenario": "permanent_disruption",
        "n": 100,
        "seed": 42
    }

    simulation = client.post(
        "/simulate",
        json={
            **payload,
            "algorithm": "Optimized Sliding Window"
        }
    )

    comparison = client.post(
        "/compare",
        json={
            **payload,
            "algorithms": ["Optimized Sliding Window"]
        }
    )

    assert simulation.status_code == 200
    assert comparison.status_code == 200

    assert (
        simulation.json()["metrics"]
        == comparison.json()["comparison"][0]["metrics"]
    )