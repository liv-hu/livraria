
import Link from "next/link";

export default function MinhaContaPage() {
  return (
    <div className="space-y-8">
      <section>
        <p className="text-sm uppercase tracking-[0.2em] opacity-70">
          Seu espaço
        </p>

        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Minha conta
        </h1>

        <p className="mt-3 opacity-80">
          Gerencie seus dados, acompanhe suas compras e organize sua coleção.
        </p>
      </section>

      <section
        className="rounded-2xl border p-6 shadow-sm sm:p-8"
        style={{
          backgroundColor: "var(--superficie)",
          borderColor: "var(--borda)",
        }}
      >
        <span className="text-4xl" aria-hidden="true">
          ♡
        </span>

        <h2 className="mt-4 text-2xl font-bold">
          Bem-vindo(a) à sua área pessoal!
        </h2>

        <p className="mt-3 opacity-80">
          Aqui você encontra tudo o que precisa para acompanhar sua experiência
          na livraria.
        </p>
      </section>

      <section>
        <h2 className="mb-5 text-2xl font-bold">
          Acesso rápido
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/minha-conta/dados"
            className="card-acesso-rapido rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <span className="text-3xl" aria-hidden="true">♙</span>
            <h3 className="mt-3 text-xl font-bold">Meus dados</h3>
            <p className="mt-2 text-sm opacity-80">
              Consulte suas informações pessoais e seus dados de cadastro.
            </p>
          </Link>

          <Link
            href="/minha-conta/pedidos"
            className="card-acesso-rapido rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <span className="text-3xl" aria-hidden="true">▤</span>
            <h3 className="mt-3 text-xl font-bold">Meus pedidos</h3>
            <p className="mt-2 text-sm opacity-80">
              Acompanhe suas compras e consulte os detalhes dos pedidos.
            </p>
          </Link>

          <Link
            href="/favoritos"
            className="card-acesso-rapido rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <span className="text-3xl" aria-hidden="true">♡</span>
            <h3 className="mt-3 text-xl font-bold">Favoritos</h3>
            <p className="mt-2 text-sm opacity-80">
              Encontre novamente os livros que você salvou.
            </p>
          </Link>

          <Link
            href="/biblioteca"
            className="card-acesso-rapido rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <span className="text-3xl" aria-hidden="true">▣</span>
            <h3 className="mt-3 text-xl font-bold">Minha biblioteca</h3>
            <p className="mt-2 text-sm opacity-80">
              Acesse os livros digitais adquiridos.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
