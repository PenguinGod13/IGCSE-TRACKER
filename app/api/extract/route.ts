import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const fileType = req.headers.get("X-File-Type");
    const buffer = Buffer.from(await req.arrayBuffer());

    if (fileType === "docx") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      return NextResponse.json({ text: result.value });
    }

    if (fileType === "pdf") {
      // Dynamically import to avoid build issues
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require("pdf-parse");
      const result = await pdfParse(buffer);
      return NextResponse.json({ text: result.text });
    }

    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to extract text" }, { status: 500 });
  }
}
