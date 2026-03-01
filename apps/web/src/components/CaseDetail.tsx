import type { CaseDetail as CaseDetailType } from "../types";

type CaseDetailProps = {
  caseDetail: CaseDetailType | undefined;
  isLoading: boolean;
};

export function CaseDetail({ caseDetail, isLoading }: CaseDetailProps) {
  if (isLoading) {
    return (
      <section className="panel case-panel">
        <p className="empty-state">Loading case details...</p>
      </section>
    );
  }

  if (!caseDetail) {
    return (
      <section className="panel case-panel">
        <p className="empty-state">Select an alert to inspect the full case.</p>
      </section>
    );
  }

  return (
    <section className="panel case-panel">
      <header className="panel-header">
        <div>
          <p className="eyebrow">Case View</p>
          <h2>{caseDetail.title}</h2>
        </div>
        <div className="case-score">
          <span>Confidence</span>
          <strong>{caseDetail.alert?.confidenceScore ?? "-"}</strong>
        </div>
      </header>

      <div className="case-grid">
        <article className="detail-block hero-block">
          <h3>Analyst Summary</h3>
          <p>{caseDetail.summaryAnalyst}</p>
          <h4>Why this matters</h4>
          <p>{caseDetail.whyItMatters}</p>
        </article>

        <article className="detail-block">
          <h3>Scores</h3>
          <ul className="detail-list">
            <li>Severity: {caseDetail.alert?.severityScore ?? "-"}</li>
            <li>Urgency: {caseDetail.alert?.urgencyScore ?? "-"}</li>
            <li>Region: {caseDetail.alert?.regionalRelevanceScore ?? "-"}</li>
            <li>Band: {caseDetail.alert?.priorityBand ?? "-"}</li>
          </ul>
        </article>

        <article className="detail-block">
          <h3>Entities</h3>
          <ul className="chip-list">
            {caseDetail.entities.map((entity) => (
              <li key={`${entity.entityType}-${entity.normalizedValue}`}>
                {entity.normalizedValue}
              </li>
            ))}
          </ul>
        </article>

        <article className="detail-block wide">
          <h3>Evidence</h3>
          <div className="evidence-list">
            {caseDetail.evidence.map((item, index) => (
              <article key={`${item.evidenceType}-${index}`} className="evidence-card">
                <span>{item.evidenceType}</span>
                <p>{item.snippet}</p>
              </article>
            ))}
          </div>
        </article>

        <article className="detail-block wide">
          <h3>Source Lineage</h3>
          <div className="source-list">
            {caseDetail.sources.map((source) => (
              <a key={source.externalId} className="source-card" href={source.permalink} rel="noreferrer" target="_blank">
                <span>{source.itemType}</span>
                <strong>{source.title ?? source.bodyText.slice(0, 100)}</strong>
                <p>r/{source.subreddit} / {source.sourceTier}</p>
              </a>
            ))}
          </div>
        </article>

        <article className="detail-block wide">
          <h3>Rationale</h3>
          <p>{caseDetail.scoreBreakdown?.rationaleText ?? "No rationale captured yet."}</p>
        </article>
      </div>
    </section>
  );
}
