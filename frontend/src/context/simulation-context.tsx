
"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";

import { runSimulation } from "@/lib/api";

import type {
  SimulationConfig,
  SimulationResponse,
} from "@/lib/types";

export const defaultConfig: SimulationConfig = {
  algorithm: "Optimized Sliding Window",
  scenario: "stable",
  n: 1000,
  seed: 42,
};

type SimulationContextValue = {
  simulation: SimulationResponse | null;
  loading: boolean;
  error: string | null;
  executeSimulation: (
    config: SimulationConfig
  ) => Promise<void>;
  resetSimulation: () => Promise<void>;
};

const SimulationContext =
  createContext<SimulationContextValue | undefined>(
    undefined
  );

export function SimulationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [simulation, setSimulation] =
    useState<SimulationResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(
    null
  );

  const requestId = useRef(0);

  const executeSimulation = useCallback(
    async (config: SimulationConfig) => {
      const currentRequest = ++requestId.current;

      setLoading(true);
      setError(null);

      try {
        const result = await runSimulation(config);

        if (currentRequest === requestId.current) {
          setSimulation(result);
        }
      } catch (err) {
        if (currentRequest === requestId.current) {
          setError(
            err instanceof Error
              ? err.message
              : "Simulation failed. Please try again."
          );
        }
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  const resetSimulation = useCallback(async () => {
    await executeSimulation(defaultConfig);
  }, [executeSimulation]);

  useEffect(() => {
    let cancelled = false;

    const currentRequest = ++requestId.current;

    runSimulation(defaultConfig)
      .then((result) => {
        if (
          !cancelled &&
          currentRequest === requestId.current
        ) {
          setSimulation(result);
        }
      })
      .catch((err) => {
        if (
          !cancelled &&
          currentRequest === requestId.current
        ) {
          setError(
            err instanceof Error
              ? err.message
              : "Simulation failed. Please try again."
          );
        }
      })
      .finally(() => {
        if (
          !cancelled &&
          currentRequest === requestId.current
        ) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <SimulationContext.Provider
      value={{
        simulation,
        loading,
        error,
        executeSimulation,
        resetSimulation,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const context = useContext(SimulationContext);

  if (!context) {
    throw new Error(
      "useSimulation must be used within SimulationProvider"
    );
  }

  return context;
}
