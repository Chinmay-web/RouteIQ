def calculate_metrics(results: list) -> dict:

    if not results:
        raise ValueError("No transaction results provided")

    total_transactions = len(results)

    approved_transactions = sum(
        t["approved"] for t in results
    )

    declined_transactions = (
        total_transactions - approved_transactions
    )

    total_fees = sum(t["fee"] for t in results)
    total_profit = sum(t["profit"] for t in results)
    total_volume = sum(t["amount"] for t in results)

    approved_volume = sum(
        t["amount"] for t in results if t["approved"]
    )

    average_latency = sum(
        t["latency"] for t in results
    ) / total_transactions

    return {
        "total_transactions": total_transactions,
        "approved_transactions": approved_transactions,
        "declined_transactions": declined_transactions,
        "approval_rate": round(
            approved_transactions / total_transactions * 100, 2
        ),
        "total_fees": round(total_fees, 2),
        "total_profit": round(total_profit, 2),
        "average_profit": round(
            total_profit / total_transactions, 2
        ),
        "total_volume": round(total_volume, 2),
        "approved_volume": round(approved_volume, 2),
        "average_latency": round(average_latency, 2)
    }
def calculate_processor_metrics(results: list) -> dict:

    from app.engine.processors import PROCESSORS

    processor_metrics = {}

    for processor in PROCESSORS:

        processor_results = [
            t for t in results
            if t["processor"] == processor
        ]

        if processor_results:

            metrics = calculate_metrics(processor_results)

            metrics["routing_share"] = round(
                len(processor_results) / len(results) * 100,
                2
            )

            processor_metrics[processor] = metrics

        else:
            processor_metrics[processor] = {
                "total_transactions": 0,
                "approved_transactions": 0,
                "declined_transactions": 0,
                "approval_rate": None,
                "total_fees": 0,
                "total_profit": 0,
                "average_profit": None,
                "total_volume": 0,
                "approved_volume": 0,
                "average_latency": None,
                "routing_share": 0
            }

    return processor_metrics