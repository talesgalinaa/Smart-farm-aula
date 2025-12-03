import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Returns a realistic-ish mock payload for UI testing
  const now = Date.now();

  const mockData = {
    temperature: Number((20 + Math.random() * 8).toFixed(1)),
    humidity: Number((40 + Math.random() * 30).toFixed(1)),
    steam: Math.round(20 + Math.random() * 80),
    light: Math.round(20 + Math.random() * 80),
    soil: Math.round(30 + Math.random() * 60),
    water: Math.round(50 + Math.random() * 50),
    timestamp: now,
  };

  return NextResponse.json({ success: true, data: mockData, timestamp: now });
}
