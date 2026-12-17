# RouteIQ

Adaptive payment routing simulator built with Python, FastAPI, and Next.js.

I built RouteIQ to explore a question in payments: when a merchant has access to multiple payment processors, how should they decide which one handles each transaction?

Choosing the processor with the lowest fees doesn't necessarily maximize profit. A declined payment means lost contribution, and the processor with the highest approval rate might become unreliable. RouteIQ simulates these trade-offs and compares different routing strategies under changing conditions.

![RouteIQ Overview](docs/screenshots/overview.png)

## Results

I benchmarked seven routing strategies across five processor conditions using 100 random seeds per strategy and scenario. Each experiment used the same 1,000 synthetic transactions.

- 3,500 benchmark experiments (3.5 million simulated transaction attempts)
- Optimized Sliding Window had the highest mean net contribution in 4/4 disruption scenarios
- 1.33% higher mean net contribution and a 2.92 percentage-point increase in approval rate compared with Lowest Cost, the strongest static baseline

| Metric | Lowest Cost | Optimized Sliding Window |
| --- | ---: | ---: |
| Mean contribution | $81,545.97 | $82,633.01 |
| Approval rate | 92.00% | 94.92% |
| Mean processing fees | $5,400.11 | $7,080.93 |
| Mean latency | 120.00 ms | 178.14 ms |

The optimized strategy came with higher fees and latency, but generated more net contribution on average. Under stable conditions, Expected Value actually performed best.

## How the routing works

I started with four static strategies: Random, Lowest Cost, Highest Approval, and Expected Value. The adaptive strategies use epsilon-greedy exploration, where the router usually selects the processor with the highest estimated reward but occasionally explores another processor.

A problem with using a lifetime average reward is that old results can hide changes in a processor's performance. I tested a sliding window so that routing decisions would instead reflect its recent observed outcomes.

| Adaptive strategy | Exploration rate | Reward history |
| --- | ---: | --- |
| Lifetime Average | 10% | All observations |
| Original Sliding Window | 10% | Last 50 |
| Optimized Sliding Window | 1% | Last 25 |

The optimized configuration came from a 25-configuration grid search with 30 seeds per configuration. In a separate 100-seed held-out experiment, it improved mean post-disruption contribution by 5.70% over Lifetime Average.

I started this research in Google Colab, then separated the simulation logic into Python modules and exposed it through a FastAPI backend. One challenge during the transition was small differences in fee rounding that changed later adaptive routing decisions. After aligning the numerical behavior, the backend reproduced the aggregate results of all 3,500 historical benchmark runs within the verification tolerances.

The experiment design, code, and statistical analysis are in the [research notebook](research/RouteIQ_Payment_Routing_Engine.ipynb). The underlying [CSV datasets](research/) are included as well.

## Dashboard

- **Overview:** contribution, approval rates, fees, latency, and processor allocation.
- **Transactions:** inspect, filter, sort, and export individual payment attempts.
- **Processors:** processor configuration, performance, and routing allocation.
- **Algorithm Lab:** compare the seven routing strategies and historical benchmarks.
- **Simulation Studio:** run experiments with different seeds, scenarios, and transaction counts (up to 10,000 per strategy).
- **Research:** hyperparameter tuning, validation, stress testing, statistical significance, and dataset downloads.

**Simulation Studio**

![Strategy comparison](docs/screenshots/simulation.png)

**Research**

![Research findings](docs/screenshots/research.png)

## Tech stack

- **Backend:** Python, FastAPI, Pydantic, NumPy, pandas, SciPy
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, Recharts
- **Testing:** pytest, ESLint, TypeScript, Lighthouse

The frontend calls the FastAPI server through a Next.js rewrite. The backend runs the simulation on demand and serves the historical research data from CSV files.

```
backend/     # Simulation engine, API, tests and verification scripts
frontend/    # Dashboard
research/    # Original notebook and exported experimental data
```

## Run locally

From the repository root, start the backend (tested with Python 3.15):

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

In a second terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The API docs are available at [localhost:8000/docs](http://127.0.0.1:8000/docs).

No API keys or external payment services are required.

## Testing

The backend passed 109 tests, including reproducibility, routing behavior, financial calculations, API validation, and concurrent simulation safeguards. The frontend passed its production build and TypeScript checks. Overview, Algorithm Lab, and Simulation Studio each scored 100 on the desktop Lighthouse accessibility and best practices audits.

```bash
# From backend/ with the virtual environment activated
python -m pytest -q

# From frontend/
npx eslint src
npx tsc --noEmit --pretty false
npm run build
```

## Limitations

This is a research and simulation project, not a live payment processor. The data is synthetic, and the approval probabilities, fees, and latency distributions are simplified. Validation on new random seeds doesn't prove that the algorithm generalizes to real merchants. The tuned strategy isn't guaranteed to win every experiment either.

The API enforces input limits and allows one active simulation or comparison per backend process. Public deployment would require additional request-size, rate, and infrastructure protections.

A direction I'd like to explore next is contextual routing, where the algorithm considers transaction characteristics such as amount and card network instead of learning a single reward estimate for each processor.
