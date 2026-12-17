import pytest

from app.engine.simulator import run_simulation
from app.engine.algorithms import ALGORITHMS
from app.engine.scenarios import SCENARIOS


@pytest.mark.parametrize("algorithm", ALGORITHMS)
@pytest.mark.parametrize("scenario", SCENARIOS)
def test_simulation(algorithm, scenario):

    results = run_simulation(
        algorithm, scenario, n=100
    )

    assert len(results) == 100

    for transaction in results:

        assert transaction["processor"] in ["A", "B", "C"]
        assert isinstance(transaction["approved"], bool)

        if transaction["approved"]:
            assert transaction["profit"] == pytest.approx(
                transaction["gross_contribution"]
                - transaction["fee"],
                abs=0.005
            )
        else:
            assert transaction["profit"] == 0
            assert transaction["fee"] == 0


def test_reproducibility():
    first = run_simulation(
        "Optimized Sliding Window",
        "permanent_disruption",
        seed=42
    )

    second = run_simulation(
        "Optimized Sliding Window",
        "permanent_disruption",
        seed=42
    )

    assert first == second


def test_invalid_algorithm():
    with pytest.raises(ValueError):
        run_simulation("Invalid Algorithm")


def test_invalid_scenario():
    with pytest.raises(ValueError):
        run_simulation("Random", "invalid_scenario")


def test_invalid_transaction_count():
    with pytest.raises(ValueError):
        run_simulation("Random", n=10001)


def test_zero_transactions():
    with pytest.raises(ValueError):
        run_simulation("Random", n=0)