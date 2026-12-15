import "server-only";

async function corporateFetch(path: string): Promise<unknown> {
  const baseUrl = process.env.CORPORATE_API_BASE_URL;
  const apiKey = process.env.GOVERNANCE_API_KEY;

  if (!baseUrl || !apiKey) {
    throw new Error("Corporate API configuration is missing.");
  }

  const url = new URL(path, baseUrl);

  if (
    url.protocol !== "https:" ||
    url.origin !== new URL(baseUrl).origin
  ) {
    throw new Error("Invalid corporate API destination.");
  }

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "x-api-key": apiKey,
      Accept: "application/json",
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(25000),
  });

  if (!response.ok) {
    throw new Error(
      `Corporate API request failed: HTTP ${response.status}`
    );
  }

  return response.json();
}

export function getCorporatePolicies() {
  return corporateFetch("/policies");
}

export function getApprovedIntegrations() {
  return corporateFetch("/integrations");
}

export function getApprovedModels() {
  return corporateFetch("/approved-models");
}

export function getSecurityScan(
  applicationId: string,
  commitSha: string
) {
  if (!/^[a-fA-F0-9]{40}$/.test(commitSha)) {
    throw new Error("Invalid commit SHA.");
  }

  const params = new URLSearchParams({
    commit_sha: commitSha,
  });

  return corporateFetch(
    `/security-scans/${encodeURIComponent(applicationId)}?${params}`
  );
}
