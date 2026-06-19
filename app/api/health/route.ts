import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const neynarKey = process.env.NEYNAR_API_KEY ? "configured" : "missing";
  const xaiKey = process.env.XAI_API_KEY ? "configured" : "missing";
  const grokEnabled = process.env.ENABLE_GROK_API === "true";

  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    services: {
      neynar_fid: {
        status: "live",
        source: "on-chain (IdRegistry)",
        note: "Bypasses paid API"
      },
      neynar_casts: {
        status: neynarKey === "configured" ? "live" : "degraded",
        note: "Free tier only"
      },
      grok: {
        status: grokEnabled ? "live" : "mocked",
        mode: grokEnabled ? "API" : "MOCK DATA",
        note: grokEnabled ? "Using x.ai API" : "Set ENABLE_GROK_API=true for live"
      }
    },
    features: {
      mock_mode: !grokEnabled,
      onchain_fid_lookup: true,
      circuit_breaker: true,
      tiered_autonomy: true
    }
  });
}
x
