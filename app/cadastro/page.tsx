
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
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

export default function CadastroPage() {
  const router = useRouter();
  const supabase = createClient();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [carregando, setCarregando] = useState(false);

  const senhasCoincidem =
    confirmarSenha.length > 0 && senha === confirmarSenha;

  const senhasDiferentes =
    confirmarSenha.length > 0 && senha !== confirmarSenha;

  async function handleCadastro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    setSucesso("");

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não são iguais. Confira os dois campos.");
      return;
    }

    setCarregando(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          nome,
        },
      },
    });

    if (error) {
      setErro(error.message);
      setCarregando(false);
      return;
    }

    if (data.session && data.user) {
      const { error: erroCliente } = await supabase
        .from("clientes")
        .insert({
          id: data.user.id,
          nome,
        });

      if (erroCliente) {
        setErro(
          "Sua conta foi criada, mas houve um problema ao salvar seus dados. Entre em contato com o suporte."
        );
        setCarregando(false);
        return;
      }

      router.push("/");
      router.refresh();
      return;
    }

    setSucesso(
      "Cadastro realizado! Verifique seu e-mail para confirmar sua conta antes de entrar."
    );
    setCarregando(false);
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
          {/* Cabeçalho */}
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
              Faça parte da nossa livraria
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Criar conta
            </h1>
          </div>

          {/* Formulário */}
          <form onSubmit={handleCadastro} className="space-y-5">
            <div>
              <label
                htmlFor="nome"
                className="mb-2 block text-sm font-semibold"
              >
                Nome completo <span aria-hidden="true">*</span>
              </label>

              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(event) => setNome(event.target.value)}
                placeholder="Digite seu nome"
                required
                autoComplete="name"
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

            {/* Senha */}
            <div>
              <div className="mb-2 flex items-center gap-2">
                <label
                  htmlFor="senha"
                  className="text-sm font-semibold"
                >
                  Senha <span aria-hidden="true">*</span>
                </label>

                <span
                  title="A senha precisa ter pelo menos 6 caracteres."
                  className="inline-flex cursor-help"
                  tabIndex={0}
                  role="img"
                  aria-label="Informação: a senha precisa ter pelo menos 6 caracteres."
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </svg>
                </span>
              </div>

              <div className="relative">
                <input
                  id="senha"
                  type={mostrarSenha ? "text" : "password"}
                  value={senha}
                  onChange={(event) => setSenha(event.target.value)}
                  placeholder="Crie uma senha"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  aria-required="true"
                  aria-describedby="senha-ajuda"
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

              <p id="senha-ajuda" className="mt-2 text-xs opacity-75">
                A senha deve ter pelo menos 6 caracteres.
              </p>
            </div>

            {/* Confirmar senha */}
            <div>
              <label
                htmlFor="confirmarSenha"
                className="mb-2 block text-sm font-semibold"
              >
                Confirmar senha <span aria-hidden="true">*</span>
              </label>

              <div className="relative">
                <input
                  id="confirmarSenha"
                  type={mostrarConfirmacao ? "text" : "password"}
                  value={confirmarSenha}
                  onChange={(event) =>
                    setConfirmarSenha(event.target.value)
                  }
                  placeholder="Digite a senha novamente"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  aria-required="true"
                  aria-invalid={senhasDiferentes}
                  aria-describedby="confirmar-ajuda"
                  className="w-full rounded-xl border px-4 py-3 pr-14 text-sm outline-none transition focus:ring-2"
                  style={{
                    backgroundColor: "#ffffff",
                    borderColor: senhasDiferentes
                      ? "#c45b4b"
                      : senhasCoincidem
                        ? "#52834a"
                        : "#dfc9a9",
                    color: "#65341c",
                  }}
                />

                <button
                  type="button"
                  className="botao-olho absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg"
                  onClick={() =>
                    setMostrarConfirmacao(!mostrarConfirmacao)
                  }
                  aria-label={
                    mostrarConfirmacao
                      ? "Ocultar confirmação da senha"
                      : "Mostrar confirmação da senha"
                  }
                  aria-pressed={mostrarConfirmacao}
                  title={
                    mostrarConfirmacao
                      ? "Ocultar senha"
                      : "Mostrar senha"
                  }
                >
                  <IconeOlho visivel={mostrarConfirmacao} />
                </button>
              </div>

              <p
                id="confirmar-ajuda"
                aria-live="polite"
                className="mt-2 text-xs"
                style={{
                  color: senhasDiferentes
                    ? "#a33d32"
                    : senhasCoincidem
                      ? "#426b39"
                      : "inherit",
                }}
              >
                {senhasDiferentes
                  ? "As senhas não coincidem. Verifique novamente."
                  : senhasCoincidem
                    ? "As senhas coincidem."
                    : "Digite novamente a senha criada acima."}
              </p>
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

            {sucesso && (
              <div
                role="status"
                className="rounded-xl border px-4 py-3 text-sm"
                style={{
                  backgroundColor: "#e5efdf",
                  borderColor: "#87ab76",
                  color: "#42613b",
                }}
              >
                {sucesso}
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
              {carregando ? "Criando conta..." : "Criar minha conta"}
            </button>
          </form>

          {/* Login */}
          <div
            className="mt-7 border-t pt-6 text-center"
            style={{ borderColor: "#dfc9a9" }}
          >
            <p className="text-sm opacity-80">
              Já possui uma conta?
            </p>

            <Link
              href="/login"
              className="mt-2 inline-block font-bold underline underline-offset-4 transition hover:opacity-70"
            >
              Entrar na minha conta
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
