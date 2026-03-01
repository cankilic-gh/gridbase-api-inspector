import { NextRequest, NextResponse } from "next/server";
import { getSharedFile, deleteSharedFile } from "@/lib/store";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string; fileId: string }> }) {
  const { id: spaceId, fileId } = await params;

  const file = getSharedFile(spaceId, fileId);
  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const buffer = Buffer.from(file.base64Data, "base64");

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": file.mimeType,
      "Content-Disposition": `attachment; filename="${encodeURIComponent(file.fileName)}"`,
      "Content-Length": String(buffer.length),
    },
  });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string; fileId: string }> }) {
  const { id: spaceId, fileId } = await params;

  const deleted = deleteSharedFile(spaceId, fileId);
  if (!deleted) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
