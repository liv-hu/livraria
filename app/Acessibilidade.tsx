
"use client";

import { useEffect, useState } from "react";

export default function Acessibilidade() {
  const [altoContraste, setAltoContraste] = useState(false);

  useEffect(() => {
    const preferencia = localStorage.getItem("alto-contraste");

    if (preferencia === "ativado") {
      setAltoContraste(true);
      document.documentElement.setAttribute(
        "data-contraste",
        "alto"
      );
    }
  }, []);

  function alternarContraste() {
    const novoEstado = !altoContraste;

    setAltoContraste(novoEstado);

    if (novoEstado) {
      document.documentElement.setAttribute(
        "data-contraste",
        "alto"
      );

      localStorage.setItem("alto-contraste", "ativado");
    } else {
      document.documentElement.removeAttribute("data-contraste");

      localStorage.setItem("alto-contraste", "desativado");
    }
  }

  return (
    <button
      type="button"
      onClick={alternarContraste}
      aria-pressed={altoContraste}
      aria-label={
        altoContraste
          ? "Desativar alto contraste e voltar ao modo normal"
          : "Ativar modo de alto contraste"
      }
      title={
        altoContraste
          ? "Voltar ao modo normal"
          : "Ativar alto contraste"
      }
      className="fixed bottom-5 left-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border shadow-lg transition hover:scale-110"
      style={{
        backgroundColor: "#fff4e2",
        color: "#65341c",
        borderColor: "#dfc9a9",
      }}
    >
      {altoContraste ? (
        // ÍCONE DE SOL
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.42 1.42" />
          <path d="m17.65 17.65 1.42 1.42" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.35 17.65-1.42 1.42" />
          <path d="m19.07 4.93-1.42 1.42" />
        </svg>
      ) : (
        // ÍCONE DE LUA
        <svg
          aria-hidden="true"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z" />
        </svg>
      )}
    </button>
  );
}
