
"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

type Livro = {
  id: number;
  titulo: string;
  autor: string;
  generos: string[];
  imagem: string | null;
};

type BuscaCatalogoProps = {
  livros: Livro[];
  produtos: {
    livro_id: number;
    formato: string;
    preco: number;
  }[];
};

export default function BuscaCatalogo({
  livros,
  produtos,
}: BuscaCatalogoProps) {
  const searchParams = useSearchParams();

  const [busca, setBusca] = useState(
    () => searchParams.get("busca") ?? ""
  );
  const [generoSelecionado, setGeneroSelecionado] = useState("Todos");
  const [precoMaximo, setPrecoMaximo] = useState("");
  const [formatoSelecionado, setFormatoSelecionado] = useState("Todos");
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);

  // Limpa todos os filtros
  function limparFiltros() {
    setBusca("");
    setGeneroSelecionado("Todos");
    setPrecoMaximo("");
    setFormatoSelecionado("Todos");
  }

  // Identifica os gêneros cadastrados
  const generos = [
    "Todos",
    ...Array.from(
      new Set(
        livros.flatMap((livro) => livro.generos)
      )
    ).sort((a, b) => a.localeCompare(b, "pt-BR")),
  ];

  // Aplica os filtros nos livros
  const livrosFiltrados = livros.filter((livro) => {
    const termo = busca.toLowerCase().trim();

    const correspondeBusca =
      livro.titulo.toLowerCase().includes(termo) ||
      livro.autor.toLowerCase().includes(termo);

    const correspondeGenero =
      generoSelecionado === "Todos" ||
      livro.generos.includes(generoSelecionado);

    const produtosDoLivro = produtos.filter(
      (produto) => produto.livro_id === livro.id
    );

    const precos = produtosDoLivro.map(
      (produto) => Number(produto.preco)
    );

    const menorPreco =
      precos.length > 0 ? Math.min(...precos) : null;

    const correspondePreco =
      precoMaximo === "" ||
      (menorPreco !== null && menorPreco <= Number(precoMaximo));

    const correspondeFormato =
      formatoSelecionado === "Todos" ||
      produtosDoLivro.some(
        (produto) => produto.formato === formatoSelecionado
      );

    return (
      correspondeBusca &&
      correspondeGenero &&
      correspondePreco &&
      correspondeFormato
    );
  });

  // Agrupa os livros por todos os seus gêneros
  const livrosPorGenero = livrosFiltrados.reduce(
    (grupos, livro) => {
      const categorias =
        livro.generos.length > 0
          ? livro.generos
          : ["Sem categoria"];

      categorias.forEach((genero) => {
        if (!grupos[genero]) {
          grupos[genero] = [];
        }

        grupos[genero].push(livro);
      });

      return grupos;
    },
    {} as Record<string, Livro[]>
  );

  // Formata os valores para reais
  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <div>
      {/* BUSCA E BOTÃO DE FILTROS */}
      <div className="mb-8 flex items-center gap-3">
        <label htmlFor="busca-livros" className="sr-only">
          Buscar por título ou autor
        </label>

        <input
          id="busca-livros"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por título ou autor..."
          className="min-w-0 flex-1 rounded-xl border px-4 py-3 outline-none focus:ring-2"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
            color: "#65341c",
          }}
        />

        <button
          type="button"
          onClick={() => setFiltrosAbertos(true)}
          aria-label="Abrir filtros"
          title="Filtrar livros"
          className="flex shrink-0 items-center justify-center rounded-xl border p-3 transition hover:opacity-70"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
            color: "#65341c",
          }}
        >
          <svg
            aria-hidden="true"
            width="23"
            height="23"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 7h16" />
            <path d="M7 12h10" />
            <path d="M10 17h4" />
            <circle cx="8" cy="7" r="1.5" fill="#fff4e2" />
            <circle cx="15" cy="12" r="1.5" fill="#fff4e2" />
            <circle cx="12" cy="17" r="1.5" fill="#fff4e2" />
          </svg>
        </button>
      </div>

      {/* POP-UP DE FILTROS */}
      {filtrosAbertos && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setFiltrosAbertos(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-filtros"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6 shadow-xl"
            style={{ backgroundColor: "#fff1da", color: "#65341c" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* CABEÇALHO DO POP-UP */}
            <div className="mb-6 flex items-center justify-between">
              <h2
                id="titulo-filtros"
                className="text-2xl font-bold"
              >
                Filtrar livros
              </h2>

              <button
                type="button"
                onClick={() => setFiltrosAbertos(false)}
                aria-label="Fechar filtros"
                className="rounded-lg px-3 py-2 text-xl font-bold transition hover:opacity-60"
              >
                ✕
              </button>
            </div>

            {/* FILTRO DE GÊNERO */}
            <div className="mb-6">
              <label
                htmlFor="filtro-genero"
                className="mb-2 block font-semibold"
              >
                Gênero
              </label>

              <select
                id="filtro-genero"
                value={generoSelecionado}
                onChange={(e) =>
                  setGeneroSelecionado(e.target.value)
                }
                className="w-full rounded-xl border px-4 py-3 outline-none"
                style={{
                  backgroundColor: "#fff4e2",
                  borderColor: "#dfc9a9",
                  color: "#65341c",
                }}
              >
                {generos.map((genero) => (
                  <option key={genero} value={genero}>
                    {genero}
                  </option>
                ))}
              </select>
            </div>

            {/* FILTRO DE PREÇO */}
            <div className="mb-6">
              <label
                htmlFor="filtro-preco"
                className="mb-2 block font-semibold"
              >
                Preço máximo
              </label>

              <input
                id="filtro-preco"
                type="number"
                min="0"
                step="0.01"
                value={precoMaximo}
                onChange={(e) => setPrecoMaximo(e.target.value)}
                placeholder="Ex.: 50,00"
                className="w-full rounded-xl border px-4 py-3 outline-none"
                style={{
                  backgroundColor: "#fff4e2",
                  borderColor: "#dfc9a9",
                  color: "#65341c",
                }}
              />
            </div>

            {/* FILTRO DE FORMATO */}
            <div className="mb-8">
              <label
                htmlFor="filtro-formato"
                className="mb-2 block font-semibold"
              >
                Formato do livro
              </label>

              <select
                id="filtro-formato"
                value={formatoSelecionado}
                onChange={(e) =>
                  setFormatoSelecionado(e.target.value)
                }
                className="w-full rounded-xl border px-4 py-3 outline-none"
                style={{
                  backgroundColor: "#fff4e2",
                  borderColor: "#dfc9a9",
                  color: "#65341c",
                }}
              >
                <option value="Todos">Todos os formatos</option>
                <option value="fisico">Físico</option>
                <option value="digital">Digital</option>
              </select>
            </div>

            {/* BOTÕES DO POP-UP */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={limparFiltros}
                className="flex-1 rounded-xl border px-4 py-3 font-semibold transition hover:opacity-80"
                style={{
                  backgroundColor: "#fff4e2",
                  borderColor: "#65341c",
                  color: "#65341c",
                }}
              >
                Limpar filtros
              </button>

              <button
                type="button"
                onClick={() => setFiltrosAbertos(false)}
                className="flex-1 rounded-xl px-4 py-3 font-semibold transition hover:opacity-80"
                style={{
                  backgroundColor: "#65341c",
                  color: "#fff4e2",
                }}
              >
                Ver resultados
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESULTADOS */}
      <div className="mb-5">
        <p className="text-sm opacity-75">
          {livrosFiltrados.length} livro(s) encontrado(s)
        </p>
      </div>

      {livrosFiltrados.length === 0 ? (
        <p
          className="rounded-xl p-6"
          style={{ backgroundColor: "#fff4e2" }}
        >
          Nenhum livro encontrado para essa busca.
        </p>
      ) : (
        <div className="space-y-10">
          {Object.entries(livrosPorGenero).map(([genero, livrosDoGenero]) => (
            <section key={genero}>
              {/* TÍTULO DO GÊNERO */}
              <h2
                className="mb-5 border-b pb-3 text-2xl font-bold"
                style={{ borderColor: "#dfc9a9" }}
              >
                {genero}
              </h2>

              {/* LIVROS DO GÊNERO */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {livrosDoGenero.map((livro) => {
                  const produtosDoLivro = produtos.filter(
                    (produto) => produto.livro_id === livro.id
                  );

                  const precos = produtosDoLivro.map(
                    (produto) => Number(produto.preco)
                  );

                  const menorPreco =
                    precos.length > 0 ? Math.min(...precos) : null;

                  return (
                    <article
                      key={livro.id}
                      className="flex h-full flex-col overflow-hidden rounded-2xl p-4 shadow-sm"
                      style={{ backgroundColor: "#fff4e2" }}
                    >
                      {/* CAPA */}
                      <div
                        className="flex h-64 items-center justify-center overflow-hidden rounded-xl"
                        style={{ backgroundColor: "#fff4e2" }}
                      >
                        {livro.imagem ? (
                          <img
                            src={livro.imagem}
                            alt={`Capa do livro ${livro.titulo}`}
                            className="h-full w-full object-contain"
                          />
                        ) : (
                          <div
                            className="flex h-full w-full flex-col items-center justify-center rounded-xl p-4 text-center"
                            style={{ backgroundColor: "#e8dcc5" }}
                          >
                            <span className="text-5xl" aria-hidden="true">
                              📖
                            </span>

                            <span className="mt-3 text-sm">
                              Capa não disponível
                            </span>
                          </div>
                        )}
                      </div>

                      {/* INFORMAÇÕES DO LIVRO */}
                      <div className="mt-4 flex flex-1 flex-col">
                        <h3 className="text-lg font-bold">
                          {livro.titulo}
                        </h3>

                        <p className="mt-1 text-sm opacity-80">
                          {livro.autor}
                        </p>

                        {/* PREÇO */}
                        <div
                          className="mt-auto border-t pt-4"
                          style={{ borderColor: "#dfc9a9" }}
                        >
                          {menorPreco !== null ? (
                            <>
                              <p className="text-xs opacity-70">
                                A partir de
                              </p>

                              <p className="mt-1 text-xl font-bold">
                                {formatarMoeda(menorPreco)}
                              </p>
                            </>
                          ) : (
                            <p className="text-sm">
                              Preço indisponível
                            </p>
                          )}
                        </div>

                        {/* BOTÃO */}
                        <Link
                          href={`/livros/${livro.id}`}
                          className="mt-4 block rounded-xl px-4 py-3 text-center font-semibold transition hover:opacity-80"
                          style={{
                            backgroundColor: "#65341c",
                            color: "#fff4e2",
                          }}
                        >
                          Ver livro
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
