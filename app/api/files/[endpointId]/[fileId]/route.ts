import { NextRequest, NextResponse } from "next/server";
import { getFileFromRequest } from "@/lib/store";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ endpointId: string; fileId: string }> }
) {
  const { endpointId, fileId } = await params;
  const file = getFileFromRequest(endpointId, fileId);

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const buffer = Buffer.from(file.base64Data, "base64");

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `inline; filename="${encodeURIComponent(file.fileName)}"`,
      "Content-Length": String(buffer.length),
      "Cache-Control": "private, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
