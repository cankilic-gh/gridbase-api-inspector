import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: endpointId } = await params;

  let testConfig = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      test: true,
      message: "Hello from GridBase API Inspector",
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

  const baseUrl = req.nextUrl.origin;
  const hookUrl = `${baseUrl}/api/hook/${endpointId}`;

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
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Failed to send test request" },
      { status: 500 }
    );
  }
}
