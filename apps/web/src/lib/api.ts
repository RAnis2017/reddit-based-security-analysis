import type {
  AlertSummary,
  CaseDetail,
  HealthResponse,
  IngestionRunRequest
} from "../types";

export async function fetchHealth(): Promise<HealthResponse> {
  const response = await fetch("/api/health");

  if (!response.ok) {
    throw new Error("Health check failed");
  }

  return response.json() as Promise<HealthResponse>;
}

export async function fetchAlerts(region: string, minConfidence: number): Promise<AlertSummary[]> {
  const params = new URLSearchParams({
    region,
    minConfidence: String(minConfidence)
  });
  const response = await fetch(`/api/alerts?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Alert fetch failed");
  }

  return response.json() as Promise<AlertSummary[]>;
}

export async function fetchCase(caseId: string): Promise<CaseDetail> {
  const response = await fetch(`/api/cases/${caseId}`);

  if (!response.ok) {
    throw new Error("Case fetch failed");
  }

  return response.json() as Promise<CaseDetail>;
}

export async function runIngestion(payload: IngestionRunRequest) {
  const response = await fetch("/api/ingestion/run", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Ingestion run failed");
  }

  return response.json() as Promise<{
    alertsCreated: number;
    casesUpserted: number;
    commentsProcessed: number;
    errors: string[];
    postsProcessed: number;
    sourcesProcessed: number;
  }>;
}
