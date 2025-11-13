import { NextResponse } from "next/server";
import { appendCallLogToSheet } from "@/lib/googleSheets";
import { recordCallMetrics } from "@/lib/metricsStore";
import { CallLogPayload } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CallLogPayload;
    if (!body?.callId) {
      return NextResponse.json({ error: "callId missing" }, { status: 400 });
    }

    recordCallMetrics(body);

    try {
      await appendCallLogToSheet(body);
    } catch (sheetError) {
      console.warn("[log-call] Google Sheets append failed:", sheetError);
      return NextResponse.json(
        {
          ok: true,
          warning:
            "Call saved locally but nicht in Google Sheets. Bitte Credentials prüfen."
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[log-call] error", error);
    return NextResponse.json({ error: "Internal log error" }, { status: 500 });
  }
}
