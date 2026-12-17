from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


Algorithm = Literal[
    "Random",
    "Lowest Cost",
    "Highest Approval",
    "Expected Value",
    "Lifetime Average",
    "Original Sliding Window",
    "Optimized Sliding Window"
]

Scenario = Literal[
    "stable",
    "permanent_disruption",
    "temporary_disruption",
    "gradual_degradation",
    "recurring_disruptions"
]


class SimulationRequest(BaseModel):

    model_config = ConfigDict(extra="forbid")

    algorithm: Algorithm = "Optimized Sliding Window"

    scenario: Scenario = "stable"

    n: int = Field(
        default=1000,
        ge=1,
        le=10000,
        strict=True
    )

    seed: int = Field(
        default=42,
        ge=0,
        le=4294967295,
        strict=True
    )


class ComparisonRequest(BaseModel):

    model_config = ConfigDict(extra="forbid")

    algorithms: list[Algorithm] = Field(
        default_factory=lambda: [
            "Random",
            "Lowest Cost",
            "Highest Approval",
            "Expected Value",
            "Lifetime Average",
            "Original Sliding Window",
            "Optimized Sliding Window"
        ],
        min_length=1,
        max_length=7
    )

    scenario: Scenario = "stable"

    n: int = Field(
        default=1000,
        ge=1,
        le=10000,
        strict=True
    )

    seed: int = Field(
        default=42,
        ge=0,
        le=4294967295,
        strict=True
    )

    @field_validator("algorithms")
    @classmethod
    def validate_unique_algorithms(
        cls,
        algorithms: list[Algorithm]
    ) -> list[Algorithm]:

        if len(algorithms) != len(set(algorithms)):
            raise ValueError(
                "Duplicate algorithms are not allowed"
            )

        return algorithms