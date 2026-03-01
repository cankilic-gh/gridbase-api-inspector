import { NextRequest, NextResponse } from "next/server";
import { getResponseConfig, setResponseConfig } from "@/lib/store";
import { ResponseConfig } from "@/lib/types";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;
  return NextResponse.json(getResponseConfig(endpointId));
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;

  try {
    const config: ResponseConfig = await req.json();

    if (config.statusCode < 100 || config.statusCode > 599) {
      return NextResponse.json({ error: "Invalid status code" }, { status: 400 });
    }

    if (config.delay < 0 || config.delay > 10000) {
      return NextResponse.json({ error: "Delay must be 0-10000ms" }, { status: 400 });
    }

    setResponseConfig(endpointId, {
      statusCode: config.statusCode,
      body: config.body || "",
      headers: config.headers || {},
      delay: config.delay || 0,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Invalid config" }, { status: 400 });
  }
}
