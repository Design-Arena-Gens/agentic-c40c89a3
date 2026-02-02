import { NextResponse } from "next/server";
import pdfParse from "pdf-parse";
import { createSession } from "../../../lib/session-store";
import { chunkText, sanitizeText } from "../../../lib/text";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const startedAt = Date.now();
    const formData = await request.formData();
    const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json({ error: "No PDF files were provided." }, { status: 400 });
    }

    const fileChunks = [];

    for (const file of files) {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        continue;
      }

      const arrayBuffer = await file.arrayBuffer();
      const pdfBuffer = Buffer.from(arrayBuffer);
      const parsed = await pdfParse(pdfBuffer);
      const sanitized = sanitizeText(parsed.text ?? "");

      if (!sanitized) {
        continue;
      }

      const chunks = chunkText(sanitized, { chunkSize: 350, overlap: 50 });

      if (chunks.length === 0) {
        continue;
      }

      fileChunks.push({
        fileName: file.name,
        chunks
      });
    }

    if (fileChunks.length === 0) {
      return NextResponse.json(
        { error: "Unable to parse text from the supplied PDFs." },
        { status: 422 }
      );
    }

    const processingTimeMs = Date.now() - startedAt;
    const summary = createSession({ fileChunks, processingTimeMs });

    return NextResponse.json({ summary });
  } catch (error) {
    console.error("PDF analysis failed:", error);
    return NextResponse.json(
      { error: "The PDF analysis pipeline failed. Try again with different files." },
      { status: 500 }
    );
  }
}
