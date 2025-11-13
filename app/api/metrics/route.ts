import { NextResponse } from "next/server";
import { getMetrics } from "@/lib/metricsStore";

export function GET() {
  return NextResponse.json(getMetrics());
}
