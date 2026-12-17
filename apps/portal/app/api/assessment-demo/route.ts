import { timingSafeEqual } from "node:crypto";

import {
  generateDemoAssessment,
} from "@/lib/governance/assessment";

export async function POST(request: Request) {
  const headers = {
    "Cache-Control": "no-store",
  };

  if (process.env.NODE_ENV !== "development") {
    return Response.json(
      { message: "Not found." },
      { status: 404, headers }
    );
  }

  const expected = process.env.INTEGRATION_CHECK_KEY;
  const supplied = request.headers.get("x-diagnostic-key");

  const diagnosticAuthorised = Boolean(
    expected &&
    supplied &&
    Buffer.byteLength(expected) === Buffer.byteLength(supplied) &&
    timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(supplied)
    )
  );

  const localBrowserAuthorised =
    process.env.FORGEIQ_LOCAL_UI_DEMO === "1" &&
    request.headers.get("host") === "127.0.0.1:3001" &&
    request.headers.get("origin") === "http://127.0.0.1:3001";

  if (!diagnosticAuthorised && !localBrowserAuthorised) {
    return Response.json(
      { message: "Unauthorised assessment request." },
      { status: 401, headers }
    );
  }

  try {
    const result = await generateDemoAssessment();

    return Response.json(result, { headers });
  } catch (error) {
    console.error(
      "Governance assessment failed:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return Response.json(
      {
        status: "failed",
        message: "Governance assessment could not be completed.",
      },
      { status: 503, headers }
    );
  }
}
