
import type { Metadata } from "next";
import { Dancing_Script, Libre_Baskerville } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";
import Acessibilidade from "./Acessibilidade";

const dancingScript = Dancing_Script({
  variable: "--font-dancing-script",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  variable: "--font-libre-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Livraria",
  description: "Encontre seus próximos livros favoritos.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${dancingScript.variable} ${libreBaskerville.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {/* CABEÇALHO */}
        <header
          className="w-full border-b shadow-sm"
          style={{
            backgroundImage:
              "linear-gradient(rgba(45, 75, 48, 0.15), rgba(45, 75, 48, 0.15)), url('/fundo-livraria.png')",
            backgroundSize: "cover",
            backgroundPosition: "center 45%",
            borderColor: "#c5d5b9",
          }}
        >
          <div className="px-5 py-7 sm:px-8 sm:py-9">
            <div className="mx-auto flex w-full max-w-screen-2xl flex-col items-center gap-5 lg:flex-row lg:justify-between lg:gap-6">
              {/* LOGO */}
              <Link
                href="/"
                aria-label="Página inicial da Livraria"
                className="shrink-0 transition hover:opacity-80"
              >
                <Image
                  src="/logo.png"
                  alt="Logo da Livraria"
                  width={180}
                  height={80}
                  priority
                  className="h-auto w-36 object-contain sm:w-40"
                />
              </Link>

              {/* PESQUISA */}
              <form
                action="/catalogo"
                method="GET"
                role="search"
                className="flex w-full max-w-xl shrink-0 overflow-hidden rounded-full shadow-md lg:max-w-2xl lg:flex-1"
                style={{
                  backgroundColor: "#ffffff",
                }}
              >
                <label htmlFor="busca-cabecalho" className="sr-only">
                  Buscar livros por título ou autor
                </label>

                <input
                  id="busca-cabecalho"
                  type="search"
                  name="busca"
                  placeholder="Buscar livros ou autores..."
                  className="min-w-0 flex-1 bg-transparent px-5 py-3 text-sm outline-none"
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#24452c",
                  }}
                />

                <button
                  type="submit"
                  aria-label="Pesquisar"
                  className="botao-busca flex items-center justify-center px-5 transition hover:opacity-70"
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#24452c",
                  }}
                >
                  <svg
                    aria-hidden="true"
                    width="21"
                    height="21"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                </button>
              </form>

              {/* NAVEGAÇÃO */}
              <nav
                aria-label="Navegação principal"
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm font-bold sm:text-base lg:justify-end lg:gap-x-5"
                style={{
                  color: "#ffffff",
                  textShadow: "0 1px 4px rgba(0, 0, 0, 0.45)",
                }}
              >
                <Link href="/catalogo" className="transition hover:underline">
                  Catálogo
                </Link>

                <Link href="/sobre" className="transition hover:underline">
                  Sobre
                </Link>

                <Link href="/biblioteca" className="transition hover:underline">
                  Biblioteca
                </Link>

                <Link href="/favoritos" className="transition hover:underline">
                  Favoritos
                </Link>

                <Link
                  href="/minha-conta"
                  className="flex items-center gap-2 transition hover:underline"
                >
                  <svg
                    aria-hidden="true"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="8" r="4" />
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                  </svg>
                  Minha conta
                </Link>

                <Link
                  href="/carrinho"
                  className="flex items-center gap-2 transition hover:underline"
                >
                  <svg
                    aria-hidden="true"
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 8h14l1 13H4L5 8Z" />
                    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
                  </svg>
                  Sacola
                </Link>
              </nav>
            </div>
          </div>
        </header>

        {/* CONTEÚDO DAS PÁGINAS */}
        <div id="conteudo-principal" className="flex-1">
          {children}
        </div>

        {/* RODAPÉ */}
        
        {/* RODAPÉ */}
        <footer
          className="w-full border-t"
          style={{
            backgroundImage:
              "linear-gradient(rgba(45, 75, 48, 0.15), rgba(45, 75, 48, 0.15)), url('/fundo-livraria.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            borderColor: "#c5d5b9",
          }}
        >
          <div className="px-5 py-8 sm:px-8 sm:py-10">
            <div className="mx-auto flex max-w-screen-2xl flex-col items-center gap-5 text-center">

              <Link
                href="/"
                aria-label="Página inicial da Livraria"
                className="transition hover:opacity-80"
              >
                <Image
                  src="/logo.png"
                  alt="Logo da Livraria"
                  width={160}
                  height={70}
                  className="h-auto w-32 object-contain"
                />
              </Link>

              <nav
                aria-label="Links do rodapé"
                className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-bold"
                style={{
                  color: "#ffffff",
                  textShadow: "0 1px 4px rgba(0, 0, 0, 0.45)",
                }}
              >
                <Link href="/catalogo" className="hover:underline">
                  Catálogo
                </Link>

                <Link href="/sobre" className="hover:underline">
                  Sobre
                </Link>

                <Link href="/biblioteca" className="hover:underline">
                  Biblioteca
                </Link>

                <Link href="/favoritos" className="hover:underline">
                  Favoritos
                </Link>

                <Link href="/minha-conta" className="hover:underline">
                  Minha conta
                </Link>

                <Link href="/carrinho" className="hover:underline">
                  Sacola
                </Link>
              </nav>

              
              {/* LOGO DA URI */}
              <div className="w-full flex justify-center items-center pt-2">
                <Image
                  src="/uri.png"
                  alt="Logo da URI"
                  width={300}
                  height={180}
                  className="mx-auto block h-auto w-28 object-contain"
                  unoptimized
                />
              </div>

            </div>
          </div>
        </footer>

        <Acessibilidade />
      </body>
    </html>
  );
}
