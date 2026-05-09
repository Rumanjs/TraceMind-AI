import axios from "axios";
import {
  buildDashboardModel,
  buildReports,
  deriveClusters,
  deriveGraph,
  deriveTimeline,
  withSeedData,
} from "@/utils/mockData";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 12000,
});

export function getApiBaseUrl() {
  return API_BASE_URL;
}

export function getErrorMessage(error) {
  if (error.response?.data?.detail) return error.response.data.detail;
  if (error.code === "ECONNABORTED") return "TraceMind API took too long to respond.";
  if (error.message === "Network Error") return "Cannot reach the TraceMind API on port 8000.";
  return error.message || "TraceMind request failed.";
}

export async function analyzeThreat(payload) {
  const response = await api.post("/analyze", payload);
  return response.data;
}

export async function fetchHealth() {
  const response = await api.get("/health");
  return response.data;
}

export async function fetchHistory() {
  const response = await api.get("/history");
  return response.data.attacks || [];
}

async function optionalGet(path) {
  try {
    const response = await api.get(path);
    return response.data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

export async function fetchDashboard() {
  const history = await fetchHistory();
  return buildDashboardModel(history);
}

export async function fetchClusters() {
  const data = await optionalGet("/clusters");
  if (data?.clusters) return data.clusters;
  const history = await fetchHistory();
  return deriveClusters(history);
}

export async function fetchTimeline() {
  const data = await optionalGet("/timeline");
  if (data?.timeline) return data.timeline;
  const history = await fetchHistory();
  return deriveTimeline(history);
}

export async function fetchGraph() {
  const data = await optionalGet("/graph");
  if (data?.graph) return data.graph;
  const history = await fetchHistory();
  return deriveGraph(history);
}

export async function fetchReports() {
  const data = await optionalGet("/reports");
  if (data?.reports) return data.reports;
  const history = await fetchHistory();
  return buildReports(history);
}

export async function fetchAllIntelligence() {
  const history = withSeedData(await fetchHistory());
  const [clustersData, timelineData, graphData, reportsData] = await Promise.all([
    optionalGet("/clusters"),
    optionalGet("/timeline"),
    optionalGet("/graph"),
    optionalGet("/reports"),
  ]);

  return {
    history,
    dashboard: buildDashboardModel(history),
    clusters: clustersData?.clusters || deriveClusters(history),
    timeline: timelineData?.timeline || deriveTimeline(history),
    graph: graphData?.graph || deriveGraph(history),
    reports: reportsData?.reports || buildReports(history),
  };
}

