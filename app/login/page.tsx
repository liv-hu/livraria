
"use client";

import { Suspense, FormEvent, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";

function IconeOlho({ visivel }: { visivel: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {visivel ? (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a15.8 15.8 0 0 1-3.1 3.8" />
          <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4-.8" />
        </>
      )}
    </svg>
  );
}

function FormularioLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    setCarregando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setErro("E-mail ou senha incorretos.");
      setCarregando(false);
      return;
    }

    const destino = searchParams.get("next") || "/";

    router.push(destino);
    router.refresh();
  }

  return (
    <main
      className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-6"
      style={{
        backgroundColor: "#fff1da",
        color: "#65341c",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="w-full max-w-xl">
        <div
          className="rounded-2xl border p-7 shadow-sm sm:p-10"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
          }}
        >
          <div className="mb-8 text-center">
            <div
              className="mx-auto mb-5 flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border p-2"
              style={{
                borderColor: "#dfc9a9",
                backgroundColor: "#24452c",
              }}
            >
              <Image
                src="/logo.png"
                alt="Logo da livraria"
                width={88}
                height={88}
                className="h-full w-full object-contain"
                priority
              />
            </div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] opacity-70">
              Bem-vindo de volta
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Entrar na conta
            </h1>

            <p className="mt-3 text-sm leading-relaxed opacity-80">
              Acesse sua conta para acompanhar seus pedidos
              e aproveitar sua biblioteca.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold"
              >
                E-mail <span aria-hidden="true">*</span>
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="seuemail@email.com"
                required
                autoComplete="email"
                aria-required="true"
                className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition focus:ring-2"
                style={{
                  backgroundColor: "#ffffff",
                  borderColor: "#dfc9a9",
                  color: "#65341c",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold"
              >
                Senha <span aria-hidden="true">*</span>
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={mostrarSenha ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Digite sua senha"
                  required
                  autoComplete="current-password"
                  aria-required="true"
                  className="w-full rounded-xl border px-4 py-3 pr-14 text-sm outline-none transition focus:ring-2"
                  style={{
                    backgroundColor: "#ffffff",
                    borderColor: "#dfc9a9",
                    color: "#65341c",
                  }}
                />

                <button
                  type="button"
                  className="botao-olho absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg"
                  onClick={() => setMostrarSenha(!mostrarSenha)}
                  aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={mostrarSenha}
                  title={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
                >
                  <IconeOlho visivel={mostrarSenha} />
                </button>
              </div>
            </div>

            {erro && (
              <div
                role="alert"
                className="rounded-xl border px-4 py-3 text-sm"
                style={{
                  backgroundColor: "#f8e5df",
                  borderColor: "#c98d7d",
                  color: "#853b2b",
                }}
              >
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="w-full rounded-xl px-5 py-3.5 text-base font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                backgroundColor: "#87ab76",
                color: "#fff4e2",
              }}
            >
              {carregando ? "Entrando..." : "Entrar"}
            </button>
          </form>

          <div
            className="mt-7 border-t pt-6 text-center"
            style={{ borderColor: "#dfc9a9" }}
          >
            <p className="text-sm opacity-80">
              Ainda não possui uma conta?
            </p>

            <Link
              href="/cadastro"
              className="mt-2 inline-block font-bold underline underline-offset-4 transition hover:opacity-70"
            >
              Criar minha conta
            </Link>
          </div>

          <p className="mt-7 text-center text-xs opacity-60">
            Sua próxima leitura começa aqui.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          Carregando...
        </main>
      }
    >
      <FormularioLogin />
    </Suspense>
  );
}
