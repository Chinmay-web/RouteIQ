import pytest

from app.engine.metrics import (
    calculate_metrics,
    calculate_processor_metrics
)


SAMPLE_RESULTS = [
    {
        "processor": "A",
        "approved": True,
        "amount": 100,
        "fee": 3.20,
        "profit": 36.80,
        "latency": 180
    },
    {
        "processor": "B",
        "approved": False,
        "amount": 200,
        "fee": 0,
        "profit": 0,
        "latency": 120
    }
]


def test_calculate_metrics():
    metrics = calculate_metrics(SAMPLE_RESULTS)

    assert metrics["total_transactions"] == 2
    assert metrics["approved_transactions"] == 1
    assert metrics["declined_transactions"] == 1
    assert metrics["approval_rate"] == 50
    assert metrics["total_fees"] == 3.20
    assert metrics["total_profit"] == 36.80
    assert metrics["average_profit"] == 18.40
    assert metrics["total_volume"] == 300
    assert metrics["approved_volume"] == 100
    assert metrics["average_latency"] == 150


def test_processor_metrics():
    metrics = calculate_processor_metrics(SAMPLE_RESULTS)

    assert metrics["A"]["approval_rate"] == 100
    assert metrics["B"]["approval_rate"] == 0

    assert metrics["A"]["routing_share"] == 50
    assert metrics["B"]["routing_share"] == 50


def test_unused_processor():
    metrics = calculate_processor_metrics(SAMPLE_RESULTS)

    assert metrics["C"]["total_transactions"] == 0
    assert metrics["C"]["approval_rate"] is None


def test_empty_results():
    with pytest.raises(ValueError):
        calculate_metrics([])