import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;
  const baseUrl = req.nextUrl.origin;
  const hookUrl = `${baseUrl}/api/hook/${endpointId}`;

  const contentType = req.headers.get("content-type") || "";
  const isMultipart = contentType.includes("multipart/form-data");

  if (isMultipart) {
    const targetMethod = req.nextUrl.searchParams.get("method") || "POST";
    let customHeaders: Record<string, string> = {};
    try {
      const headersParam = req.nextUrl.searchParams.get("headers");
      if (headersParam) customHeaders = JSON.parse(headersParam);
    } catch {
      // ignore
    }

    const incomingForm = await req.formData();
    const forwardForm = new FormData();
    for (const [key, value] of incomingForm.entries()) {
      forwardForm.append(key, value);
    }

    const headers: Record<string, string> = {};
    for (const [k, v] of Object.entries(customHeaders)) {
      if (k.toLowerCase() !== "content-type") headers[k] = v;
    }

    try {
      await fetch(hookUrl, {
        method: targetMethod,
        headers,
        body: forwardForm,
      });
      return NextResponse.json({ success: true, message: "Test request sent" });
    } catch {
      return NextResponse.json(
        { success: false, error: "Failed to send test request" },
        { status: 500 }
      );
    }
  }

  let testConfig = {
    method: "POST",
    headers: { "Content-Type": "application/json" } as Record<string, string>,
    body: JSON.stringify({
      test: true,
      message: "Hello from APINspect",
      timestamp: new Date().toISOString(),
      data: { user: "inspector", action: "test_request" },
    }),
  };

  try {
    const customConfig = await req.json();
    if (customConfig.method) testConfig.method = customConfig.method;
    if (customConfig.headers) testConfig.headers = { ...testConfig.headers, ...customConfig.headers };
    if (customConfig.body !== undefined) testConfig.body = typeof customConfig.body === "string" ? customConfig.body : JSON.stringify(customConfig.body);
  } catch {
    // Use defaults
  }

  try {
    const fetchOptions: RequestInit = {
      method: testConfig.method,
      headers: testConfig.headers,
    };

    if (!["GET", "HEAD", "OPTIONS"].includes(testConfig.method)) {
      fetchOptions.body = testConfig.body;
    }

    await fetch(hookUrl, fetchOptions);

    return NextResponse.json({ success: true, message: "Test request sent" });
  } catch {
    return NextResponse.json(
      { success: false, error: "Failed to send test request" },
      { status: 500 }
    );
  }
}
