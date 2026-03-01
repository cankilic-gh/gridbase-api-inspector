import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { addSharedFile, canUploadToSpace, MAX_SHARED_FILE_SIZE } from "@/lib/store";
import { SharedFile } from "@/lib/types";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: spaceId } = await params;

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const uploaded: Omit<SharedFile, "base64Data">[] = [];
  const errors: string[] = [];

  for (const [, value] of formData.entries()) {
    if (!(value instanceof File)) continue;
    const file = value;

    if (file.size > MAX_SHARED_FILE_SIZE) {
      errors.push(`${file.name}: exceeds 10 MB limit`);
      continue;
    }

    const check = canUploadToSpace(spaceId, file.size);
    if (!check.ok) {
      errors.push(`${file.name}: ${check.reason}`);
      continue;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const sharedFile: SharedFile = {
      id: nanoid(12),
      spaceId,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      size: file.size,
      base64Data: buffer.toString("base64"),
      uploadedAt: new Date().toISOString(),
    };

    addSharedFile(spaceId, sharedFile);
    const { base64Data: _, ...meta } = sharedFile;
    uploaded.push(meta);
  }

  if (uploaded.length === 0 && errors.length > 0) {
    return NextResponse.json({ error: errors.join("; ") }, { status: 400 });
  }

  return NextResponse.json({ success: true, files: uploaded, errors });
}
