
"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  obterCarrinho,
  salvarCarrinho,
  removerDoCarrinho,
  limparCarrinho,
  type ItemCarrinho,
} from "@/lib/carrinho/storage";

export default function CarrinhoPage() {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    async function carregarCarrinho() {
      const carrinhoSalvo = obterCarrinho();

      if (carrinhoSalvo.length === 0) {
        setItens([]);
        setCarregado(true);
        return;
      }

      const supabase = createClient();

      const idsProdutos = carrinhoSalvo.map(
        (item) => item.produtoId
      );

      const { data: produtosAtualizados, error } = await supabase
        .from("produtos_livro")
        .select("id, estoque, formato")
        .in("id", idsProdutos)
        .eq("ativo", true);

      if (error) {
        console.error("Erro ao consultar estoque:", error);
        setItens(carrinhoSalvo);
        setCarregado(true);
        return;
      }

      const itensAtualizados = carrinhoSalvo.map((item) => {
        const produtoAtual = produtosAtualizados.find(
          (produto) => produto.id === item.produtoId
        );

        if (!produtoAtual) {
          return item;
        }

        return {
          ...item,
          estoque:
            produtoAtual.estoque === null
              ? null
              : Number(produtoAtual.estoque),
        };
      });

      setItens(itensAtualizados);
      salvarCarrinho(itensAtualizados);
      setCarregado(true);
    }

    carregarCarrinho();
  }, []);

  function atualizarCarrinho(novosItens: ItemCarrinho[]) {
    setItens(novosItens);
    salvarCarrinho(novosItens);
  }

  function alterarQuantidade(produtoId: number, novaQuantidade: number) {
    const novosItens = itens.map((item) => {
      if (item.produtoId === produtoId) {
        return {
          ...item,
          quantidade: novaQuantidade,
        };
      }

      return item;
    });

    atualizarCarrinho(novosItens);
  }

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  const total = itens.reduce(
    (soma, item) => soma + item.preco * item.quantidade,
    0
  );

  if (!carregado) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-6"
        style={{
          backgroundColor: "#fff1da",
          color: "#65341c",
          fontFamily: "Georgia, serif",
        }}
      >
        <p className="text-lg font-semibold">
          Carregando sacola...
        </p>
      </main>
    );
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
      <div className="mx-auto max-w-4xl">

        <section className="mb-8">
          <p className="text-sm uppercase tracking-[0.2em] opacity-70">
            Suas escolhas
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Minha sacola
          </h1>

          <p className="mt-3 opacity-80">
            Confira seus livros antes de finalizar a compra.
          </p>
        </section>

        {itens.length === 0 ? (
          <div
            className="rounded-2xl border px-6 py-16 text-center shadow-sm"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          >
            <img
              src="/icone_livro.png"
              alt=""
              aria-hidden="true"
              className="mx-auto h-100 w-100 object-contain"
            />

            <h2 className="mt-5 text-2xl font-bold">
              Sua sacola está vazia
            </h2>

            <p className="mt-3 opacity-80">
              Que tal encontrar uma nova leitura?
            </p>

            <Link
              href="/catalogo"
              className="mt-6 inline-block rounded-xl px-6 py-3 font-bold transition hover:opacity-90"
              style={{
                backgroundColor: "#87ab76",
                color: "#fff4e2",
              }}
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_300px] lg:items-start">

            <section className="space-y-4">
              {itens.map((item) => (
                <article
                  key={item.produtoId}
                  className="rounded-2xl border p-5 shadow-sm transition hover:shadow-md"
                  style={{
                    backgroundColor: "#fff4e2",
                    borderColor: "#dfc9a9",
                  }}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-bold">
                        {item.titulo}
                      </h2>

                      <p className="mt-1 opacity-80">
                        {item.autor}
                      </p>

                      <span
                        className="mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold capitalize"
                        style={{
                          backgroundColor: "#e8dcc5",
                          color: "#65341c",
                        }}
                      >
                        {item.formato === "fisico"
                          ? "Livro físico"
                          : "Livro digital"}
                      </span>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-sm opacity-70">
                        Preço unitário
                      </p>

                      <p className="text-lg font-bold">
                        {formatarMoeda(item.preco)}
                      </p>
                    </div>
                  </div>

                  <div
                    className="mt-5 flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
                    style={{ borderColor: "#dfc9a9" }}
                  >
                    {item.formato === "fisico" ? (
                      <div>
                        <p className="mb-2 text-sm font-semibold">
                          Quantidade
                        </p>

                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() =>
                              alterarQuantidade(
                                item.produtoId,
                                item.quantidade - 1
                              )
                            }
                            disabled={item.quantidade <= 1}
                            aria-label={`Diminuir quantidade de ${item.titulo}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border text-xl font-bold transition hover:opacity-70 disabled:opacity-40"
                            style={{ borderColor: "#bba68a" }}
                          >
                            −
                          </button>

                          <span className="min-w-6 text-center font-bold">
                            {item.quantidade}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              alterarQuantidade(
                                item.produtoId,
                                item.quantidade + 1
                              )
                            }
                            disabled={
                              item.quantidade >=
                              (item.estoque ?? item.quantidade)
                            }
                            aria-label={`Aumentar quantidade de ${item.titulo}`}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border text-xl font-bold transition hover:opacity-70"
                            style={{ borderColor: "#bba68a" }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm opacity-80">
                        Quantidade: 1 (livro digital)
                      </p>
                    )}

                    <div className="sm:text-right">
                      <p className="text-sm opacity-70">
                        Subtotal
                      </p>

                      <p className="text-xl font-bold">
                        {formatarMoeda(item.preco * item.quantidade)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        removerDoCarrinho(item.produtoId);
                        atualizarCarrinho(
                          itens.filter(
                            (produto) =>
                              produto.produtoId !== item.produtoId
                          )
                        );
                      }}
                      className="text-sm font-semibold underline transition hover:opacity-70"
                    >
                      Remover da sacola
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside
              className="rounded-2xl border p-5 shadow-sm lg:sticky lg:top-6"
              style={{
                backgroundColor: "#e8dcc5",
                borderColor: "#dfc9a9",
              }}
            >
              <h2 className="text-2xl font-bold">
                Resumo da compra
              </h2>

              <div className="mt-5 flex justify-between gap-3">
                <p>
                  {itens.length === 1
                    ? "1 item"
                    : `${itens.length} itens`}
                </p>

                <p className="font-semibold">
                  {formatarMoeda(total)}
                </p>
              </div>

              <div
                className="mt-5 border-t pt-5"
                style={{ borderColor: "#c9b99e" }}
              >
                <p className="text-sm font-semibold">
                  Total da compra
                </p>

                <p className="mt-1 text-3xl font-bold">
                  {formatarMoeda(total)}
                </p>
              </div>

              <Link
                href="/finalizar-compra"
                className="mt-6 block rounded-xl px-5 py-4 text-center font-bold transition hover:opacity-90"
                style={{
                  backgroundColor: "#87ab76",
                  color: "#fff4e2",
                }}
              >
                Finalizar compra
              </Link>

              <button
                type="button"
                onClick={() => {
                  limparCarrinho();
                  setItens([]);
                }}
                className="mt-4 w-full text-center text-sm font-semibold underline transition hover:opacity-70"
              >
                Esvaziar sacola
              </button>
            </aside>

          </div>
        )}
      </div>
    </main>
  );
}
