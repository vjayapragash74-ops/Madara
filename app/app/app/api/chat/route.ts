import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const message =
      typeof body.message === "string" ? body.message.trim() : "";

    const provider =
      typeof body.provider === "string" ? body.provider : "openai";

    const model =
      typeof body.model === "string" ? body.model : "";

    if (!message || message.length > 12000) {
      return NextResponse.json(
        { error: "Enter a message under 12,000 characters." },
        { status: 400 }
      );
    }

    if (provider === "openai") {
      const key = process.env.OPENAI_API_KEY;

      if (!key) {
        return NextResponse.json(
          { error: "OpenAI API key is not configured." },
          { status: 500 }
        );
      }

      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: model || "gpt-4o-mini",
            messages: [{ role: "user", content: message }],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return NextResponse.json(
          { error: data.error?.message || "OpenAI request failed." },
          { status: response.status }
        );
      }

      return NextResponse.json({
        reply: data.choices?.[0]?.message?.content || "",
      });
    }

    if (provider === "claude") {
      const key = process.env.ANTHROPIC_API_KEY;

      if (!key) {
        return NextResponse.json(
          { error: "Claude API key is not configured." },
          { status: 500 }
        );
      }

      const response = await fetch(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: {
            "x-api-key": key,
            "anthropic-version": "2023-06-01",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: model || "claude-3-5-haiku-latest",
            max_tokens: 2048,
            messages: [{ role: "user", content: message }],
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        return NextResponse.json(
          { error: data.error?.message || "Claude request failed." },
          { status: response.status }
        );
      }

      return NextResponse.json({
        reply:
          data.content
            ?.filter((item: { type: string }) => item.type === "text")
            .map((item: { text: string }) => item.text)
            .join("\n") || "",
      });
    }

    return NextResponse.json(
      { error: "Unsupported provider." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process your request." },
      { status: 500 }
    );
  }
}
