/* ── API client for the builder backend ──────────────────────────────────── */

import type {
  PipelineConfig,
  PipelineOut,
  RegistryResponse,
  RegistryMcpServer,
} from "@/types";

// All requests go through the Next.js rewrite proxy (/api/backend/* → backend).
// This avoids CORS entirely — the browser talks to the same origin (localhost:3002)
// and Next.js forwards the request to the backend server.
const API = "/api/backend";

async function json<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${url}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  if (res.status === 204) return undefined as unknown as T;
  return res.json() as Promise<T>;
}

export const api = {
  /* ── Registry ──────────────────────────────────────────────────────── */
  getRegistry: () => json<RegistryResponse>("/builder/registry"),

  /* ── Pipeline CRUD ─────────────────────────────────────────────────── */
  createPipeline: (name: string, config: PipelineConfig) =>
    json<PipelineOut>("/builder/pipelines", {
      method: "POST",
      body: JSON.stringify({ name, config }),
    }),

  listPipelines: () => json<PipelineOut[]>("/builder/pipelines"),

  getPipeline: (id: string) => json<PipelineOut>(`/builder/pipelines/${id}`),

  updatePipeline: (
    id: string,
    data: { name?: string; description?: string; config?: PipelineConfig }
  ) =>
    json<PipelineOut>(`/builder/pipelines/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deletePipeline: (id: string) =>
    json<void>(`/builder/pipelines/${id}`, { method: "DELETE" }),

  /* ── Export ─────────────────────────────────────────────────────────── */
  exportPipeline: async (id: string): Promise<string> => {
    const res = await fetch(`${API}/builder/pipelines/${id}/export`);
    if (!res.ok) throw new Error("Export failed");
    return res.text();
  },

  /* ── Run (SSE) ─────────────────────────────────────────────────────── */
  runPipeline: (id: string, inputText: string, sessionId?: string) =>
    fetch(`${API}/builder/pipelines/${id}/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ input_text: inputText, session_id: sessionId }),
    }),

  /* ── MCP Server CRUD ────────────────────────────────────────────────── */
  listMcpServers: () => json<RegistryMcpServer[]>("/builder/mcp-servers"),

  createMcpServer: (data: Omit<RegistryMcpServer, "id">) =>
    json<RegistryMcpServer>("/builder/mcp-servers", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateMcpServer: (id: string, data: Partial<Omit<RegistryMcpServer, "id">>) =>
    json<RegistryMcpServer>(`/builder/mcp-servers/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteMcpServer: (id: string) =>
    json<void>(`/builder/mcp-servers/${id}`, { method: "DELETE" }),
};
