import { create } from "zustand";
import {
  analyzeThreat,
  fetchAllIntelligence,
  fetchDashboard,
  fetchHealth,
  getErrorMessage,
} from "@/services/api";
import {
  buildDashboardModel,
  buildReports,
  deriveClusters,
  deriveGraph,
  deriveTimeline,
  withSeedData,
} from "@/utils/mockData";

function safeGetItem(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : value;
  } catch {
    return fallback;
  }
}

function safeParse(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

export const useTraceStore = create((set, get) => ({
  history: [],
  dashboard: buildDashboardModel([]),
  clusters: deriveClusters([]),
  timeline: deriveTimeline([]),
  graph: deriveGraph([]),
  reports: buildReports([]),
  currentResult: null,
  apiStatus: "checking",
  isLoading: false,
  isAnalyzing: false,
  error: "",
  sensitivity: Number(safeGetItem("tracemind-sensitivity", "72")) || 72,
  notifications: safeParse(safeGetItem("tracemind-notifications", ""), {
    critical: true,
    cluster: true,
    digest: false,
  }),
  theme: safeGetItem("tracemind-theme", "dark"),
  user: safeParse(safeGetItem("tracemind-user", ""), null),
  isAuthenticated: !!safeParse(safeGetItem("tracemind-user", ""), null),

  setTheme: (theme) => {
    set({ theme });
    localStorage.setItem("tracemind-theme", theme);
  },
  setSensitivity: (value) => {
    const sensitivity = Number(value) || 0;
    set({ sensitivity });
    localStorage.setItem("tracemind-sensitivity", sensitivity);
  },
  toggleNotification: (key) => {
    set((state) => {
      const notifications = {
        ...state.notifications,
        [key]: !state.notifications[key],
      };
      localStorage.setItem("tracemind-notifications", JSON.stringify(notifications));
      return { notifications };
    });
  },
  login: (user) => {
    set({ user, isAuthenticated: true });
    localStorage.setItem("tracemind-user", JSON.stringify(user));
  },
  logout: () => {
    set({ user: null, isAuthenticated: false });
    localStorage.removeItem("tracemind-user");
  },

  checkHealth: async () => {
    try {
      await fetchHealth();
      set({ apiStatus: "online" });
    } catch {
      set({ apiStatus: "offline" });
    }
  },

  loadAll: async () => {
    set({ isLoading: true, error: "" });
    try {
      const data = await fetchAllIntelligence();
      set({ ...data, isLoading: false, apiStatus: "online" });
    } catch (error) {
      const message = getErrorMessage(error);
      const history = withSeedData(get().history);
      set({
        history,
        dashboard: buildDashboardModel(history),
        clusters: deriveClusters(history),
        timeline: deriveTimeline(history),
        graph: deriveGraph(history),
        reports: buildReports(history),
        isLoading: false,
        apiStatus: "offline",
        error: message,
      });
    }
  },

  refreshDashboard: async () => {
    set({ isLoading: true });
    try {
      const dashboard = await fetchDashboard();
      set({ dashboard, isLoading: false, apiStatus: "online" });
    } catch {
      set({ dashboard: buildDashboardModel(get().history), isLoading: false });
    }
  },

  analyze: async (payload) => {
    set({ isAnalyzing: true, error: "" });
    try {
      const result = await analyzeThreat(payload);
      const history = withSeedData([result, ...get().history]);
      set({
        currentResult: result,
        history,
        dashboard: buildDashboardModel(history),
        clusters: deriveClusters(history),
        timeline: deriveTimeline(history),
        graph: result.graph || deriveGraph(history),
        reports: buildReports(history),
        isAnalyzing: false,
        apiStatus: "online",
      });
      return result;
    } catch (error) {
      const message = getErrorMessage(error);
      set({ error: message, isAnalyzing: false, apiStatus: "offline" });
      throw new Error(message);
    }
  },
}));
