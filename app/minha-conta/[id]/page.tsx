
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

type PedidoPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PedidoPage({
  params,
}: PedidoPageProps) {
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

  const { data: pedido, error } = await supabase
    .from("pedidos")
    .select(`
      id,
      valor_total,
      status,
      status_pagamento,
      criado_em,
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
    <div>
      <Link
        href="/minha-conta/pedidos"
        className="font-semibold transition hover:underline"
      >
        ← Voltar para meus pedidos
      </Link>

      <section className="mb-8 mt-8">
        <p className="text-sm uppercase tracking-[0.2em] opacity-70">
          Histórico de compras
        </p>

        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Pedido #{pedido.id}
        </h1>

        <p className="mt-3 opacity-80">
          Realizado em{" "}
          {new Date(pedido.criado_em).toLocaleDateString("pt-BR")}
        </p>
      </section>

      <section
        className="rounded-2xl border p-5 shadow-sm sm:p-7"
        style={{
          backgroundColor: "var(--superficie)",
          borderColor: "var(--borda)",
        }}
      >
        <h2 className="text-2xl font-bold">
          Resumo do pedido
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <p className="text-sm opacity-70">
              Status do pedido
            </p>

            <p className="mt-1 font-semibold capitalize">
              {pedido.status}
            </p>
          </div>

          <div>
            <p className="text-sm opacity-70">
              Status do pagamento
            </p>

            <p className="mt-1 font-semibold capitalize">
              {pedido.status_pagamento}
            </p>
          </div>
        </div>

        <div
          className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-5"
          style={{ borderColor: "var(--borda)" }}
        >
          <p className="text-lg font-bold">
            Total da compra
          </p>

          <p className="text-2xl font-bold">
            {formatarMoeda(Number(pedido.valor_total))}
          </p>
        </div>
      </section>

      <section className="mt-10">
        <p className="text-sm uppercase tracking-[0.2em] opacity-70">
          Detalhes
        </p>

        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
          Livros comprados
        </h2>

        <div className="mt-5 space-y-4">
          {pedido.itens_pedido.map((item) => {
            const produto = Array.isArray(item.produtos_livro)
              ? item.produtos_livro[0]
              : item.produtos_livro;

            const livro = Array.isArray(produto?.livros)
              ? produto.livros[0]
              : produto?.livros;

            return (
              <article
                key={item.id}
                className="rounded-2xl border p-5 shadow-sm sm:p-6"
                style={{
                  backgroundColor: "var(--superficie)",
                  borderColor: "var(--borda)",
                }}
              >
                <h3 className="text-xl font-bold">
                  {livro?.titulo || "Livro não encontrado"}
                </h3>

                <p className="mt-1 opacity-80">
                  {livro?.autor || "Autor não informado"}
                </p>

                <div
                  className="mt-5 grid gap-4 border-t pt-4 sm:grid-cols-2"
                  style={{ borderColor: "var(--borda)" }}
                >
                  <div>
                    <p className="text-sm opacity-70">
                      Formato
                    </p>

                    <p className="font-semibold capitalize">
                      {produto?.formato || "Não informado"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm opacity-70">
                      Quantidade
                    </p>

                    <p className="font-semibold">
                      {item.quantidade}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm opacity-70">
                      Preço unitário
                    </p>

                    <p className="font-semibold">
                      {formatarMoeda(Number(item.preco_unitario))}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm opacity-70">
                      Subtotal
                    </p>

                    <p className="font-bold">
                      {formatarMoeda(Number(item.subtotal))}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
