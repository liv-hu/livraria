
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function MeusPedidosPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    redirect("/login");
  }

  const { data: pedidos, error } = await supabase
    .from("pedidos")
    .select("id, valor_total, status, status_pagamento, criado_em")
    .eq("cliente_id", user.id)
    .order("criado_em", { ascending: false });

  if (error) {
    console.error("Erro ao buscar pedidos:", error);
  }

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(data: string) {
    return new Date(data).toLocaleDateString("pt-BR");
  }

  return (
    <div>
      <section className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] opacity-70">
          Seu histórico
        </p>

        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Meus pedidos
        </h1>

        <p className="mt-3 opacity-80">
          Consulte suas compras e acompanhe as informações de cada pedido.
        </p>
      </section>

      {error ? (
        <div
          className="rounded-2xl border p-6 text-center"
          style={{
            backgroundColor: "var(--superficie)",
            borderColor: "var(--borda)",
          }}
          role="alert"
        >
          Não foi possível carregar suas compras. Tente novamente mais tarde.
        </div>
      ) : !pedidos || pedidos.length === 0 ? (
        <div
          className="rounded-2xl border px-6 py-12 text-center"
          style={{
            backgroundColor: "var(--superficie)",
            borderColor: "var(--borda)",
          }}
        >
          <span className="text-5xl" aria-hidden="true">
            📚
          </span>

          <h2 className="mt-4 text-xl font-bold">
            Você ainda não realizou nenhuma compra.
          </h2>

          <p className="mt-2 opacity-80">
            Quando fizer seu primeiro pedido, ele aparecerá aqui.
          </p>

          <Link
            href="/catalogo"
            className="mt-6 inline-block rounded-xl px-6 py-3 font-bold transition hover:opacity-90"
            style={{
              backgroundColor: "var(--verde-botao)",
              color: "#fff",
            }}
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {pedidos.map((pedido) => (
            <article
              key={pedido.id}
              className="rounded-2xl border p-5 shadow-sm transition hover:shadow-md sm:p-6"
              style={{
                backgroundColor: "var(--superficie)",
                borderColor: "var(--borda)",
              }}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm opacity-70">
                    Pedido realizado em {formatarData(pedido.criado_em)}
                  </p>

                  <h2 className="mt-1 text-xl font-bold">
                    Pedido #{pedido.id}
                  </h2>
                </div>

                <p className="text-xl font-bold">
                  {formatarMoeda(Number(pedido.valor_total))}
                </p>
              </div>

              <div
                className="mt-5 grid gap-3 border-t pt-4 sm:grid-cols-2"
                style={{ borderColor: "var(--borda)" }}
              >
                <div>
                  <p className="text-sm opacity-70">Status do pedido</p>
                  <p className="font-semibold capitalize">
                    {pedido.status}
                  </p>
                </div>

                <div>
                  <p className="text-sm opacity-70">Pagamento</p>
                  <p className="font-semibold capitalize">
                    {pedido.status_pagamento}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <Link
                  href={`/minha-conta/${pedido.id}`}
                  className="inline-block rounded-xl px-5 py-3 text-center font-bold transition hover:opacity-90"
                  style={{
                    backgroundColor: "var(--verde-botao)",
                    color: "#fff",
                  }}
                >
                  Ver detalhes do pedido →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
