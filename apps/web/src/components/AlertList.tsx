import type { AlertSummary } from "../types";

type AlertListProps = {
  alerts: AlertSummary[];
  onSelect: (caseId: string) => void;
  selectedCaseId: string | null;
};

function scoreLabel(score: number) {
  if (score >= 85) {
    return "high";
  }

  if (score >= 70) {
    return "medium";
  }

  return "review";
}

export function AlertList({ alerts, onSelect, selectedCaseId }: AlertListProps) {
  if (alerts.length === 0) {
    return (
      <section className="panel queue-panel">
        <header className="panel-header">
          <div>
            <p className="eyebrow">Alert Queue</p>
            <h2>No alerts yet</h2>
          </div>
        </header>
        <p className="empty-state">
          Run ingestion from the command bar to populate the first queue from the curated subreddit set.
        </p>
      </section>
    );
  }

  return (
    <section className="panel queue-panel">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Alert Queue</p>
          <h2>{alerts.length} surfaced cases</h2>
        </div>
      </header>

      <div className="alert-list">
        {alerts.map((alert) => (
          <button
            key={alert.id}
            className={alert.caseId === selectedCaseId ? "alert-card active" : "alert-card"}
            onClick={() => onSelect(alert.caseId)}
            type="button"
          >
            <div className="alert-topline">
              <span className={`band band-${alert.priorityBand}`}>{alert.priorityBand}</span>
              <span className="timestamp">
                {new Date(alert.lastUpdatedAt).toLocaleString()}
              </span>
            </div>
            <h3>{alert.title}</h3>
            <p>{alert.summary}</p>
            <dl className="alert-metrics">
              <div>
                <dt>Confidence</dt>
                <dd>
                  {alert.confidenceScore} <span>{scoreLabel(alert.confidenceScore)}</span>
                </dd>
              </div>
              <div>
                <dt>Severity</dt>
                <dd>{alert.severityScore}</dd>
              </div>
              <div>
                <dt>Urgency</dt>
                <dd>{alert.urgencyScore}</dd>
              </div>
            </dl>
            <p className="alert-meta">
              {alert.primaryRegion ?? "Global"} / {alert.primarySector ?? "unclassified"}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
