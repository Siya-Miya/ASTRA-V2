const API_BASE = "/api";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(payload?.error || payload?.message || `Request failed (${response.status})`);
  }

  return payload;
}

export function getCrew() {
  return request("/crew");
}

export function getReadings(crewId) {
  return request(`/readings?crew_id=${crewId}`);
}

export function getAlerts() {
  return request("/alerts");
}

export function saveReading(reading) {
  return request("/readings", {
    method: "POST",
    body: JSON.stringify(reading),
  });
}

export function acknowledgeAlert(alertId) {
  return request(`/alerts/${alertId}/acknowledge`, {
    method: "PATCH",
  });
}

export function askKnowledge(question) {
  return request("/knowledge/ask", {
    method: "POST",
    body: JSON.stringify({ question }),
  });
}
