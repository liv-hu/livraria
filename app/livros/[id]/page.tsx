
import OpcoesCompra from "./OpcoesCompra";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import BotaoFavorito from "./BotaoFavorito";

type PaginaLivroProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PaginaLivro({
  params,
}: PaginaLivroProps) {
  const { id } = await params;

  const supabase = await createClient();

  // Busca as informações do livro
  const { data: livro, error: erroLivro } = await supabase
    .from("livros")
    .select("*")
    .eq("id", id)
    .single();

  if (erroLivro || !livro) {
    notFound();
  }

  // Busca os formatos e preços disponíveis
  const { data: produtos, error: erroProdutos } = await supabase
    .from("produtos_livro")
    .select("id, formato, preco, estoque")
    .eq("livro_id", id)
    .eq("ativo", true)
    .order("preco", { ascending: true });

  return (
    <main
      className="min-h-screen px-6 py-10"
      style={{
        backgroundColor: "transparent",
        color: "var(--foreground)",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="mx-auto max-w-6xl">

        {/* VOLTAR AO CATÁLOGO */}
        <Link
          href="/catalogo"
          className="font-semibold transition hover:underline"
        >
          ← Voltar ao catálogo
        </Link>

        <div className="mt-8 grid items-start gap-10 md:grid-cols-2">

          {/* CAPA DO LIVRO */}
          <div
            className="flex min-h-[560px] items-center justify-center overflow-hidden rounded-2xl p-8"
            style={{ backgroundColor: "var(--superficie)" }}
          >
            {livro.imagem ? (
              <img
                src={livro.imagem}
                alt={`Capa do livro ${livro.titulo}`}
                className="max-h-[540px] max-w-full rounded-lg object-contain"
              />
            ) : (
              <div className="flex flex-col items-center gap-4">
                <span className="text-7xl" aria-hidden="true">
                  📖
                </span>
                <p className="text-sm">
                  Capa não disponível
                </p>
              </div>
            )}
          </div>

          {/* INFORMAÇÕES DO LIVRO */}
          <section>
            <p className="text-sm uppercase tracking-[0.2em] opacity-70">
              {livro.genero || "Literatura"}
            </p>

            <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
              {livro.titulo}
            </h1>

            <p className="mt-3 text-lg opacity-80">
              Por {livro.autor}
            </p>

            {/* DESCRIÇÃO */}
            <div
              className="mt-8 border-t pt-6"
              style={{ borderColor: "var(--borda)" }}
            >
              <h2 className="text-xl font-bold">
                Sobre o livro
              </h2>

              <p className="mt-3 leading-relaxed">
                {livro.descricao || "Descrição não disponível."}
              </p>
            </div>

            {/* OPÇÕES DE COMPRA */}
            <div
              className="mt-8 rounded-2xl p-6"
              style={{
                backgroundColor: "var(--superficie)",
                border: "1px solid var(--borda)",
              }}
            >
              <h2 className="text-xl font-bold">
                Escolha seu formato
              </h2>

              <p className="mt-2 mb-5 text-sm opacity-75">
                Selecione a versão que deseja adquirir.
              </p>

              {erroProdutos ? (
                <p role="alert" className="mt-3">
                  Não foi possível carregar os preços.
                </p>
              ) : (
                <OpcoesCompra
                  livroId={Number(livro.id)}
                  titulo={livro.titulo}
                  autor={livro.autor}
                  produtos={(produtos ?? []).map((produto) => ({
                    ...produto,
                    estoque:
                      produto.estoque === null
                        ? null
                        : Number(produto.estoque),
                    preco: Number(produto.preco),
                  }))}
                />
              )}
            </div>

            {/* FAVORITOS */}
            <div className="mt-6">
              <BotaoFavorito livroId={Number(livro.id)} />
            </div>

          </section>
        </div>
      </div>
    </main>
  );
}
