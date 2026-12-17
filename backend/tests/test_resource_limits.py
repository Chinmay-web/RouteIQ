import pytest

from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.main import app
from app.resource_limits import simulation_slot


client = TestClient(app)


def test_simulation_slot_available():

    with simulation_slot():
        assert True


def test_concurrent_simulation_rejected():

    with simulation_slot():

        with pytest.raises(HTTPException) as error:

            with simulation_slot():
                pass

        assert error.value.status_code == 503


def test_slot_released_after_completion():

    with simulation_slot():
        pass

    with simulation_slot():
        assert True


def test_slot_released_after_exception():

    with pytest.raises(RuntimeError):

        with simulation_slot():
            raise RuntimeError("Simulated failure")

    with simulation_slot():
        assert True


def test_simulation_endpoint_busy():

    with simulation_slot():

        response = client.post(
            "/simulate",
            json={"n": 100}
        )

        assert response.status_code == 503
        assert response.headers["Retry-After"] == "2"


def test_comparison_endpoint_busy():

    with simulation_slot():

        response = client.post(
            "/compare",
            json={"n": 100}
        )

        assert response.status_code == 503
        assert response.headers["Retry-After"] == "2"