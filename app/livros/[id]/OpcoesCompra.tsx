
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { adicionarAoCarrinho } from "@/lib/carrinho/storage";

type Produto = {
  id: number;
  formato: string;
  preco: number;
  estoque: number | null;
};

type OpcoesCompraProps = {
  livroId: number;
  titulo: string;
  autor: string;
  produtos: Produto[];
};

export default function OpcoesCompra({
  livroId,
  titulo,
  autor,
  produtos,
}: OpcoesCompraProps) {
  const [produtoSelecionado, setProdutoSelecionado] =
    useState<number | null>(produtos[0]?.id ?? null);

  const [quantidade, setQuantidade] = useState(1);
  const [jaPossuiDigital, setJaPossuiDigital] = useState(false);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    async function verificarBiblioteca() {
      const supabase = createClient();

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setJaPossuiDigital(false);
          return;
        }

        const { data: produtosDigitais, error: erroProdutos } =
          await supabase
            .from("produtos_livro")
            .select("id")
            .eq("livro_id", livroId)
            .eq("formato", "digital");

        if (erroProdutos) throw erroProdutos;

        const idsProdutos = (produtosDigitais ?? []).map(
          (produto) => produto.id
        );

        if (idsProdutos.length === 0) return;

        const { data: itens, error: erroItens } = await supabase
          .from("itens_pedido")
          .select("id")
          .in("produto_id", idsProdutos);

        if (erroItens) throw erroItens;

        const idsItens = (itens ?? []).map((item) => item.id);

        if (idsItens.length === 0) return;

        const { data: livrosAdquiridos, error: erroBiblioteca } =
          await supabase
            .from("biblioteca_digital")
            .select("id")
            .eq("cliente_id", user.id)
            .in("item_pedido_id", idsItens)
            .limit(1);

        if (erroBiblioteca) throw erroBiblioteca;

        setJaPossuiDigital(
          (livrosAdquiridos ?? []).length > 0
        );
      } catch (error) {
        console.error("Erro ao verificar biblioteca:", error);
      } finally {
        setVerificando(false);
      }
    }

    verificarBiblioteca();
  }, [livroId]);

  const produtoAtual = produtos.find(
    (produto) => produto.id === produtoSelecionado
  );

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  if (produtos.length === 0) {
    return (
      <p className="mt-4">
        Nenhum formato disponível no momento.
      </p>
    );
  }

  const estoqueEsgotado =
    produtoAtual?.formato === "fisico" &&
    (produtoAtual.estoque ?? 0) === 0;

  const digitalBloqueado =
    produtoAtual?.formato === "digital" &&
    (verificando || jaPossuiDigital);

  function adicionarProduto() {
    if (
      !produtoAtual ||
      estoqueEsgotado ||
      digitalBloqueado
    ) {
      return;
    }

    adicionarAoCarrinho({
      produtoId: produtoAtual.id,
      livroId: livroId,
      titulo: titulo,
      autor: autor,
      formato: produtoAtual.formato,
      preco: produtoAtual.preco,
      estoque: produtoAtual.estoque,
      quantidade:
        produtoAtual.formato === "fisico" ? quantidade : 1,
    });

    alert("Livro adicionado ao carrinho!");
  }

  return (
    <div className="mt-4 space-y-4">
      {/* OPÇÕES DE FORMATO */}
      {produtos.map((produto) => {
        const selecionado = produtoSelecionado === produto.id;

        return (
          <label
            key={produto.id}
            className="flex cursor-pointer items-center justify-between rounded-xl border p-4 transition"
            style={{
              backgroundColor: selecionado ? "#e8dcc5" : "#fff4e2",
              borderColor: selecionado ? "#65341c" : "#dfc9a9",
            }}
          >
            <div className="flex items-center gap-3">
              <input
                type="radio"
                name="formato"
                value={produto.id}
                checked={selecionado}
                onChange={() => {
                  setProdutoSelecionado(produto.id);
                  setQuantidade(1);
                }}
              />

              <div>
                <p className="font-bold capitalize">
                  {produto.formato}
                </p>

                <p className="text-sm opacity-70">
                  {produto.formato === "fisico"
                    ? "Livro impresso"
                    : "Livro digital"}
                </p>

                {produto.formato === "fisico" &&
                  produto.estoque === 0 && (
                    <p className="text-sm font-semibold">
                      Esgotado
                    </p>
                  )}
              </div>
            </div>

            <p className="text-lg font-bold">
              {formatarMoeda(produto.preco)}
            </p>
          </label>
        );
      })}

      {/* AVISO DE LIVRO DIGITAL JÁ ADQUIRIDO */}
      {produtoAtual?.formato === "digital" &&
        !verificando &&
        jaPossuiDigital && (
          <p
            className="rounded-xl p-4 font-semibold"
            style={{
              backgroundColor: "#e8dcc5",
              color: "#65341c",
            }}
          >
            Você já possui este livro na sua biblioteca digital!
          </p>
        )}

      {produtoAtual?.formato === "digital" && verificando && (
        <p className="text-sm">
          Verificando sua biblioteca...
        </p>
      )}

      {/* QUANTIDADE */}
      {produtoAtual?.formato === "fisico" && (
        <div>
          <label
            htmlFor="quantidade"
            className="block text-sm font-semibold"
          >
            Quantidade
          </label>

          <input
            id="quantidade"
            type="number"
            min="1"
            max={produtoAtual.estoque ?? 1}
            value={quantidade}
            disabled={estoqueEsgotado}
            onChange={(event) => {
              const valor = Number(event.target.value);

              if (
                Number.isInteger(valor) &&
                valor >= 1 &&
                valor <= (produtoAtual.estoque ?? 1)
              ) {
                setQuantidade(valor);
              }
            }}
            className="mt-2 w-24 rounded-lg border p-2"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          />
        </div>
      )}

      {/* TOTAL */}
      {produtoAtual && (
        <div
          className="rounded-xl p-4"
          style={{ backgroundColor: "#e8dcc5" }}
        >
          <p className="text-sm">Total</p>

          <p className="text-2xl font-bold">
            {formatarMoeda(
              produtoAtual.preco *
                (produtoAtual.formato === "fisico" ? quantidade : 1)
            )}
          </p>
        </div>
      )}

      {/* BOTÃO */}
      <button
        type="button"
        disabled={
          !produtoAtual ||
          estoqueEsgotado ||
          digitalBloqueado
        }
        onClick={adicionarProduto}
        className="w-full rounded-xl px-6 py-3 font-bold transition hover:opacity-80 disabled:opacity-50"
        style={{
          backgroundColor: "#65341c",
          color: "#fff1da",
        }}
      >
        {jaPossuiDigital && produtoAtual?.formato === "digital"
          ? "Livro já adquirido"
          : "Adicionar ao carrinho"}
      </button>
    </div>
  );
}
