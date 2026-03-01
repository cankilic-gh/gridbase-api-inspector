import { CapturedRequest, ResponseConfig, DEFAULT_RESPONSE_CONFIG } from "./types";

const MAX_REQUESTS_PER_ENDPOINT = 50;
const MAX_ENDPOINT_AGE_MS = 24 * 60 * 60 * 1000;

const requestStore = new Map<string, CapturedRequest[]>();
const responseConfigStore = new Map<string, ResponseConfig>();
const endpointTimestamps = new Map<string, number>();

function cleanupOldEndpoints() {
  const now = Date.now();
  for (const [id, timestamp] of endpointTimestamps) {
    if (now - timestamp > MAX_ENDPOINT_AGE_MS) {
      requestStore.delete(id);
      responseConfigStore.delete(id);
      endpointTimestamps.delete(id);
    }
  }
}

export function addRequest(endpointId: string, request: CapturedRequest): void {
  cleanupOldEndpoints();
  endpointTimestamps.set(endpointId, Date.now());

  const existing = requestStore.get(endpointId) || [];
  existing.unshift(request);

  if (existing.length > MAX_REQUESTS_PER_ENDPOINT) {
    existing.length = MAX_REQUESTS_PER_ENDPOINT;
  }

  requestStore.set(endpointId, existing);
}

export function getRequests(endpointId: string, since?: string): CapturedRequest[] {
  const requests = requestStore.get(endpointId) || [];
  if (since) {
    const sinceDate = new Date(since).getTime();
    return requests.filter((r) => new Date(r.timestamp).getTime() > sinceDate);
  }
  return requests;
}

export function clearRequests(endpointId: string): void {
  requestStore.set(endpointId, []);
}

export function getResponseConfig(endpointId: string): ResponseConfig {
  return responseConfigStore.get(endpointId) || { ...DEFAULT_RESPONSE_CONFIG };
}

export function setResponseConfig(endpointId: string, config: ResponseConfig): void {
  responseConfigStore.set(endpointId, config);
}
