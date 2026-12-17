from app.engine.transactions import generate_transactions


def test_transaction_count():
    transactions = generate_transactions(100)

    assert len(transactions) == 100


def test_reproducibility():
    first = generate_transactions(100, seed=42)
    second = generate_transactions(100, seed=42)

    assert first == second


def test_unique_transaction_ids():
    transactions = generate_transactions(100)

    ids = [t["transaction_id"] for t in transactions]

    assert len(set(ids)) == 100


def test_transaction_amounts():
    transactions = generate_transactions(100)

    for transaction in transactions:
        assert 10 <= transaction["amount"] <= 500


def test_gross_contribution():
    transactions = generate_transactions(100)

    for transaction in transactions:

        expected = round(
            transaction["amount"]
            * transaction["contribution_margin"],
            2
        )

        assert transaction["gross_contribution"] == expected