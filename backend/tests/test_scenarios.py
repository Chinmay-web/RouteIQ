import pytest

from app.engine.scenarios import get_approval_rate


def test_stable():
    assert get_approval_rate("C", 900, "stable") == 0.98


def test_permanent_disruption():
    assert get_approval_rate(
        "C", 499, "permanent_disruption"
    ) == 0.98

    assert get_approval_rate(
        "C", 500, "permanent_disruption"
    ) == 0.65


def test_temporary_disruption():
    assert get_approval_rate(
        "C", 299, "temporary_disruption"
    ) == 0.98

    assert get_approval_rate(
        "C", 300, "temporary_disruption"
    ) == 0.65

    assert get_approval_rate(
        "C", 700, "temporary_disruption"
    ) == 0.98


def test_gradual_degradation():
    assert get_approval_rate(
        "C", 550, "gradual_degradation"
    ) == pytest.approx(0.815)


def test_recurring_disruptions():
    assert get_approval_rate(
        "C", 250, "recurring_disruptions"
    ) == 0.65

    assert get_approval_rate(
        "C", 400, "recurring_disruptions"
    ) == 0.98

    assert get_approval_rate(
        "C", 600, "recurring_disruptions"
    ) == 0.65


def test_unaffected_processors():
    assert get_approval_rate(
        "A", 600, "permanent_disruption"
    ) == 0.96

    assert get_approval_rate(
        "B", 600, "permanent_disruption"
    ) == 0.92


def test_scaled_disruption():
    assert get_approval_rate(
        "C", 2500, "permanent_disruption", 5000
    ) == 0.65