import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminRequest } from "@/lib/auth-admin";
import { detectImageKind, MAX_UPLOAD_BYTES } from "@/lib/security/image-upload";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!(await isAdminRequest())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Reject oversized bodies before buffering them (form overhead allowance: 64 KB).
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_UPLOAD_BYTES + 64 * 1024) {
    return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 413 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 413 });
    }

    const buf = new Uint8Array(await file.arrayBuffer());
    // Trust the bytes, not the client-supplied MIME type or filename.
    const kind = detectImageKind(buf);
    if (!kind) {
      return NextResponse.json({ error: "Unsupported file type" }, { status: 415 });
    }

    const image = await prisma.blogImage.create({
      data: { mime: kind.mime, data: buf },
      select: { id: true },
    });
    return NextResponse.json({ url: `/api/upload/${image.id}` }, { status: 201 });
  } catch (e) {
    console.error("[upload] error:", e);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
