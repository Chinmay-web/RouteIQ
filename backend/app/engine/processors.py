import numpy as np
PROCESSORS = {
    "A": {
        "fee_rate": 0.029,
        "fixed_fee": 0.30,
        "approval_rate": 0.96,
        "latency": 180
    },
    "B": {
        "fee_rate": 0.022,
        "fixed_fee": 0.25,
        "approval_rate": 0.92,
        "latency": 120
    },
    "C": {
        "fee_rate": 0.031,
        "fixed_fee": 0.35,
        "approval_rate": 0.98,
        "latency": 250
    }
}


def calculate_fee(amount: float, processor: str) -> float:

    config = PROCESSORS[processor]

    return float(
        np.round(
            np.float64(amount) * config["fee_rate"]
            + config["fixed_fee"],
            2
        )
    )

    return round(
        amount * config["fee_rate"] + config["fixed_fee"],
        2
    )