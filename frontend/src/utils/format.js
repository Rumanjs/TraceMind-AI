export function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, Number(value) || 0));
}

export function toPercent(value, digits = 0) {
  return `${Math.round(clamp(value) * 100).toFixed(digits)}%`;
}

export function toScore(value) {
  return Math.round(clamp(value) * 100);
}

export function formatDate(value, fallback = "Not observed") {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatLongDate(value) {
  if (!value) return "No timestamp";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "No timestamp";
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function getThreatTone(label, score = 0) {
  const normalized = String(label || "").toLowerCase();
  if (normalized.includes("phishing") || score >= 0.72) return "danger";
  if (normalized.includes("suspicious") || score >= 0.4) return "warning";
  return "success";
}

export function readableLabel(value) {
  return String(value || "unknown")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function truncateMiddle(value = "", max = 58) {
  const text = String(value);
  if (text.length <= max) return text;
  const left = Math.ceil((max - 3) / 2);
  const right = Math.floor((max - 3) / 2);
  return `${text.slice(0, left)}...${text.slice(-right)}`;
}

export function average(values) {
  const clean = values.map(Number).filter((item) => Number.isFinite(item));
  if (!clean.length) return 0;
  return clean.reduce((sum, item) => sum + item, 0) / clean.length;
}

