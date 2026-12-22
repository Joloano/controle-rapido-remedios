export function EmptyState() {
  return (
    <section className="flex max-w-prose flex-col gap-3 px-4 py-8 text-lg">
      <h2 className="text-xl font-bold">Nenhum remédio cadastrado</h2>
      <p>
        Adicione o nome e o intervalo que está na receita. A cada dose, toque em “Tomei agora” e o
        próximo horário aparece aqui.
      </p>
      <p className="text-muted">Tudo fica salvo só neste aparelho.</p>
    </section>
  )
}
