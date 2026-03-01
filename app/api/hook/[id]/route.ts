import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { addRequest, getResponseConfig, canStoreFiles } from "@/lib/store";
import { CapturedRequest, CapturedFile } from "@/lib/types";

const MAX_BODY_SIZE = 1024 * 1024;
const MAX_FILE_REQUEST_SIZE = 10 * 1024 * 1024;

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 100;
const RATE_WINDOW_MS = 60 * 60 * 1000;

function checkRateLimit(endpointId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(endpointId);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(endpointId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }

  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

async function handleRequest(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;

  if (!checkRateLimit(endpointId)) {
    return NextResponse.json(
      { error: "Rate limit exceeded. Max 100 requests per hour per endpoint." },
      { status: 429 }
    );
  }

  const headers: Record<string, string> = {};
  req.headers.forEach((value, key) => {
    headers[key] = value;
  });

  const queryParams: Record<string, string> = {};
  req.nextUrl.searchParams.forEach((value, key) => {
    queryParams[key] = value;
  });

  let body: string | null = null;
  let parsedBody: unknown | null = null;
  let bodySize = 0;
  let files: CapturedFile[] | undefined;

  if (req.method !== "GET" && req.method !== "HEAD" && req.method !== "OPTIONS") {
    const ct = req.headers.get("content-type") || "";

    if (ct.includes("multipart/form-data")) {
      try {
        const formData = await req.formData();
        const fields: Record<string, string> = {};
        const capturedFiles: CapturedFile[] = [];
        let totalFileSize = 0;

        for (const [key, value] of formData.entries()) {
          if (value instanceof File) {
            const buffer = Buffer.from(await value.arrayBuffer());
            totalFileSize += buffer.length;

            if (totalFileSize > MAX_FILE_REQUEST_SIZE) {
              return NextResponse.json(
                { error: "File upload too large. Max 10MB per request." },
                { status: 413 }
              );
            }

            capturedFiles.push({
              id: nanoid(10),
              fieldName: key,
              fileName: value.name,
              mimeType: value.type || "application/octet-stream",
              size: buffer.length,
              base64Data: buffer.toString("base64"),
            });
          } else {
            fields[key] = value;
          }
        }

        if (capturedFiles.length > 0) {
          if (!canStoreFiles(endpointId, totalFileSize)) {
            return NextResponse.json(
              { error: "Endpoint file storage limit reached (50MB). Clear old requests to free space." },
              { status: 507 }
            );
          }
          files = capturedFiles;
        }

        if (Object.keys(fields).length > 0) {
          parsedBody = fields;
          body = JSON.stringify(fields);
        }
        bodySize = totalFileSize + new TextEncoder().encode(body || "").length;
      } catch {
        body = null;
      }
    } else {
      try {
        const rawBody = await req.text();
        bodySize = new TextEncoder().encode(rawBody).length;

        if (bodySize > MAX_BODY_SIZE) {
          return NextResponse.json(
            { error: "Request body too large. Max 1MB." },
            { status: 413 }
          );
        }

        body = rawBody;

        if (ct.includes("application/json")) {
          try {
            parsedBody = JSON.parse(rawBody);
          } catch {
            parsedBody = null;
          }
        } else if (ct.includes("application/x-www-form-urlencoded")) {
          const formData: Record<string, string> = {};
          new URLSearchParams(rawBody).forEach((v, k) => {
            formData[k] = v;
          });
          parsedBody = formData;
        }
      } catch {
        body = null;
      }
    }
  }

  const sourceIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    null;

  const captured: CapturedRequest = {
    id: nanoid(10),
    endpointId,
    method: req.method,
    headers,
    body,
    parsedBody,
    queryParams,
    contentType: req.headers.get("content-type"),
    sourceIp,
    timestamp: new Date().toISOString(),
    bodySize,
    ...(files && { files }),
  };

  addRequest(endpointId, captured);

  const config = getResponseConfig(endpointId);

  if (config.delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(config.delay, 10000)));
  }

  const responseHeaders = new Headers();
  responseHeaders.set("Access-Control-Allow-Origin", "*");
  responseHeaders.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS,HEAD");
  responseHeaders.set("Access-Control-Allow-Headers", "*");

  for (const [key, value] of Object.entries(config.headers)) {
    responseHeaders.set(key, value);
  }

  return new NextResponse(config.body, {
    status: config.statusCode,
    headers: responseHeaders,
  });
}

export const GET = handleRequest;
export const POST = handleRequest;
export const PUT = handleRequest;
export const PATCH = handleRequest;
export const DELETE = handleRequest;
export const OPTIONS = handleRequest;
export const HEAD = handleRequest;
