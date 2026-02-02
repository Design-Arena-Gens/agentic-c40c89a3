import { NextResponse } from "next/server";
import { composeAnswer, rankChunks } from "../../../lib/answer";
import { getSession } from "../../../lib/session-store";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as {
      sessionId?: string;
      question?: string;
    };

    const sessionId = payload?.sessionId?.trim();
    const question = payload?.question?.trim();

    if (!sessionId) {
      return NextResponse.json({ error: "Missing session identifier." }, { status: 400 });
    }

    if (!question) {
      return NextResponse.json({ error: "Question cannot be empty." }, { status: 400 });
    }

    const session = getSession(sessionId);

    if (!session) {
      return NextResponse.json({ error: "Session expired. Re-upload your PDFs." }, { status: 404 });
    }

    const rankedChunks = rankChunks(session, question, 6);
    const answer = composeAnswer(question, rankedChunks);

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("Question answering failed:", error);
    return NextResponse.json(
      { error: "The assistant could not process that question. Try again shortly." },
      { status: 500 }
    );
  }
}
