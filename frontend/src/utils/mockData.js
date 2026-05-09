import { average, clamp, getThreatTone, readableLabel } from "./format";

export const sampleThreats = {
  phishing: "http://192.168.1.1/login/verify?bank=secure&update=confirm",
  safe: "https://www.google.com",
  message:
    "Security notice: your mailbox access will expire today. Confirm ownership at http://secure-login.example.click/update?user=target&otp=required",
};

export const seedAttacks = [
  {
    id: "seed-1",
    url: "http://secure-login.example.click/update?bank=verify&otp=required",
    timestamp: "2026-05-09T05:20:00.000Z",
    cluster_id: "TM-41",
    threat_score: 0.91,
    confidence_score: 0.88,
    label: "phishing",
    severity: "critical",
    action: "BLOCK",
    fingerprint: [0.82, 0.95, 0.72, 0.35, 0.94, 0.69, 0.41],
    features: {
      domain: "secure-login.example.click",
      input_type: "url",
      uses_https: false,
      uses_ip: false,
      keyword_count: 8,
      special_char_count: 6,
      path_depth: 3,
      metadata: { source_name: "live feed" },
    },
  },
  {
    id: "seed-2",
    url: "https://billing-portal.example.net/session/reset",
    timestamp: "2026-05-09T04:10:00.000Z",
    cluster_id: "TM-17",
    threat_score: 0.64,
    confidence_score: 0.72,
    label: "suspicious",
    severity: "medium",
    action: "REVIEW",
    fingerprint: [0.58, 0.62, 0.35, 0.2, 0.66, 0.5, 0.33],
    features: {
      domain: "billing-portal.example.net",
      input_type: "url",
      uses_https: true,
      uses_ip: false,
      keyword_count: 4,
      special_char_count: 3,
      path_depth: 2,
      metadata: { source_name: "case import" },
    },
  },
  {
    id: "seed-3",
    url: "https://docs.company.test/security-advisory",
    timestamp: "2026-05-08T22:36:00.000Z",
    cluster_id: "TM-03",
    threat_score: 0.18,
    confidence_score: 0.82,
    label: "safe",
    severity: "low",
    action: "ALLOW",
    fingerprint: [0.2, 0.12, 0.22, 0.1, 0.14, 0.18, 0.08],
    features: {
      domain: "docs.company.test",
      input_type: "url",
      uses_https: true,
      uses_ip: false,
      keyword_count: 1,
      special_char_count: 1,
      path_depth: 1,
      metadata: { source_name: "manual" },
    },
  },
  {
    id: "seed-4",
    url: "http://172.16.4.22/login/verify/session",
    timestamp: "2026-05-08T18:06:00.000Z",
    cluster_id: "TM-41",
    threat_score: 0.86,
    confidence_score: 0.84,
    label: "phishing",
    severity: "high",
    action: "BLOCK",
    fingerprint: [0.78, 1, 0.65, 0.28, 0.9, 0.64, 0.4],
    features: {
      domain: "172.16.4.22",
      input_type: "url",
      uses_https: false,
      uses_ip: true,
      keyword_count: 6,
      special_char_count: 4,
      path_depth: 3,
      metadata: { source_name: "sensor alpha" },
    },
  },
];

export function normalizeAttack(attack = {}, index = 0) {
  const score = clamp(attack.threat_score ?? attack.score ?? 0);
  const confidence = clamp(attack.confidence_score ?? attack.confidence ?? score);
  const features = attack.features || {};
  return {
    id: attack.id || attack.attack_id || `attack-${index}`,
    url: attack.url || attack.input_url || attack.input_content || attack.content || "unknown target",
    timestamp: attack.timestamp || new Date(Date.now() - index * 3600000).toISOString(),
    cluster_id: attack.cluster_id || attack.cluster?.cluster_id || "TM-00",
    threat_score: score,
    confidence_score: confidence,
    label: attack.label || (score > 0.72 ? "phishing" : score > 0.4 ? "suspicious" : "safe"),
    severity: attack.severity || attack.detection?.severity || (score > 0.72 ? "high" : "low"),
    action: attack.action || attack.recommended_action || "MONITOR",
    fingerprint: attack.fingerprint || [score, confidence, 0.4, 0.32, 0.56, 0.44, 0.25],
    features,
    graph: attack.graph,
    evolution: attack.evolution,
  };
}

export function withSeedData(attacks = []) {
  const normalized = attacks.map(normalizeAttack);
  return normalized.length ? normalized : seedAttacks.map(normalizeAttack);
}

export function buildTrendData(attacks = []) {
  const source = withSeedData(attacks).slice().reverse();
  const buckets = source.slice(-8).map((attack, index) => ({
    name: `T-${Math.max(0, source.length - index)}`,
    threats: Math.round(attack.threat_score * 100),
    phishing: attack.label === "phishing" ? Math.round(attack.threat_score * 100) : 0,
    confidence: Math.round(attack.confidence_score * 100),
  }));
  return buckets.length ? buckets : [];
}

export function deriveClusters(attacks = []) {
  const grouped = new Map();
  withSeedData(attacks).forEach((attack) => {
    const key = attack.cluster_id || "TM-00";
    const current = grouped.get(key) || [];
    current.push(attack);
    grouped.set(key, current);
  });

  return Array.from(grouped.entries())
    .map(([clusterId, items]) => {
      const scores = items.map((item) => item.threat_score);
      const firstSeen = items.reduce((min, item) => (item.timestamp < min ? item.timestamp : min), items[0].timestamp);
      const lastSeen = items.reduce((max, item) => (item.timestamp > max ? item.timestamp : max), items[0].timestamp);
      const avg = average(scores);
      return {
        id: clusterId,
        cluster_id: clusterId,
        riskLevel: avg >= 0.72 ? "Critical" : avg >= 0.45 ? "Elevated" : "Low",
        riskTone: getThreatTone("", avg),
        attackCount: items.length,
        similarityScore: clamp(average(items.map((item) => item.confidence_score || item.threat_score))),
        firstSeen,
        lastSeen,
        domains: [...new Set(items.map((item) => item.features?.domain).filter(Boolean))],
        attacks: items,
      };
    })
    .sort((a, b) => b.similarityScore - a.similarityScore);
}

export function buildDashboardModel(attacks = []) {
  const source = withSeedData(attacks);
  const clusters = deriveClusters(source);
  const phishing = source.filter((attack) => attack.label === "phishing").length;
  const suspicious = source.filter((attack) => attack.label === "suspicious").length;
  const safe = Math.max(0, source.length - phishing - suspicious);
  const avgScore = average(source.map((attack) => attack.threat_score));
  return {
    totalThreats: source.length,
    phishingDetected: phishing,
    activeClusters: clusters.length,
    trendScore: avgScore,
    trendData: buildTrendData(source),
    riskPie: [
      { name: "Safe", value: safe, color: "var(--color-success)" },
      { name: "Suspicious", value: suspicious, color: "var(--color-warning)" },
      { name: "Phishing", value: phishing, color: "var(--color-danger)" },
    ],
    clusterActivity: clusters.map((cluster) => ({
      name: cluster.cluster_id,
      attacks: cluster.attackCount,
      score: Math.round(cluster.similarityScore * 100),
    })),
    recent: source.slice(0, 8),
  };
}

export function deriveTimeline(attacks = []) {
  const source = withSeedData(attacks).slice(0, 8);
  return source.map((attack, index) => ({
    id: `timeline-${attack.id}`,
    title:
      index === 0
        ? "Behavioral fingerprint captured"
        : `${readableLabel(attack.label)} activity linked to ${attack.cluster_id}`,
    timestamp: attack.timestamp,
    cluster_id: attack.cluster_id,
    score: attack.threat_score,
    description:
      attack.threat_score > 0.7
        ? "Credential language, risky routing, and infrastructure overlap increased the cluster risk profile."
        : "Observed traits remain within monitored thresholds with limited drift.",
    drift: Math.round((attack.fingerprint?.[index % attack.fingerprint.length] || attack.threat_score) * 100),
  }));
}

export function deriveGraph(attacks = []) {
  const source = withSeedData(attacks).slice(0, 10);
  const nodes = new Map();
  const edges = [];

  function addNode(id, type, label, meta = {}) {
    if (!nodes.has(id)) nodes.set(id, { id, type, label, ...meta });
  }

  source.forEach((attack, index) => {
    const clusterId = `cluster:${attack.cluster_id}`;
    const domain = attack.features?.domain || URLSearchSafe(attack.url).hostname || `entity-${index}`;
    const domainId = `domain:${domain}`;
    const fingerprintId = `fingerprint:${attack.id}`;
    addNode(clusterId, "cluster", attack.cluster_id, { score: attack.threat_score });
    addNode(domainId, attack.features?.uses_ip ? "ip" : "domain", domain, { score: attack.threat_score });
    addNode(fingerprintId, "fingerprint", `FP-${String(index + 1).padStart(2, "0")}`, {
      score: attack.confidence_score,
    });
    edges.push({ id: `${domainId}-${clusterId}`, source: domainId, target: clusterId, relation: "behavioral connection" });
    edges.push({ id: `${fingerprintId}-${clusterId}`, source: fingerprintId, target: clusterId, relation: "similarity" });
  });

  return { nodes: Array.from(nodes.values()), edges };
}

function URLSearchSafe(value) {
  try {
    return new URL(value);
  } catch {
    return { hostname: "" };
  }
}

export function buildReports(attacks = []) {
  const dashboard = buildDashboardModel(attacks);
  const clusters = deriveClusters(attacks);
  const score = dashboard.trendScore;
  return [
    {
      id: "exec-intel",
      title: "Executive Threat Intelligence Brief",
      generatedAt: new Date().toISOString(),
      riskScore: score,
      summary:
        "TraceMind AI identified behavior-linked phishing indicators, clustered repeated infrastructure traits, and prioritized response actions for analyst review.",
      recommendations: [
        "Block critical clusters with repeated credential collection patterns.",
        "Monitor elevated clusters for new domain and IP reuse.",
        "Export current indicators into SIEM enrichment workflows.",
      ],
      metrics: dashboard,
      clusters,
    },
  ];
}

