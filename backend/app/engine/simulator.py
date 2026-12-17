import random
import numpy as np
from app.engine.research import get_research_records

from app.engine.processors import PROCESSORS, calculate_fee
from app.engine.transactions import generate_transactions
from app.engine.scenarios import SCENARIOS, get_approval_rate
from app.engine.algorithms import (
    ALGORITHMS,
    ADAPTIVE_ALGORITHMS,
    AdaptiveRouter,
    select_static_processor
)


def simulate_transaction(
    transaction: dict,
    processor: str,
    transaction_index: int,
    scenario: str,
    approval_draw: float,
    total_transactions: int
) -> dict:

    approval_rate = get_approval_rate(
        processor,
        transaction_index,
        scenario,
        total_transactions
    )

    approved = approval_draw < approval_rate

    if approved:
        fee = calculate_fee(transaction["amount"], processor)
        profit = transaction["gross_contribution"] - fee
    else:
        fee = 0.0
        profit = 0.0

    return {
        **transaction,
        "transaction_index": transaction_index,
        "processor": processor,
        "approved": bool(approved),
        "fee": fee,
        "profit": round(profit, 2),
        "latency": PROCESSORS[processor]["latency"],
        "approval_probability": approval_rate
    }
def run_simulation(
    algorithm: str,
    scenario: str = "stable",
    n: int = 1000,
    seed: int = 42,
    use_research_data: bool = False
) -> list:

    if algorithm not in ALGORITHMS:
        raise ValueError("Invalid algorithm")

    if scenario not in SCENARIOS:
        raise ValueError("Invalid scenario")

    if not 1 <= n <= 10000:
        raise ValueError("Transactions must be between 1 and 10000")

    if use_research_data:
        if n != 1000:
            raise ValueError(
                "Research reproduction requires 1000 transactions"
            )

        transactions = get_research_records("transactions")

        if len(transactions) != n:
            raise ValueError("Unexpected research dataset size")
    else:
        transactions = generate_transactions(n, seed=seed)

    rng = random.Random(seed)
    approval_rng = np.random.default_rng(seed)

    processor_names = list(PROCESSORS)

    approval_draws = approval_rng.random(
        (n, len(processor_names))
    )

    router = None

    if algorithm in ADAPTIVE_ALGORITHMS:
        router = AdaptiveRouter(algorithm, seed)

    results = []

    for i, transaction in enumerate(transactions):

        if router is not None:
            processor = router.select_processor()
        else:
            processor = select_static_processor(
                transaction, algorithm, rng
            )

        processor_index = processor_names.index(processor)

        result = simulate_transaction(
            transaction,
            processor,
            i,
            scenario,
            approval_draws[i, processor_index],
            n
        )

        if router is not None:
            router.update(processor, result["profit"])

        results.append(result)

    return results