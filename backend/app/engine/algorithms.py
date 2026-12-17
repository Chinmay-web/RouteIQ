import random

from app.engine.processors import PROCESSORS, calculate_fee


STATIC_ALGORITHMS = [
    "Random",
    "Lowest Cost",
    "Highest Approval",
    "Expected Value"
]

ADAPTIVE_ALGORITHMS = [
    "Lifetime Average",
    "Original Sliding Window",
    "Optimized Sliding Window"
]

ALGORITHMS = STATIC_ALGORITHMS + ADAPTIVE_ALGORITHMS


def select_static_processor(
    transaction: dict,
    algorithm: str,
    rng: random.Random
) -> str:

    if algorithm == "Random":
        return rng.choice(list(PROCESSORS))

    elif algorithm == "Lowest Cost":
        return min(
            PROCESSORS,
            key=lambda p: calculate_fee(transaction["amount"], p)
        )

    elif algorithm == "Highest Approval":
        return max(
            PROCESSORS,
            key=lambda p: PROCESSORS[p]["approval_rate"]
        )

    elif algorithm == "Expected Value":
        return max(
            PROCESSORS,
            key=lambda p: (
                PROCESSORS[p]["approval_rate"]
                * (
                    transaction["gross_contribution"]
                    - calculate_fee(transaction["amount"], p)
                )
            )
        )

    raise ValueError("Invalid static algorithm")
class AdaptiveRouter:

    def __init__(self, algorithm: str, seed: int = 42):

        if algorithm not in ADAPTIVE_ALGORITHMS:
            raise ValueError("Invalid adaptive algorithm")

        self.algorithm = algorithm
        self.rng = random.Random(seed)

        self.counts = {p: 0 for p in PROCESSORS}
        self.values = {p: 0.0 for p in PROCESSORS}
        self.rewards = {p: [] for p in PROCESSORS}

        if algorithm == "Optimized Sliding Window":
            self.epsilon = 0.01
            self.window_size = 25
        else:
            self.epsilon = 0.10
            self.window_size = 50

    def select_processor(self) -> str:

        if self.rng.random() < self.epsilon:
            return self.rng.choice(list(PROCESSORS))

        return max(self.values, key=self.values.get)

    def update(self, processor: str, reward: float):

        self.counts[processor] += 1

        if self.algorithm == "Lifetime Average":

            old_value = self.values[processor]
            count = self.counts[processor]

            self.values[processor] = (
                old_value + (reward - old_value) / count
            )

        else:

            self.rewards[processor].append(reward)

            if len(self.rewards[processor]) > self.window_size:
                self.rewards[processor].pop(0)

            self.values[processor] = (
                sum(self.rewards[processor])
                / len(self.rewards[processor])
            )