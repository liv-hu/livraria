
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function MinhaContaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: cliente } = await supabase
    .from("clientes")
    .select("nome")
    .eq("id", user.id)
    .single();

  const nome = cliente?.nome || "Leitor(a)";
  const inicial = nome.charAt(0).toUpperCase();

  const links = [
    { href: "/minha-conta/dados", label: "Meus dados", icon: "♙" },
    { href: "/minha-conta/pedidos", label: "Meus pedidos", icon: "▤" },
    { href: "/favoritos", label: "Favoritos", icon: "♡" },
    { href: "/biblioteca", label: "Minha biblioteca", icon: "▣" },
  ];

  return (
    <main
      className="min-h-screen px-4 py-8 sm:px-6"
      style={{
        backgroundColor: "transparent",
        color: "var(--foreground)",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[280px_1fr]">

        <aside
          className="h-fit rounded-2xl border p-5 shadow-sm"
          style={{
            backgroundColor: "var(--superficie)",
            borderColor: "var(--borda)",
          }}
        >
          <div className="flex flex-col items-center border-b pb-6 text-center"
            style={{ borderColor: "var(--borda)" }}
          >
            <div
              className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-bold"
              style={{
                backgroundColor: "var(--verde)",
                color: "#fff",
              }}
              aria-label={`Avatar de ${nome}`}
            >
              {inicial}
            </div>

            <h2 className="mt-4 text-xl font-bold">
              {nome}
            </h2>

            <p className="mt-1 break-all text-sm opacity-70">
              {user.email}
            </p>
          </div>

          <nav className="mt-5 space-y-2" aria-label="Menu da minha conta">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-3 rounded-xl px-4 py-3 font-semibold transition hover:opacity-80"
                style={{
                  color: "var(--foreground)",
                  backgroundColor: "transparent",
                }}
              >
                <span className="text-xl" aria-hidden="true">
                  {link.icon}
                </span>
                {link.label}
              </Link>
            ))}
          </nav>

          <div
            className="mt-5 border-t pt-5"
            style={{ borderColor: "var(--borda)" }}
          >
            <form action="/auth/logout" method="POST">
              <button
                type="submit"
                className="w-full rounded-xl px-4 py-3 text-left font-bold transition hover:opacity-80"
                style={{
                  backgroundColor: "var(--verde-botao)",
                  color: "#fff",
                }}
              >
                ↪ Sair da conta
              </button>
            </form>
          </div>
        </aside>

        <section className="min-w-0">
          {children}
        </section>

      </div>
    </main>
  );
}
