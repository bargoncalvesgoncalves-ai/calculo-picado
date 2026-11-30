import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const payloadSchema = z.object({
  groupId: z.string().min(1),
  senderPhone: z.string().optional(),
  messageId: z.string().min(1),
  imageUrl: z.string().url(),
  caption: z.string().optional()
});

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-webhook-secret");
  if (!process.env.WEBHOOK_SECRET || secret !== process.env.WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  const parsed = payloadSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Dados inválidos", details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const group = await prisma.whatsappGroup.findUnique({
    where: { providerGroupId: data.groupId },
    include: { store: true }
  });

  if (!group || !group.active || !group.store.active) {
    return NextResponse.json({ error: "Grupo não vinculado a uma loja ativa" }, { status: 404 });
  }

  const existing = await prisma.withdrawal.findUnique({ where: { whatsappMessageId: data.messageId } });
  if (existing) return NextResponse.json({ ok: true, duplicate: true, id: existing.id });

  // A foto entra como pendente. O próximo passo é copiar o arquivo para storage privado
  // e chamar detectCigarettePacks() sem confiar cegamente na URL enviada pelo provedor.
  const withdrawal = await prisma.withdrawal.create({
    data: {
      storeId: group.storeId,
      whatsappMessageId: data.messageId,
      imageUrl: data.imageUrl,
      status: "PENDING_REVIEW"
    }
  });

  return NextResponse.json({ ok: true, id: withdrawal.id, store: group.store.name, status: withdrawal.status }, { status: 201 });
}
