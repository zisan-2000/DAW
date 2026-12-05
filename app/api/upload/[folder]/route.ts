import { prisma } from "@/lib/prisma";
import { UUID_RE } from "@/lib/chat/shared";

// Older open admin pages still post to these URLs. Use the same authenticated,
// validated handler as /api/upload; the folder never controls filesystem paths.
export { POST } from "../route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_req: Request, { params }: { params: Promise<{ folder: string }> }) {
  const { folder } = await params;
  if (!UUID_RE.test(folder)) return new Response(null, { status: 404 });

  const image = await prisma.blogImage.findUnique({
    where: { id: folder },
    select: { data: true, mime: true },
  });
  if (!image) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
