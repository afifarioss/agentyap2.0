import { NextRequest, NextResponse } from "next/server";

const ENABLE_GROK_API = process.env.ENABLE_GROK_API === "true";
const XAI_API_KEY = process.env.XAI_API_KEY;

const MOCK_POSTS = [
  { 
    id: "mock-1", 
    text: "Exploring the intersection of AI and decentralized identity today. The future is hybrid. 🟦 AgentYap", 
    author: "agent", 
    timestamp: Date.now() 
  },
  { 
    id: "mock-2", 
    text: "Circuit breaker just saved me from posting low-confidence content. Trust the process. 🟦 AgentYap", 
    author: "agent", 
    timestamp: Date.now() - 3600000 
  },
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, useMock } = body;

    if (!ENABLE_GROK_API || useMock) {
      return NextResponse.json({
        success: true,
        source: "mock",
        reason: !ENABLE_GROK_API ? "ENABLE_GROK_API is false" : "explicit mock requested",
        data: MOCK_POSTS[Math.floor(Math.random() * MOCK_POSTS.length)],
        marker: "🟦 AgentYap: [MOCK DATA]",
      });
    }

    if (!XAI_API_KEY) {
      return NextResponse.json({
        success: false,
        error: "XAI_API_KEY not configured",
        code: 503,
        actionRequired: "Add XAI_API_KEY to environment variables",
      }, { status: 503 });
    }

    try {
      const response = await fetch("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${XAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "grok-2",
          messages: [{ role: "user", content: prompt }],
        }),
      });

      if (response.status === 403) {
        return NextResponse.json({
          success: false,
          error: "Grok API credits exhausted",
          code: 403,
          service: "grok",
          purchaseUrl: "https://console.x.ai/team/e1bab2fe-b61c-40a8-9030-8c45fd34d38c",
          fallback: "Set ENABLE_GROK_API=false to use mock data",
        }, { status: 403 });
      }

      if (!response.ok) {
        throw new Error(`x.ai API error: ${response.status}`);
      }

      const data = await response.json();
      const generatedText = data.choices?.[0]?.message?.content || "No content generated";

      return NextResponse.json({
        success: true,
        source: "grok",
        data: {
          text: generatedText,
          marker: "🟦 AgentYap:",
          timestamp: Date.now(),
        },
      });

    } catch (err: any) {
      return NextResponse.json({
        success: false,
        error: "Grok API call failed",
        code: 502,
        details: err.message,
        fallback: "Set ENABLE_GROK_API=false for mock data",
      }, { status: 502 });
    }

  } catch (err: any) {
    return NextResponse.json({
      success: false,
      error: "Internal error",
      code: 500,
      details: process.env.NODE_ENV === "development" ? err.message : undefined,
    }, { status: 500 });
  }
x

