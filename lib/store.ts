import { CapturedRequest, CapturedFile, SharedFile, ResponseConfig, DEFAULT_RESPONSE_CONFIG } from "./types";

const MAX_REQUESTS_PER_ENDPOINT = 50;
const MAX_ENDPOINT_AGE_MS = 24 * 60 * 60 * 1000;
const MAX_FILE_SIZE_PER_ENDPOINT = 50 * 1024 * 1024;

// File sharing hub constants
const MAX_SHARED_FILE_SIZE = 10 * 1024 * 1024;
const MAX_SPACE_SIZE = 100 * 1024 * 1024;
const MAX_FILES_PER_SPACE = 20;

const requestStore = new Map<string, CapturedRequest[]>();
const responseConfigStore = new Map<string, ResponseConfig>();
const endpointTimestamps = new Map<string, number>();
const endpointFileSizes = new Map<string, number>();

// File sharing hub stores
const fileSpaceStore = new Map<string, SharedFile[]>();
const fileSpaceTimestamps = new Map<string, number>();
const fileSpaceSizes = new Map<string, number>();

function cleanupOldEndpoints() {
  const now = Date.now();
  for (const [id, timestamp] of endpointTimestamps) {
    if (now - timestamp > MAX_ENDPOINT_AGE_MS) {
      requestStore.delete(id);
      responseConfigStore.delete(id);
      endpointFileSizes.delete(id);
      endpointTimestamps.delete(id);
    }
  }
  for (const [id, timestamp] of fileSpaceTimestamps) {
    if (now - timestamp > MAX_ENDPOINT_AGE_MS) {
      fileSpaceStore.delete(id);
      fileSpaceSizes.delete(id);
      fileSpaceTimestamps.delete(id);
    }
  }
}

export function getEndpointFileSize(endpointId: string): number {
  return endpointFileSizes.get(endpointId) || 0;
}

export function canStoreFiles(endpointId: string, additionalBytes: number): boolean {
  return getEndpointFileSize(endpointId) + additionalBytes <= MAX_FILE_SIZE_PER_ENDPOINT;
}

export function addRequest(endpointId: string, request: CapturedRequest): void {
  cleanupOldEndpoints();
  endpointTimestamps.set(endpointId, Date.now());

  const existing = requestStore.get(endpointId) || [];

  if (request.files && request.files.length > 0) {
    const fileBytes = request.files.reduce((sum, f) => sum + f.size, 0);
    endpointFileSizes.set(endpointId, getEndpointFileSize(endpointId) + fileBytes);
  }

  existing.unshift(request);

  if (existing.length > MAX_REQUESTS_PER_ENDPOINT) {
    const removed = existing.splice(MAX_REQUESTS_PER_ENDPOINT);
    for (const r of removed) {
      if (r.files) {
        const freed = r.files.reduce((sum, f) => sum + f.size, 0);
        const current = endpointFileSizes.get(endpointId) || 0;
        endpointFileSizes.set(endpointId, Math.max(0, current - freed));
      }
    }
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

export function getFileFromRequest(endpointId: string, fileId: string): CapturedFile | null {
  const requests = requestStore.get(endpointId) || [];
  for (const req of requests) {
    if (req.files) {
      const file = req.files.find((f) => f.id === fileId);
      if (file) return file;
    }
  }
  return null;
}

export function getRequestsSanitized(endpointId: string, since?: string): CapturedRequest[] {
  const requests = getRequests(endpointId, since);
  return requests.map((req) => {
    if (!req.files || req.files.length === 0) return req;
    return {
      ...req,
      files: req.files.map(({ base64Data: _, ...rest }) => ({ ...rest, base64Data: "" })),
    };
  });
}

// --- File Sharing Hub ---

export { MAX_SHARED_FILE_SIZE, MAX_FILES_PER_SPACE };

export function canUploadToSpace(spaceId: string, bytes: number): { ok: boolean; reason?: string } {
  const files = fileSpaceStore.get(spaceId) || [];
  if (files.length >= MAX_FILES_PER_SPACE) return { ok: false, reason: "Max 20 files per space" };
  if (bytes > MAX_SHARED_FILE_SIZE) return { ok: false, reason: "File exceeds 10 MB limit" };
  const used = fileSpaceSizes.get(spaceId) || 0;
  if (used + bytes > MAX_SPACE_SIZE) return { ok: false, reason: "Space storage limit (100 MB) exceeded" };
  return { ok: true };
}

export function addSharedFile(spaceId: string, file: SharedFile): void {
  cleanupOldEndpoints();
  fileSpaceTimestamps.set(spaceId, Date.now());
  const files = fileSpaceStore.get(spaceId) || [];
  files.push(file);
  fileSpaceStore.set(spaceId, files);
  fileSpaceSizes.set(spaceId, (fileSpaceSizes.get(spaceId) || 0) + file.size);
}

export function getSharedFiles(spaceId: string): Omit<SharedFile, "base64Data">[] {
  const files = fileSpaceStore.get(spaceId) || [];
  return files.map(({ base64Data: _, ...rest }) => rest);
}

export function getSharedFile(spaceId: string, fileId: string): SharedFile | null {
  const files = fileSpaceStore.get(spaceId) || [];
  return files.find((f) => f.id === fileId) || null;
}

export function deleteSharedFile(spaceId: string, fileId: string): boolean {
  const files = fileSpaceStore.get(spaceId) || [];
  const idx = files.findIndex((f) => f.id === fileId);
  if (idx === -1) return false;
  const removed = files.splice(idx, 1)[0];
  fileSpaceStore.set(spaceId, files);
  const current = fileSpaceSizes.get(spaceId) || 0;
  fileSpaceSizes.set(spaceId, Math.max(0, current - removed.size));
  return true;
}

export function getSpaceUsage(spaceId: string): { used: number; limit: number; fileCount: number } {
  return {
    used: fileSpaceSizes.get(spaceId) || 0,
    limit: MAX_SPACE_SIZE,
    fileCount: (fileSpaceStore.get(spaceId) || []).length,
  };
}
