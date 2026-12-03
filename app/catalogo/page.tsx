
import { createClient } from "@/lib/supabase/server";
import BuscaCatalogo from "./BuscaCatalogo";

export default async function CatalogoPage() {
  const supabase = await createClient();

  // Busca os livros cadastrados
  const { data: livros, error: erroLivros } = await supabase
    .from("livros")
    .select("id, titulo, autor, genero, imagem")
    .order("id", { ascending: true });

  // Busca os formatos e preços dos livros
  const { data: produtos, error: erroProdutos } = await supabase
    .from("produtos_livro")
    .select("livro_id, formato, preco")
    .eq("ativo", true);

  return (
    <main
      className="min-h-screen px-6 py-12"
      style={{
        backgroundColor: "#fff1da",
        color: "#65341c",
        fontFamily: "Georgia, serif",
      }}
    >
      <section className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold sm:text-4xl">
            Catálogo
          </h1>
        </div>

        {erroLivros || erroProdutos ? (
          <p role="alert" className="rounded-xl bg-white p-6">
            Não foi possível carregar o catálogo. Tente novamente
            mais tarde.
          </p>
        ) : !livros || livros.length === 0 ? (
          <p className="rounded-xl bg-white p-6">
            Ainda não há livros cadastrados.
          </p>
        ) : (
          <BuscaCatalogo
            livros={livros}
            produtos={(produtos ?? []).map((produto) => ({
              ...produto,
              preco: Number(produto.preco),
            }))}
          />
        )}
      </section>
    </main>
  );
}
