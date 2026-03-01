import { NextRequest, NextResponse } from "next/server";
import { getSharedFiles, getSpaceUsage } from "@/lib/store";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: spaceId } = await params;

  const files = getSharedFiles(spaceId);
  const usage = getSpaceUsage(spaceId);

  return NextResponse.json({ files, usage }, {
    headers: { "Cache-Control": "no-store" },
  });
}
