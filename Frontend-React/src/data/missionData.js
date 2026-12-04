export const metricDefinitions = [
  { id: "heart_rate", label: "Heart Rate", unit: "bpm", shortUnit: "BPM" },
  { id: "oxygen_saturation", label: "Blood Oxygen", unit: "%", shortUnit: "%" },
  { id: "respiratory_rate", label: "Respiratory Rate", unit: "breaths/min", shortUnit: "BR/MIN" },
  { id: "body_temperature", label: "Body Temperature", unit: "°C", shortUnit: "°C" },
];

export function latestReadingsByMetric(readings = []) {
  const latest = {};

  [...readings]
    .sort((a, b) => new Date(b.recorded_at) - new Date(a.recorded_at))
    .forEach((reading) => {
      if (!latest[reading.metric]) latest[reading.metric] = reading;
    });

  return latest;
}

export function metricAlertStatus(metric, alerts = []) {
  const active = alerts.find((alert) =>
    alert.status !== "resolved" &&
    alert.alert_type?.startsWith(metric)
  );

  return active?.severity || "normal";
}

export function formatRecordedAt(value) {
  if (!value) return "Time unavailable";

  const date = new Date(value.replace(" ", "T") + (value.endsWith("Z") ? "" : "Z"));
  if (Number.isNaN(date.getTime())) return value;

  return date.toLocaleString();
}
