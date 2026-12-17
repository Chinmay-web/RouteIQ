import random


def generate_transactions(n: int = 1000, seed: int = 42) -> list:
    rng = random.Random(seed)
    transactions = []

    for i in range(n):
        transaction = {
            "transaction_id": f"TXN_{i + 1:05d}",
            "amount": round(rng.uniform(10, 500), 2),
            "currency": "USD",
            "country": "US",
            "card_network": rng.choice(["Visa", "Mastercard"]),
            "card_type": rng.choice(["Credit", "Debit"]),
            "merchant_category": rng.choice(["Retail", "Food", "Travel"]),
            "contribution_margin": round(rng.uniform(0.15, 0.60), 2),
            "hour": rng.randint(0, 23)
        }

        transaction["gross_contribution"] = round(
            transaction["amount"] * transaction["contribution_margin"],
            2
        )

        transactions.append(transaction)

    return transactions