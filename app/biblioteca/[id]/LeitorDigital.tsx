
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type LeitorDigitalProps = {
  bibliotecaId: number;
  titulo: string;
  autor: string;
};

type TemaLeitura = "claro" | "sepia" | "escuro";

const paginas = [
  "A leitura é uma forma de conhecer novos lugares, ideias e histórias. Cada página representa uma oportunidade de descobrir algo diferente.",
  "Em uma pequena cidade, havia uma biblioteca que recebia visitantes de todos os cantos. Alguns procuravam conhecimento, outros buscavam apenas um momento de tranquilidade.",
  "Entre as estantes, os livros guardavam histórias de aventuras, mistérios e descobertas. Cada leitor encontrava ali algo que fazia sentido para sua própria jornada.",
  "Com o passar do tempo, a biblioteca se tornou um lugar especial. As pessoas voltavam não apenas pelos livros, mas também pela sensação de encontrar um novo mundo a cada leitura.",
  "E assim, página após página, novas histórias continuavam surgindo. Afinal, toda grande jornada pode começar com a simples decisão de abrir um livro.",
];

export default function LeitorDigital({
  bibliotecaId,
  titulo,
  autor,
}: LeitorDigitalProps) {
  const [supabase] = useState(() => createClient());
  const leitorRef = useRef<HTMLDivElement>(null);

  const [paginaAtual, setPaginaAtual] = useState(1);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [tamanhoFonte, setTamanhoFonte] = useState(18);
  const [temaLeitura, setTemaLeitura] = useState<TemaLeitura>("claro");
  const [maximizado, setMaximizado] = useState(false);

  const coresTema = {
    claro: {
      fundo: "#fff4e2",
      texto: "#24452c",
      borda: "#c5d5b9",
    },
    sepia: {
      fundo: "#f1e2c5",
      texto: "#3f5137",
      borda: "#d6c19e",
    },
    escuro: {
      fundo: "#252525",
      texto: "#f5ead8",
      borda: "#55504a",
    },
  };

  const coresAtuais = coresTema[temaLeitura];

  // Atualiza o estado quando entra ou sai da tela cheia.
  useEffect(() => {
    function atualizarTelaCheia() {
      setMaximizado(document.fullscreenElement === leitorRef.current);
    }

    document.addEventListener("fullscreenchange", atualizarTelaCheia);

    return () => {
      document.removeEventListener("fullscreenchange", atualizarTelaCheia);
    };
  }, []);

  // Ativa ou desativa a tela cheia.
  async function alternarTelaCheia() {
    try {
      if (!document.fullscreenElement) {
        await leitorRef.current?.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      setErro("Não foi possível ativar a tela cheia neste navegador.");
    }
  }

  // Carrega o progresso e as preferências salvas.
  useEffect(() => {
    async function carregarProgresso() {
      const { data, error } = await supabase
        .from("progresso_leitura")
        .select("pagina_atual, tamanho_fonte, tema_leitura")
        .eq("biblioteca_id", bibliotecaId)
        .maybeSingle();

      if (error) {
        setErro("Não foi possível carregar seu progresso.");
      } else if (data) {
        const paginaSalva = Math.min(
          Math.max(data.pagina_atual, 1),
          paginas.length
        );

        setPaginaAtual(paginaSalva);

        setTamanhoFonte(
          Math.min(Math.max(data.tamanho_fonte, 14), 28)
        );

        if (
          data.tema_leitura === "claro" ||
          data.tema_leitura === "sepia" ||
          data.tema_leitura === "escuro"
        ) {
          setTemaLeitura(data.tema_leitura);
        }
      }

      setCarregando(false);
    }

    carregarProgresso();
  }, [bibliotecaId, supabase]);

  // Salva a página atual e as preferências.
  async function salvarProgresso(novaPagina: number) {
    setSalvando(true);
    setErro("");

    const { data: existente, error: erroBusca } = await supabase
      .from("progresso_leitura")
      .select("id")
      .eq("biblioteca_id", bibliotecaId)
      .maybeSingle();

    if (erroBusca) {
      setErro("Não foi possível salvar seu progresso.");
      setSalvando(false);
      return;
    }

    let error;

    if (existente) {
      const resultado = await supabase
        .from("progresso_leitura")
        .update({
          pagina_atual: novaPagina,
          tamanho_fonte: tamanhoFonte,
          tema_leitura: temaLeitura,
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", existente.id);

      error = resultado.error;
    } else {
      const resultado = await supabase
        .from("progresso_leitura")
        .insert({
          biblioteca_id: bibliotecaId,
          pagina_atual: novaPagina,
          tamanho_fonte: tamanhoFonte,
          tema_leitura: temaLeitura,
        });

      error = resultado.error;
    }

    if (error) {
      setErro("Não foi possível salvar seu progresso.");
    }

    setSalvando(false);
  }

  // Avança ou volta uma página.
  async function mudarPagina(novaPagina: number) {
    if (novaPagina < 1 || novaPagina > paginas.length) {
      return;
    }

    setPaginaAtual(novaPagina);
    await salvarProgresso(novaPagina);
  }

  // Altera e salva o tamanho da fonte.
  async function mudarTamanhoFonte(novoTamanho: number) {
    setTamanhoFonte(novoTamanho);
    setSalvando(true);
    setErro("");

    const { data: existente, error: erroBusca } = await supabase
      .from("progresso_leitura")
      .select("id")
      .eq("biblioteca_id", bibliotecaId)
      .maybeSingle();

    if (erroBusca) {
      setErro("Não foi possível salvar o tamanho da fonte.");
      setSalvando(false);
      return;
    }

    let error;

    if (existente) {
      const resultado = await supabase
        .from("progresso_leitura")
        .update({
          pagina_atual: paginaAtual,
          tamanho_fonte: novoTamanho,
          tema_leitura: temaLeitura,
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", existente.id);

      error = resultado.error;
    } else {
      const resultado = await supabase
        .from("progresso_leitura")
        .insert({
          biblioteca_id: bibliotecaId,
          pagina_atual: paginaAtual,
          tamanho_fonte: novoTamanho,
          tema_leitura: temaLeitura,
        });

      error = resultado.error;
    }

    if (error) {
      setErro("Não foi possível salvar o tamanho da fonte.");
    }

    setSalvando(false);
  }

  // Altera e salva o tema de leitura.
  async function mudarTemaLeitura(novoTema: TemaLeitura) {
    setTemaLeitura(novoTema);
    setSalvando(true);
    setErro("");

    const { data: progresso, error: erroBusca } = await supabase
      .from("progresso_leitura")
      .select("id")
      .eq("biblioteca_id", bibliotecaId)
      .maybeSingle();

    if (erroBusca) {
      setErro("Não foi possível buscar o progresso.");
      setSalvando(false);
      return;
    }

    let resultado;

    if (progresso) {
      resultado = await supabase
        .from("progresso_leitura")
        .update({
          pagina_atual: paginaAtual,
          tamanho_fonte: tamanhoFonte,
          tema_leitura: novoTema,
          atualizado_em: new Date().toISOString(),
        })
        .eq("id", progresso.id);
    } else {
      resultado = await supabase
        .from("progresso_leitura")
        .insert({
          biblioteca_id: bibliotecaId,
          pagina_atual: paginaAtual,
          tamanho_fonte: tamanhoFonte,
          tema_leitura: novoTema,
        });
    }

    if (resultado.error) {
      setErro("Não foi possível salvar o tema.");
    }

    setSalvando(false);
  }

  if (carregando) {
    return (
      <p
        className="mt-8 text-center"
        style={{ color: "#24452c" }}
      >
        Carregando sua leitura...
      </p>
    );
  }

  return (
    <div
      ref={leitorRef}
      className="leitor-digital mx-auto mt-8 max-w-5xl rounded-2xl border p-5 shadow-sm sm:p-8"
      style={{
        backgroundColor: coresAtuais.fundo,
        color: coresAtuais.texto,
        borderColor: coresAtuais.borda,
        fontFamily: "Georgia, serif",
      }}
    >
      {/* Cabeçalho do leitor */}
      <div className="border-b pb-6" style={{ borderColor: coresAtuais.borda }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm uppercase tracking-[0.2em] opacity-70">
            Leitura digital
          </p>

          <button
            type="button"
            onClick={alternarTelaCheia}
            className="rounded-lg border px-4 py-2 text-sm font-semibold transition hover:opacity-80"
            style={{
              backgroundColor: "#315c3b",
              color: "#ffffff",
              borderColor: "#315c3b",
            }}
            aria-label={
              maximizado
                ? "Sair da tela cheia"
                : "Maximizar área de leitura"
            }
          >
            {maximizado ? "⛶ Sair da tela cheia" : "⛶ Maximizar leitura"}
          </button>
        </div>

        <h2
          className="mt-3 text-2xl font-bold sm:text-3xl"
          style={{ color: coresAtuais.texto }}
        >
          {titulo}
        </h2>

        <p className="mt-2 opacity-80">
          Por {autor}
        </p>

        <Link
          href="/biblioteca"
          className="mt-5 inline-block font-semibold underline underline-offset-4 transition hover:opacity-70"
          style={{ color: coresAtuais.texto }}
        >
          ← Voltar à biblioteca
        </Link>
      </div>

      {/* Controles de leitura */}
      <section className="mt-6">
        <h3
          className="font-bold"
          style={{ color: coresAtuais.texto }}
        >
          Personalize sua leitura
        </h3>

        {/* Tamanho da fonte */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">
            Tamanho da fonte:
          </span>

          <button
            onClick={() =>
              mudarTamanhoFonte(Math.max(14, tamanhoFonte - 2))
            }
            disabled={tamanhoFonte <= 14 || salvando}
            className="rounded-lg border px-4 py-2 font-bold transition hover:opacity-75 disabled:opacity-40"
            style={{
              backgroundColor: "#315c3b",
              color: "#ffffff",
              borderColor: "#315c3b",
            }}
            aria-label="Diminuir tamanho da fonte"
          >
            A−
          </button>

          <span className="text-sm" aria-live="polite">
            {tamanhoFonte}px
          </span>

          <button
            onClick={() =>
              mudarTamanhoFonte(Math.min(28, tamanhoFonte + 2))
            }
            disabled={tamanhoFonte >= 28 || salvando}
            className="rounded-lg border px-4 py-2 font-bold transition hover:opacity-75 disabled:opacity-40"
            style={{
              backgroundColor: "#315c3b",
              color: "#ffffff",
              borderColor: "#315c3b",
            }}
            aria-label="Aumentar tamanho da fonte"
          >
            A+
          </button>

          <button
            onClick={() => mudarTamanhoFonte(18)}
            disabled={tamanhoFonte === 18 || salvando}
            className="rounded-lg border px-4 py-2 text-sm font-semibold transition hover:opacity-75 disabled:opacity-40"
            style={{
              backgroundColor: "#315c3b",
              color: "#ffffff",
              borderColor: "#315c3b",
            }}
          >
            Padrão
          </button>
        </div>

        {/* Temas */}
        <div className="mt-6">
          <p className="mb-3 text-sm font-semibold">
            Tema de leitura:
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => mudarTemaLeitura("claro")}
              disabled={salvando}
              aria-pressed={temaLeitura === "claro"}
              className="rounded-lg border px-4 py-2 text-sm font-semibold transition hover:opacity-75 disabled:opacity-50"
              style={{
                backgroundColor: "#315c3b",
                color: "#ffffff",
                borderColor: temaLeitura === "claro" ? "#87ab76" : "#315c3b",
                outline: temaLeitura === "claro" ? "2px solid #87ab76" : "none",
              }}
            >
              Claro
            </button>

            <button
              onClick={() => mudarTemaLeitura("sepia")}
              disabled={salvando}
              aria-pressed={temaLeitura === "sepia"}
              className="rounded-lg border px-4 py-2 text-sm font-semibold transition hover:opacity-75 disabled:opacity-50"
              style={{
                backgroundColor: "#315c3b",
                color: "#ffffff",
                borderColor: temaLeitura === "sepia" ? "#87ab76" : "#315c3b",
                outline: temaLeitura === "sepia" ? "2px solid #87ab76" : "none",
              }}
            >
              Sépia
            </button>

            <button
              onClick={() => mudarTemaLeitura("escuro")}
              disabled={salvando}
              aria-pressed={temaLeitura === "escuro"}
              className="rounded-lg border px-4 py-2 text-sm font-semibold transition hover:opacity-75 disabled:opacity-50"
              style={{
                backgroundColor: "#315c3b",
                color: "#ffffff",
                borderColor: temaLeitura === "escuro" ? "#87ab76" : "#315c3b",
                outline: temaLeitura === "escuro" ? "2px solid #87ab76" : "none",
              }}
            >
              Escuro
            </button>
          </div>
        </div>
      </section>

      {/* Área de leitura */}
      <article
        className="my-8 rounded-xl border px-6 py-10 sm:px-12 sm:py-14"
        style={{
          minHeight: "320px",
          fontSize: `${tamanhoFonte}px`,
          lineHeight: 1.9,
          backgroundColor: coresAtuais.fundo,
          color: coresAtuais.texto,
          borderColor: coresAtuais.borda,
        }}
      >
        <p className="mx-auto max-w-2xl text-justify">
          {paginas[paginaAtual - 1]}
        </p>
      </article>

      {/* Navegação entre páginas */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-sm opacity-75">
            Progresso da leitura
          </span>

          <span className="text-sm font-bold">
            {Math.round((paginaAtual / paginas.length) * 100)}%
          </span>
        </div>

        <div
          className="mb-6 h-2 overflow-hidden rounded-full"
          style={{ backgroundColor: coresAtuais.borda }}
          role="progressbar"
          aria-valuenow={paginaAtual}
          aria-valuemin={1}
          aria-valuemax={paginas.length}
          aria-label="Progresso da leitura"
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${(paginaAtual / paginas.length) * 100}%`,
              backgroundColor: "#87ab76",
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            onClick={() => mudarPagina(paginaAtual - 1)}
            disabled={paginaAtual === 1 || salvando}
            className="rounded-xl px-4 py-3 text-sm font-bold transition hover:opacity-80 disabled:opacity-40 sm:px-6"
            style={{
              backgroundColor: "#315c3b",
              color: "#ffffff",
            }}
          >
            ← Anterior
          </button>

          <p className="text-center text-sm font-semibold">
            Página {paginaAtual} de {paginas.length}
          </p>

          <button
            onClick={() => mudarPagina(paginaAtual + 1)}
            disabled={paginaAtual === paginas.length || salvando}
            className="rounded-xl px-4 py-3 text-sm font-bold transition hover:opacity-80 disabled:opacity-40 sm:px-6"
            style={{
              backgroundColor: "#315c3b",
              color: "#ffffff",
            }}
          >
            Próxima →
          </button>
        </div>
      </section>

      {/* Status de salvamento */}
      <div
        className="mt-6 border-t pt-4 text-sm"
        style={{ borderColor: coresAtuais.borda }}
      >
        <p aria-live="polite">
          {salvando
            ? "Salvando suas preferências..."
            : "Seu progresso e suas preferências são salvos automaticamente."}
        </p>

        {erro && (
          <p className="mt-2 font-semibold" role="alert">
            {erro}
          </p>
        )}
      </div>
    </div>
  );
}
