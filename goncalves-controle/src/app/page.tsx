import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [stores, pending, approved] = await Promise.all([
    prisma.store.findMany({
      where: { active: true },
      include: { _count: { select: { withdrawals: true } } },
      orderBy: { name: "asc" }
    }),
    prisma.withdrawal.count({ where: { status: "PENDING_REVIEW" } }),
    prisma.withdrawal.aggregate({
      where: { status: "APPROVED" },
      _sum: { quantityPacks: true }
    })
  ]);

  return (
    <main className="shell">
      <header className="topbar">
        <div><p className="eyebrow">GESTÃO MULTILOJAS</p><h1>Gonçalves</h1></div>
        <span className="status">● Sistema online</span>
      </header>
      <section className="intro">
        <p className="eyebrow">CONTROLE INTELIGENTE</p>
        <h2>Retiradas de cigarros</h2>
        <p>Fotos recebidas por loja, análise assistida por IA e conferência antes de somar.</p>
      </section>
      <section className="metrics">
        <article className="metric"><span>Maços aprovados</span><strong>{approved._sum.quantityPacks ?? 0}</strong></article>
        <article className="metric"><span>Aguardando conferência</span><strong>{pending}</strong></article>
        <article className="metric"><span>Lojas cadastradas</span><strong>{stores.length}</strong></article>
      </section>
      <section className="panel">
        <div className="section-head"><h3>Lojas</h3><span>Resumo individual</span></div>
        {stores.length === 0 ? (
          <p className="empty">Nenhuma loja cadastrada ainda. Na próxima etapa criaremos o cadastro de lojas e a associação dos grupos do WhatsApp.</p>
        ) : (
          <div className="store-list">{stores.map(store => <div className="store" key={store.id}><div><strong>{store.name}</strong><small>{store._count.withdrawals} registros</small></div><span>Ver detalhes →</span></div>)}</div>
        )}
      </section>
      <footer>Gonçalves Controle · MVP inicial</footer>
    </main>
  );
}
