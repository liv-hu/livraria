
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function BibliotecaPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    redirect("/login");
  }

  const { data: livros, error } = await supabase
    .from("biblioteca_digital")
    .select(`
      id,
      adquirido_em,
      itens_pedido (
        produtos_livro (
          livros (
            titulo,
            autor,
            imagem
          )
        )
      )
    `)
    .eq("cliente_id", user.id)
    .order("adquirido_em", { ascending: false });

  if (error) {
    console.error("Erro ao buscar biblioteca:", error);
  }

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
        <Link
          href="/catalogo"
          className="font-semibold transition hover:underline"
        >
          ← Voltar ao catálogo
        </Link>

        <section className="mt-8">
          <p className="text-sm uppercase tracking-[0.2em] opacity-70">
            Suas histórias
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Minha biblioteca digital
          </h1>

          <p className="mt-3 opacity-80">
            Todos os seus livros digitais reunidos em um só lugar.
          </p>
        </section>

        {error ? (
          <div
            className="mt-10 rounded-2xl border p-8 text-center"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <p role="alert">
              Não foi possível carregar sua biblioteca. Tente novamente mais tarde.
            </p>
          </div>
        ) : !livros || livros.length === 0 ? (
          <div
            className="mt-10 rounded-2xl border px-6 py-16 text-center"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <img
              src="/icone_livro.png"
              alt=""
              aria-hidden="true"
              className="mx-auto h-100 w-100 object-contain"
            />

            <h2 className="mt-5 text-2xl font-bold">
              Sua biblioteca está vazia
            </h2>

            <p className="mt-3 opacity-80">
              Quando você adquirir um livro digital, ele aparecerá aqui.
            </p>

            <Link
              href="/catalogo"
              className="mt-6 inline-block rounded-xl px-6 py-3 font-bold transition hover:opacity-90"
              style={{
                backgroundColor: "var(--verde-botao)",
                color: "#ffffff",
              }}
            >
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {livros.map((item) => {
              const pedidoItem = Array.isArray(item.itens_pedido)
                ? item.itens_pedido[0]
                : item.itens_pedido;

              const produto = Array.isArray(pedidoItem?.produtos_livro)
                ? pedidoItem.produtos_livro[0]
                : pedidoItem?.produtos_livro;

              const livro = Array.isArray(produto?.livros)
                ? produto.livros[0]
                : produto?.livros;

              return (
                <article
                  key={item.id}
                  className="flex h-full flex-col rounded-2xl border p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  style={{
                    backgroundColor: "var(--superficie)",
                    borderColor: "var(--borda)",
                  }}
                >
                  <div
                    className="flex h-64 shrink-0 items-center justify-center overflow-hidden rounded-xl p-3"
                    style={{
                      backgroundColor: "var(--superficie-secundaria)",
                    }}
                  >
                    {livro?.imagem ? (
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
                      Livro digital
                    </p>

                    <h2 className="mt-2 min-h-[3.5rem] text-xl font-bold">
                      {livro?.titulo || "Livro não encontrado"}
                    </h2>

                    <p className="mt-2 min-h-[3rem] opacity-80">
                      {livro?.autor || "Autor não informado"}
                    </p>

                    <p
                      className="mt-4 border-t pt-3 text-sm opacity-75"
                      style={{ borderColor: "var(--borda)" }}
                    >
                      Adquirido em:{" "}
                      {new Date(item.adquirido_em).toLocaleDateString("pt-BR")}
                    </p>

                    <Link
                      href={`/biblioteca/${item.id}`}
                      className="mt-auto mt-5 block rounded-xl px-4 py-3 text-center font-bold transition hover:opacity-90"
                      style={{
                        backgroundColor: "var(--verde-botao)",
                        color: "#ffffff",
                      }}
                    >
                      Ler livro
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
