from contextlib import contextmanager
from threading import BoundedSemaphore

from fastapi import HTTPException


MAX_CONCURRENT_SIMULATIONS = 1

simulation_semaphore = BoundedSemaphore(
    MAX_CONCURRENT_SIMULATIONS
)


@contextmanager
def simulation_slot():

    acquired = simulation_semaphore.acquire(
        blocking=False
    )

    if not acquired:
        raise HTTPException(
            status_code=503,
            detail="Simulation engine is busy. Please try again.",
            headers={"Retry-After": "2"}
        )

    try:
        yield

    finally:
        simulation_semaphore.release()