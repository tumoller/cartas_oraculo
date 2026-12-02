import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Toca o banco para o Supabase (plano grátis) não pausar por inatividade.
// Chamado pelo cron do GitHub Actions (.github/workflows/keep-alive.yml).
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
