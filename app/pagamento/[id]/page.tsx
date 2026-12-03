
import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import OpcoesPagamento from "./OpcoesPagamento";

type PagamentoPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PagamentoPage({
  params,
}: PagamentoPageProps) {
  const { id } = await params;

  const pedidoId = Number(id);

  if (!Number.isInteger(pedidoId) || pedidoId <= 0) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    redirect("/login");
  }

  // Busca o pedido do cliente logado
  const { data: pedido, error } = await supabase
    .from("pedidos")
    .select(`
      id,
      valor_total,
      status,
      status_pagamento,
      itens_pedido (
        id,
        quantidade,
        preco_unitario,
        subtotal,
        produtos_livro (
          formato,
          livros (
            titulo,
            autor
          )
        )
      )
    `)
    .eq("id", pedidoId)
    .eq("cliente_id", user.id)
    .single();

  if (error || !pedido) {
    notFound();
  }

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <main
      className="min-h-screen px-4 py-10 sm:px-6"
      style={{
        backgroundColor: "#fff1da",
        color: "#65341c",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="mx-auto max-w-3xl">

        {/* Cabeçalho */}
        <section className="mb-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] opacity-70">
                Quase lá!
              </p>

              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                Finalize seu pagamento
              </h1>
            </div>

            <span
              className="w-fit rounded-full px-4 py-2 text-sm font-semibold"
              style={{
                backgroundColor: "#e8dcc5",
                color: "#65341c",
              }}
            >
              Pedido nº {pedido.id}
            </span>
          </div>

          <p className="mt-3 opacity-80">
            Confira os detalhes do seu pedido e escolha como deseja pagar.
          </p>
        </section>

        {/* Resumo do pedido */}
        <section
          className="rounded-2xl border p-5 shadow-sm sm:p-7"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
          }}
        >
          <h2 className="text-2xl font-bold">
            Resumo do pedido
          </h2>

          <div className="mt-6 space-y-5">
            {pedido.itens_pedido.map((item: any) => {
              const produto = item.produtos_livro;
              const livro = produto?.livros;

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-center"
                  style={{ borderColor: "#dfc9a9" }}
                >
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold">
                      {livro?.titulo}
                    </h3>

                    <p className="mt-1 text-sm opacity-80">
                      {livro?.autor}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span className="capitalize">
                        Formato: {produto?.formato}
                      </span>

                      <span>
                        Quantidade: {item.quantidade}
                      </span>
                    </div>
                  </div>

                  <p className="text-lg font-bold sm:shrink-0 sm:text-right">
                    {formatarMoeda(Number(item.subtotal))}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Total */}
          <div
            className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4"
            style={{ backgroundColor: "#e8dcc5" }}
          >
            <p className="text-lg font-bold">
              Total da compra
            </p>

            <p className="text-2xl font-bold sm:text-3xl">
              {formatarMoeda(Number(pedido.valor_total))}
            </p>
          </div>
        </section>

        {/* Forma de pagamento */}
        <section
          className="mt-6 rounded-2xl border p-5 shadow-sm sm:p-7"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
          }}
        >
          <h2 className="mb-5 text-2xl font-bold">
            Forma de pagamento
          </h2>

          <OpcoesPagamento pedidoId={pedido.id} />
        </section>

        <p className="mt-6 px-4 text-center text-xs leading-relaxed opacity-70">
          Este projeto utiliza uma simulação de pagamento.
          Nenhuma cobrança real será realizada.
        </p>

      </div>
    </main>
  );
}
