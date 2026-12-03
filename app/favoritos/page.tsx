
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function FavoritosPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    redirect("/login");
  }

  const { data: favoritos, error } = await supabase
    .from("favoritos")
    .select(`
      id,
      livros (
        id,
        titulo,
        autor,
        imagem,
        genero
      )
    `)
    .eq("cliente_id", user.id)
    .order("id", { ascending: false });

  if (error) {
    console.error("Erro ao buscar favoritos:", error);
  }

  return (
    <main
      className="min-h-screen px-6 py-10"
      style={{
        backgroundColor: "#fff1da",
        color: "#65341c",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="mx-auto max-w-6xl">

        <Link
          href="/catalogo"
          className="font-semibold transition hover:underline"
        >
          ← Voltar ao catálogo
        </Link>

        <section className="mt-8">
          <p className="text-sm uppercase tracking-[0.2em] opacity-70">
            Sua coleção pessoal
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Meus favoritos
          </h1>

          <p className="mt-3 opacity-80">
            Aqui ficam os livros que você salvou para encontrar novamente.
          </p>
        </section>

        {error ? (
          <div
            className="mt-10 rounded-2xl border p-8 text-center"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          >
            <p role="alert">
              Não foi possível carregar seus favoritos. Tente novamente mais tarde.
            </p>
          </div>
        ) : !favoritos || favoritos.length === 0 ? (
          <div
            className="mt-10 rounded-2xl border px-6 py-16 text-center"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          >
            <span className="text-6xl" aria-hidden="true">
              ♡
            </span>

            <h2 className="mt-5 text-2xl font-bold">
              Sua lista está vazia
            </h2>

            <p className="mt-3 opacity-80">
              Explore nosso catálogo e salve os livros que despertarem seu interesse.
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
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {favoritos.map((item) => {
              const livro = Array.isArray(item.livros)
                ? item.livros[0]
                : item.livros;

              if (!livro) return null;

              return (
                <article
                  key={item.id}
                  className="flex flex-col rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  style={{
                    backgroundColor: "#fff4e2",
                    borderColor: "#dfc9a9",
                  }}
                >
                  <div
                    className="flex h-64 items-center justify-center overflow-hidden rounded-xl p-3"
                    style={{ backgroundColor: "#f8ead5" }}
                  >
                    {livro.imagem ? (
                      <img
                        src={livro.imagem}
                        alt={`Capa de ${livro.titulo}`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <span className="text-6xl" aria-hidden="true">
                        📖
                      </span>
                    )}
                  </div>

                  <div className="mt-5 flex flex-1 flex-col">
                    <p className="text-sm uppercase tracking-wide opacity-70">
                      {livro.genero || "Literatura"}
                    </p>

                    <h2 className="mt-2 text-xl font-bold">
                      {livro.titulo}
                    </h2>

                    <p className="mt-2 opacity-80">
                      {livro.autor}
                    </p>

                    <Link
                      href={`/livros/${livro.id}`}
                      className="mt-auto self-start rounded-xl px-5 py-3 font-bold transition hover:opacity-90"
                      style={{
                        backgroundColor: "#87ab76",
                        color: "#fff4e2",
                        marginTop: "20px",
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
      </div>
    </main>
  );
}
