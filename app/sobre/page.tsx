
import Link from "next/link";

export default function SobrePage() {
  return (
    <main
      className="min-h-screen px-5 py-12 sm:px-8 sm:py-16"
      style={{
        backgroundColor: "transparent",
        color: "var(--foreground)",
        fontFamily: "var(--font-libre-baskerville), Georgia, serif",
      }}
    >
      <div className="mx-auto max-w-5xl">

        {/* APRESENTAÇÃO */}
        <section className="mb-14 text-center">
          <p className="text-sm uppercase tracking-[0.25em] opacity-70">
            Conheça nosso projeto
          </p>

          <h1 className="mt-4 text-4xl font-bold sm:text-5xl">
            Sobre nós
          </h1>

          <div
            className="mx-auto mt-6 h-1 w-20 rounded-full"
            style={{ backgroundColor: "var(--verde)" }}
          />

          <p className="mx-auto mt-8 max-w-3xl text-base leading-8 sm:text-lg">
            Uma livraria pensada para aproximar pessoas da leitura,
            tornando o acesso aos livros mais simples, acessível e especial.
          </p>
        </section>

        {/* NOSSO PROJETO */}
        <section
          className="rounded-3xl border p-7 shadow-sm sm:p-10"
          style={{
            backgroundColor: "var(--superficie)",
            borderColor: "var(--borda)",
          }}
        >
          <h2 className="text-2xl font-bold sm:text-3xl">
            Uma livraria pensada para aproximar pessoas da leitura
          </h2>

          <p className="mt-5 leading-8">
            Esta livraria virtual foi desenvolvida como parte de um
            projeto acadêmico para a disciplina de Design de Interfaces e Usabilidade.
            A proposta surgiu da ideia de facilitar o acesso aos livros,
            oferecendo uma experiência de navegação organizada, intuitiva e agradável.
          </p>

          <p className="mt-4 leading-8">
            Acreditamos que a leitura pode abrir portas para novos
            conhecimentos, experiências e descobertas. No entanto,
            sabemos que o preço de algumas obras pode dificultar
            o acesso aos livros e desestimular o hábito da leitura.
          </p>
        </section>

        {/* NOSSO PROPÓSITO */}
        <section className="mt-8 grid gap-8 sm:grid-cols-2">

          <div
            className="rounded-3xl border p-7 shadow-sm sm:p-8"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <h2 className="mt-4 text-2xl font-bold">
              Nosso propósito
            </h2>

            <p className="mt-4 leading-8">
              O principal objetivo do projeto é desenvolver uma
              plataforma de e-commerce que contribua para tornar
              os livros mais acessíveis, especialmente para pessoas
              que encontram dificuldades financeiras para adquiri-los.
            </p>

            <p className="mt-4 leading-8">
              Além disso, buscamos incentivar o interesse pela leitura,
              atendendo tanto quem já possui esse hábito quanto quem
              deseja começar a explorar o universo literário.
            </p>
          </div>

          <div
            className="rounded-3xl border p-7 shadow-sm sm:p-8"
            style={{
              backgroundColor: "var(--superficie)",
              borderColor: "var(--borda)",
            }}
          >
            <h2 className="mt-4 text-2xl font-bold">
              Uma experiência pensada para o usuário
            </h2>

            <p className="mt-4 leading-8">
              Mais do que apresentar um catálogo de livros, o projeto
              busca proporcionar uma experiência simples e agradável
              durante toda a navegação.
            </p>

            <p className="mt-4 leading-8">
              Por isso, a plataforma conta com recursos como pesquisa,
              categorias, filtros, páginas individuais para cada livro,
              sacola de compras e acompanhamento de pedidos.
            </p>

            <p className="mt-4 leading-8">
              O desenvolvimento da interface também considera as
              necessidades e preferências identificadas em uma pesquisa
              com usuários, além de princípios de usabilidade que
              auxiliam na criação de sistemas mais fáceis de compreender
              e utilizar.
            </p>
          </div>
        </section>

        {/* ENCERRAMENTO */}
        <section className="mt-14 py-8 text-center">
          <h2 className="text-2xl font-bold sm:text-3xl">
            Nossa ideia
          </h2>

          <p className="mx-auto mt-5 max-w-3xl leading-8">
            Queremos mostrar que encontrar uma nova leitura pode ser
            uma experiência simples, acessível e especial.
          </p>

          <p className="mx-auto mt-4 max-w-3xl leading-8">
            Este projeto representa nosso esforço em aplicar os
            conhecimentos adquiridos na disciplina, unindo design,
            tecnologia e preocupação com a experiência do usuário.
          </p>

          <Link
            href="/catalogo"
            className="mt-8 inline-block rounded-xl px-8 py-3 font-bold shadow-sm transition hover:opacity-85"
            style={{
              backgroundColor: "var(--verde-botao)",
              color: "#ffffff",
            }}
          >
            Explorar catálogo
          </Link>
        </section>

      </div>
    </main>
  );
}
