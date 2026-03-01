import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { AlertList } from "./components/AlertList";
import { CaseDetail } from "./components/CaseDetail";
import { fetchAlerts, fetchCase, fetchHealth, runIngestion } from "./lib/api";
import { useAppStore } from "./store/appStore";

const regions = ["UAE", "Global"];

export default function App() {
  const queryClient = useQueryClient();
  const minConfidence = useAppStore((state) => state.minConfidence);
  const region = useAppStore((state) => state.region);
  const selectedCaseId = useAppStore((state) => state.selectedCaseId);
  const setMinConfidence = useAppStore((state) => state.setMinConfidence);
  const setRegion = useAppStore((state) => state.setRegion);
  const setSelectedCaseId = useAppStore((state) => state.setSelectedCaseId);
  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth
  });
  const alertsQuery = useQuery({
    queryKey: ["alerts", region, minConfidence],
    queryFn: () => fetchAlerts(region, minConfidence)
  });
  const caseQuery = useQuery({
    queryKey: ["case", selectedCaseId],
    queryFn: () => fetchCase(selectedCaseId!),
    enabled: Boolean(selectedCaseId)
  });
  const ingestionMutation = useMutation({
    mutationFn: () => runIngestion({ limit: 2, commentsPerPost: 4 }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["health"] }),
        queryClient.invalidateQueries({ queryKey: ["alerts"] })
      ]);
    }
  });

  useEffect(() => {
    if (!alertsQuery.data?.length) {
      return;
    }

    if (!selectedCaseId || !alertsQuery.data.some((alert) => alert.caseId === selectedCaseId)) {
      setSelectedCaseId(alertsQuery.data[0].caseId);
    }
  }, [alertsQuery.data, selectedCaseId, setSelectedCaseId]);

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <div>
          <p className="eyebrow">Phase 1 / Intelligence Core</p>
          <h1>Analyst-grade Reddit signal triage, with UAE as the default queue.</h1>
          <p className="hero-copy">
            This workspace now sits on live ingestion, canonical alert schemas, and a case view that
            traces each surfaced signal back to source evidence.
          </p>
        </div>

        <div className="hero-actions">
          <button
            className="action-button"
            disabled={ingestionMutation.isPending}
            onClick={() => ingestionMutation.mutate()}
            type="button"
          >
            {ingestionMutation.isPending ? "Running ingestion..." : "Run curated ingestion"}
          </button>
          <p className="hero-note">
            Pulls from the curated subreddit set and refreshes the queue.
          </p>
        </div>
      </section>

      <section className="status-panel">
        <div className="status-header">
          <div>
            <p className="eyebrow">Workspace</p>
            <h2>Queue Controls</h2>
          </div>

          <div className="control-strip">
            <div className="region-switch">
              {regions.map((option) => (
                <button
                  key={option}
                  className={option === region ? "region-button active" : "region-button"}
                  onClick={() => {
                    setRegion(option);
                    setSelectedCaseId(null);
                  }}
                  type="button"
                >
                  {option}
                </button>
              ))}
            </div>
            <label className="confidence-control">
              <span>Min confidence</span>
              <input
                max={95}
                min={0}
                onChange={(event) => setMinConfidence(Number(event.target.value))}
                type="range"
                value={minConfidence}
              />
              <strong>{minConfidence}</strong>
            </label>
          </div>
        </div>

        <div className="status-grid">
          <article className="status-card">
            <span>API</span>
            <strong>{healthQuery.data?.status ?? "checking"}</strong>
            <p>{healthQuery.data?.service ?? "Waiting for backend response"}</p>
          </article>

          <article className="status-card">
            <span>Default Region</span>
            <strong>{region}</strong>
            <p>{healthQuery.data?.sources ?? 0} curated sources synced into the workspace.</p>
          </article>

          <article className="status-card">
            <span>Stored Cases</span>
            <strong>{healthQuery.data?.cases ?? 0}</strong>
            <p>{healthQuery.data?.alerts ?? 0} current alerts available to the queue.</p>
          </article>
        </div>
      </section>

      <section className="workspace-grid">
        <AlertList
          alerts={alertsQuery.data ?? []}
          onSelect={setSelectedCaseId}
          selectedCaseId={selectedCaseId}
        />
        <CaseDetail caseDetail={caseQuery.data} isLoading={caseQuery.isLoading} />
      </section>
    </main>
  );
}
