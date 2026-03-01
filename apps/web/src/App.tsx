import { useQuery } from "@tanstack/react-query";

import { fetchHealth } from "./lib/api";
import { useAppStore } from "./store/appStore";

const regions = ["UAE", "Global"];

export default function App() {
  const region = useAppStore((state) => state.region);
  const setRegion = useAppStore((state) => state.setRegion);
  const healthQuery = useQuery({
    queryKey: ["health"],
    queryFn: fetchHealth
  });

  return (
    <main className="app-shell">
      <section className="hero-panel">
        <p className="eyebrow">Phase 1 / Intelligence Core</p>
        <h1>Reddit Cyber Intelligence Workspace</h1>
        <p className="hero-copy">
          The foundation is live with the chosen MVP stack. Next commits wire in
          the canonical schema, ingestion pipeline, and alert queue.
        </p>
      </section>

      <section className="status-panel">
        <div className="status-header">
          <div>
            <p className="eyebrow">Workspace</p>
            <h2>Operational Region</h2>
          </div>

          <div className="region-switch">
            {regions.map((option) => (
              <button
                key={option}
                className={option === region ? "region-button active" : "region-button"}
                onClick={() => setRegion(option)}
                type="button"
              >
                {option}
              </button>
            ))}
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
            <p>Managed with Zustand and ready for queue filters.</p>
          </article>

          <article className="status-card">
            <span>Data Layer</span>
            <strong>Prisma + SQLite</strong>
            <p>Portable schema now, ingestion-first local development.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
