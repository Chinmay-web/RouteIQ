from app.engine.processors import PROCESSORS


SCENARIOS = [
    "stable",
    "permanent_disruption",
    "temporary_disruption",
    "gradual_degradation",
    "recurring_disruptions"
]


def get_approval_rate(
    processor: str,
    transaction_index: int,
    scenario: str,
    total_transactions: int = 1000
) -> float:

    base_rate = PROCESSORS[processor]["approval_rate"]
    progress = transaction_index / total_transactions

    if scenario not in SCENARIOS:
        raise ValueError("Invalid scenario")

    if processor != "C":
        return base_rate

    if scenario == "permanent_disruption":
        if progress >= 0.5:
            return 0.65

    elif scenario == "temporary_disruption":
        if 0.3 <= progress < 0.7:
            return 0.65

    elif scenario == "gradual_degradation":
        if progress >= 0.8:
            return 0.65

        elif progress >= 0.3:
            degradation = (progress - 0.3) / 0.5
            return 0.98 - (0.33 * degradation)

    elif scenario == "recurring_disruptions":
        if 0.2 <= progress < 0.35 or 0.55 <= progress < 0.75:
            return 0.65

    return base_rate