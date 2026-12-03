
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { confirmarPagamento } from "@/app/actions";

type OpcoesPagamentoProps = {
  pedidoId: number;
};

export default function OpcoesPagamento({
  pedidoId,
}: OpcoesPagamentoProps) {
  const router = useRouter();

  const [formaPagamento, setFormaPagamento] = useState("");
  const [processando, setProcessando] = useState(false);

  async function finalizarPagamento() {
  if (!formaPagamento) {
    alert("Selecione uma forma de pagamento.");
    return;
  }

  setProcessando(true);

  try {
    const aprovado = await confirmarPagamento(pedidoId, true);

    if (!aprovado) {
      alert(
        "Não foi possível concluir a compra. Você já possui este livro digital ou algum produto não está mais disponível."
      );

      router.push("/minha-conta");
      router.refresh();
      return;
    }

    alert("Pagamento aprovado! Sua compra foi concluída.");
    router.push("/minha-conta");
    router.refresh();

  } catch (error) {
    console.error("Erro no pagamento:", error);

    alert(
      error instanceof Error
        ? error.message
        : "Não foi possível confirmar o pagamento."
    );

    setProcessando(false);
  }
}

  const opcoes = [
    { valor: "pix", titulo: "Pix", descricao: "Pagamento simulado via Pix." },
    {
      valor: "credito",
      titulo: "Cartão de crédito",
      descricao: "Pagamento simulado no cartão de crédito.",
    },
    {
      valor: "debito",
      titulo: "Cartão de débito",
      descricao: "Pagamento simulado no cartão de débito.",
    },
    {
      valor: "boleto",
      titulo: "Boleto",
      descricao: "Pagamento simulado via boleto bancário.",
    },
  ];

  return (
    <section
      className="mt-6 rounded-2xl p-6"
      style={{ backgroundColor: "#fff4e2" }}
    >
      <h2 className="text-2xl font-bold">
        Escolha a forma de pagamento
      </h2>

      <p className="mt-2">
        Selecione como deseja realizar o pagamento.
      </p>

      <div className="mt-5 space-y-3">
        {opcoes.map((opcao) => (
          <label
            key={opcao.valor}
            className="flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition"
            style={{
              borderColor:
                formaPagamento === opcao.valor
                  ? "#65341c"
                  : "#d8c5a9",
              backgroundColor:
                formaPagamento === opcao.valor
                  ? "#f5e8d1"
                  : "transparent",
            }}
          >
            <input
              type="radio"
              name="formaPagamento"
              value={opcao.valor}
              checked={formaPagamento === opcao.valor}
              onChange={() => setFormaPagamento(opcao.valor)}
            />

            <div>
              <p className="font-bold">{opcao.titulo}</p>
              <p className="text-sm">{opcao.descricao}</p>
            </div>
          </label>
        ))}
      </div>

      <p className="mt-4 text-sm">
        Este projeto utiliza pagamentos simulados.
        Nenhum dado bancário real será solicitado.
      </p>

      <button
        type="button"
        onClick={finalizarPagamento}
        disabled={processando}
        className="mt-6 w-full rounded-xl px-6 py-4 text-lg font-bold transition hover:opacity-90 disabled:opacity-50"
        style={{
          backgroundColor: "#87ab76",
          color: "#fff4e2",
        }}
      >
        {processando ? "Processando..." : "Confirmar pagamento"}
      </button>
    </section>
  );
}
