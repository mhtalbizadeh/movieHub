import { NextResponse } from "next/server";
import { generateOpenApiDocument } from "@/lib/swagger";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const document = await generateOpenApiDocument();

  return NextResponse.json(document, {
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
