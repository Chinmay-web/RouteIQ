import random
import pytest

from app.engine.algorithms import (
    AdaptiveRouter,
    select_static_processor
)


def test_lowest_cost():
    transaction = {"amount": 100}

    assert select_static_processor(
        transaction, "Lowest Cost", random.Random(42)
    ) == "B"


def test_highest_approval():
    assert select_static_processor(
        {}, "Highest Approval", random.Random(42)
    ) == "C"


def test_expected_value():
    transaction = {
        "amount": 100,
        "gross_contribution": 40
    }

    assert select_static_processor(
        transaction, "Expected Value", random.Random(42)
    ) == "C"


def test_lifetime_average():
    router = AdaptiveRouter("Lifetime Average")

    router.update("A", 100)
    router.update("A", 80)
    router.update("A", 60)

    assert router.values["A"] == pytest.approx(80)
    assert router.counts["A"] == 3


def test_sliding_window():
    router = AdaptiveRouter("Optimized Sliding Window")

    for i in range(25):
        router.update("A", 100)

    router.update("A", 0)

    assert len(router.rewards["A"]) == 25
    assert router.values["A"] == pytest.approx(96)


def test_optimized_configuration():
    router = AdaptiveRouter("Optimized Sliding Window")

    assert router.epsilon == 0.01
    assert router.window_size == 25


def test_exploitation():
    router = AdaptiveRouter("Optimized Sliding Window")

    router.epsilon = 0

    router.update("A", 50)
    router.update("B", 100)
    router.update("C", 75)

    assert router.select_processor() == "B"


def test_independent_routers():
    first = AdaptiveRouter("Lifetime Average")
    second = AdaptiveRouter("Lifetime Average")

    first.update("A", 100)

    assert second.values["A"] == 0
    assert second.counts["A"] == 0