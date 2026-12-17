from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.schemas import SimulationRequest, ComparisonRequest
from app.resource_limits import simulation_slot

from app.engine.comparison import compare_algorithms
from app.engine.processors import PROCESSORS
from app.engine.algorithms import ALGORITHMS
from app.engine.scenarios import SCENARIOS
from app.engine.simulator import run_simulation

from app.engine.metrics import (
    calculate_metrics,
    calculate_processor_metrics
)

from app.engine.research import (
    RESEARCH_FILES,
    get_research_metadata,
    get_research_records
)


app = FastAPI(
    title="RouteIQ API",
    description="Adaptive payment routing simulation engine",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)


@app.get("/")
def root():
    return {
        "name": "RouteIQ API",
        "version": "1.0.0",
        "status": "running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/processors")
def get_processors():
    return PROCESSORS


@app.get("/algorithms")
def get_algorithms():
    return ALGORITHMS


@app.get("/scenarios")
def get_scenarios():
    return SCENARIOS


@app.post("/simulate")
def simulate(request: SimulationRequest):

    with simulation_slot():

        results = run_simulation(
            algorithm=request.algorithm,
            scenario=request.scenario,
            n=request.n,
            seed=request.seed
        )

        return {
            "configuration": request.model_dump(),
            "metrics": calculate_metrics(results),
            "processor_metrics": calculate_processor_metrics(results),
            "transactions": results
        }


@app.post("/compare")
def compare(request: ComparisonRequest):

    with simulation_slot():

        results = compare_algorithms(
            algorithms=request.algorithms,
            scenario=request.scenario,
            n=request.n,
            seed=request.seed
        )

        return {
            "configuration": request.model_dump(),
            "winner": results[0]["algorithm"],
            "comparison": results
        }


@app.get("/research")
def research_metadata():

    return {
        "source": "Historical RouteIQ research",
        "datasets": get_research_metadata()
    }


@app.get("/research/{dataset}")
def research_dataset(dataset: str):

    if dataset not in RESEARCH_FILES:
        raise HTTPException(
            status_code=404,
            detail="Research dataset not found"
        )

    records = get_research_records(dataset)

    return {
        "dataset": dataset,
        "source": "Historical RouteIQ research",
        "total_rows": len(records),
        "records": records
    }