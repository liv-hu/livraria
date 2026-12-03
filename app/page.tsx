
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();

  // Busca os livros cadastrados
  const { data: livros, error: erroLivros } = await supabase
    .from("livros")
    .select("id, titulo, autor, genero, imagem")
    .order("id", { ascending: true });

  // Busca os preços dos produtos ativos
  const { data: produtos, error: erroProdutos } = await supabase
    .from("produtos_livro")
    .select("livro_id, formato, preco")
    .eq("ativo", true);

  // Seleciona até quatro livros para os destaques
  const livrosDestaque = (livros ?? []).slice(0, 4);

  // Encontra o menor preço disponível de cada livro
  function obterMenorPreco(livroId: number) {
    const precos = (produtos ?? [])
      .filter((produto) => produto.livro_id === livroId)
      .map((produto) => Number(produto.preco));

    if (precos.length === 0) return null;

    return Math.min(...precos);
  }

  // Formata os valores para reais
  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <>
      {/* APRESENTAÇÃO */}
      <section className="mx-auto max-w-7xl px-6 py-20 text-center sm:py-24">
        <h1
          className="text-5xl font-medium leading-tight sm:text-6xl md:text-7xl"
          style={{
            fontFamily: "var(--font-dancing-script), cursive",
            color: "#65341c",
          }}
        >
          A leitura deve estar ao alcance de todos
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed sm:text-base">
          Descubra novas histórias, encontre seus próximos livros
          favoritos e tenha a leitura sempre ao seu alcance.
        </p>

        <Link
          href="/catalogo"
          className="mt-8 inline-block rounded-xl px-7 py-3 font-semibold transition hover:opacity-80"
          style={{
            backgroundColor: "#65341c",
            color: "#fff1da",
          }}
        >
          Explorar catálogo
        </Link>
      </section>

      {/* LIVROS EM DESTAQUE */}
      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-widest">
            Algumas histórias para começar
          </p>

          <h2 className="mt-2 text-3xl font-bold">
            Livros em destaque
          </h2>
        </div>

        {erroLivros || erroProdutos ? (
          <p role="alert" className="rounded-xl bg-white p-6">
            Não foi possível carregar os livros. Tente novamente
            mais tarde.
          </p>
        ) : livrosDestaque.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-center">
            Ainda não há livros cadastrados.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {livrosDestaque.map((livro) => {
              const menorPreco = obterMenorPreco(livro.id);

              return (
                <article
                  key={livro.id}
                  className="overflow-hidden rounded-2xl p-4 shadow-sm"
                  style={{ backgroundColor: "#fff4e2" }}
                >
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
                      <span className="text-sm">
                        Capa indisponível
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    {livro.genero && (
                      <p className="text-xs uppercase tracking-wider">
                        {livro.genero}
                      </p>
                    )}

                    <h3 className="mt-2 text-lg font-bold">
                      {livro.titulo}
                    </h3>

                    <p className="mt-1 text-sm">
                      {livro.autor}
                    </p>

                    <p className="mt-4 font-semibold">
                      {menorPreco !== null
                        ? `A partir de ${formatarMoeda(menorPreco)}`
                        : "Consulte as opções disponíveis"}
                    </p>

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
        )}

        <div className="mt-10 text-center">
          <Link
            href="/catalogo"
            className="font-bold underline underline-offset-4"
          >
            Ver todos os livros
          </Link>
        </div>
      </section>

    </>
  );
}
