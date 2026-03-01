export interface CapturedRequest {
  id: string;
  endpointId: string;
  method: string;
  headers: Record<string, string>;
  body: string | null;
  parsedBody: unknown | null;
  queryParams: Record<string, string>;
  contentType: string | null;
  sourceIp: string | null;
  timestamp: string;
  bodySize: number;
}

export interface ResponseConfig {
  statusCode: number;
  body: string;
  headers: Record<string, string>;
  delay: number;
}

export const DEFAULT_RESPONSE_CONFIG: ResponseConfig = {
  statusCode: 200,
  body: JSON.stringify({ status: "received" }, null, 2),
  headers: { "Content-Type": "application/json" },
  delay: 0,
};
