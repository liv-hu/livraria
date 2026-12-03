
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  criarPedido,
  sincronizarCarrinho,
} from "@/app/actions";
import {
  obterCarrinho,
  type ItemCarrinho,
} from "@/lib/carrinho/storage";

export default function FinalizarCompraPage() {
  const router = useRouter();

  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [carregado, setCarregado] = useState(false);
  const [enderecos, setEnderecos] = useState<any[]>([]);
  const [enderecoSelecionado, setEnderecoSelecionado] =
    useState<number | null>(null);

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [processando, setProcessando] = useState(false);

  const [novoEndereco, setNovoEndereco] = useState({
    cep: "",
    rua: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    estado: "",
  });

  useEffect(() => {
    async function carregarCompra() {
      const supabase = createClient();

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error || !user) {
        router.replace("/login?next=/finalizar-compra");
        return;
      }

      const {
        data: enderecosEncontrados,
        error: erroEnderecos,
      } = await supabase
        .from("enderecos")
        .select("*")
        .eq("cliente_id", user.id)
        .order("principal", { ascending: false });

      if (erroEnderecos) {
        console.error("Erro ao buscar endereços:", erroEnderecos);
      } else {
        setEnderecos(enderecosEncontrados ?? []);

        if (
          enderecosEncontrados &&
          enderecosEncontrados.length > 0
        ) {
          const principal = enderecosEncontrados.find(
            (endereco) => endereco.principal
          );

          setEnderecoSelecionado(
            principal?.id ?? enderecosEncontrados[0].id
          );
        }
      }

      const carrinhoSalvo = obterCarrinho();

      setItens(carrinhoSalvo);
      setCarregado(true);
    }

    carregarCompra();
  }, [router]);

  async function salvarNovoEndereco() {
    if (
      !novoEndereco.cep ||
      !novoEndereco.rua ||
      !novoEndereco.numero ||
      !novoEndereco.bairro ||
      !novoEndereco.cidade ||
      !novoEndereco.estado
    ) {
      alert("Preencha todos os campos obrigatórios.");
      return;
    }

    const supabase = createClient();

    const {
      data: { user },
      error: erroUsuario,
    } = await supabase.auth.getUser();

    if (erroUsuario || !user) {
      alert("Você precisa entrar na sua conta.");
      router.replace("/login?next=/finalizar-compra");
      return;
    }

    const { data, error } = await supabase
      .from("enderecos")
      .insert({
        cliente_id: user.id,
        cep: novoEndereco.cep,
        rua: novoEndereco.rua,
        numero: novoEndereco.numero,
        complemento: novoEndereco.complemento || null,
        bairro: novoEndereco.bairro,
        cidade: novoEndereco.cidade,
        estado: novoEndereco.estado,
        principal: enderecos.length === 0,
      })
      .select()
      .single();

    if (error) {
      console.error("Erro ao salvar endereço:", error);
      alert("Não foi possível salvar o endereço.");
      return;
    }

    setEnderecos((enderecosAtuais) => [
      ...enderecosAtuais,
      data,
    ]);

    setEnderecoSelecionado(data.id);
    setMostrarFormulario(false);

    setNovoEndereco({
      cep: "",
      rua: "",
      numero: "",
      complemento: "",
      bairro: "",
      cidade: "",
      estado: "",
    });

    alert("Endereço cadastrado com sucesso!");
  }

  async function continuarCompra() {
    if (processando) return;

    if (possuiProdutoFisico && !enderecoSelecionado) {
      alert("Selecione um endereço de entrega.");
      return;
    }

    setProcessando(true);

    try {
      await sincronizarCarrinho(
        itens.map((item) => ({
          produtoId: item.produtoId,
          quantidade: item.quantidade,
        }))
      );

      const pedidoId = await criarPedido(
        possuiProdutoFisico ? enderecoSelecionado! : undefined
      );

      router.push(`/pagamento/${pedidoId}`);
    } catch (error) {
      console.error("Erro ao finalizar compra:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Não foi possível iniciar a compra."
      );

      setProcessando(false);
    }
  }

  function formatarMoeda(valor: number) {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  const total = itens.reduce(
    (soma, item) => soma + item.preco * item.quantidade,
    0
  );

  const possuiProdutoFisico = itens.some(
    (item) => item.formato === "fisico"
  );

  if (!carregado) {
    return (
      <main
        className="flex min-h-screen items-center justify-center px-4"
        style={{
          backgroundColor: "#fff1da",
          color: "#65341c",
          fontFamily: "Georgia, serif",
        }}
      >
        <p className="text-center font-semibold">
          Verificando sua conta e carregando a compra...
        </p>
      </main>
    );
  }

  if (itens.length === 0) {
    return (
      <main
        className="min-h-screen px-4 py-16 sm:px-6"
        style={{
          backgroundColor: "#fff1da",
          color: "#65341c",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          className="mx-auto max-w-2xl rounded-2xl border p-8 text-center shadow-sm sm:p-10"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
          }}
        >
          <span className="text-6xl" aria-hidden="true">
            🛍️
          </span>

          <h1 className="mt-5 text-3xl font-bold">
            Finalizar compra
          </h1>

          <p className="mt-4 opacity-80">
            Seu carrinho está vazio.
          </p>

          <button
            type="button"
            onClick={() => router.push("/catalogo")}
            className="mt-6 rounded-xl px-6 py-3 font-bold transition hover:opacity-90"
            style={{
              backgroundColor: "#87ab76",
              color: "#fff4e2",
            }}
          >
            Explorar catálogo
          </button>
        </div>
      </main>
    );
  }

  return (
    <main
      className="min-h-screen px-4 py-10 sm:px-6"
      style={{
        backgroundColor: "#fff1da",
        color: "#65341c",
        fontFamily: "Georgia, serif",
      }}
    >
      <div className="mx-auto max-w-4xl">

        <section className="mb-8">
          <p className="text-sm uppercase tracking-[0.2em] opacity-70">
            Quase lá!
          </p>

          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
            Finalizar compra
          </h1>

          <p className="mt-3 opacity-80">
            Confira seu pedido e confirme as informações para continuar.
          </p>
        </section>

        {/* Resumo do pedido */}
        <section
          className="rounded-2xl border p-5 shadow-sm sm:p-7"
          style={{
            backgroundColor: "#fff4e2",
            borderColor: "#dfc9a9",
          }}
        >
          <h2 className="text-2xl font-bold">
            Resumo do pedido
          </h2>

          <div className="mt-5 space-y-5">
            {itens.map((item) => (
              <div
                key={item.produtoId}
                className="flex flex-col justify-between gap-3 border-b pb-5 sm:flex-row sm:items-center"
                style={{ borderColor: "#dfc9a9" }}
              >
                <div className="min-w-0">
                  <h3 className="text-lg font-bold">
                    {item.titulo}
                  </h3>

                  <p className="mt-1 opacity-80">
                    {item.autor}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span className="capitalize">
                      Formato: {item.formato}
                    </span>

                    <span>
                      Quantidade: {item.quantidade}
                    </span>
                  </div>
                </div>

                <p className="text-lg font-bold sm:shrink-0 sm:text-right">
                  {formatarMoeda(item.preco * item.quantidade)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-lg font-bold">
              Total da compra
            </p>

            <p className="text-2xl font-bold sm:text-3xl">
              {formatarMoeda(total)}
            </p>
          </div>
        </section>

        {/* Endereço de entrega */}
        {possuiProdutoFisico && (
          <section
            className="mt-6 rounded-2xl border p-5 shadow-sm sm:p-7"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          >
            <h2 className="text-2xl font-bold">
              Endereço de entrega
            </h2>

            <p className="mt-2 opacity-80">
              Selecione onde deseja receber seus livros.
            </p>

            {enderecos.length > 0 ? (
              <div className="mt-5 space-y-3">
                {enderecos.map((endereco) => (
                  <label
                    key={endereco.id}
                    className="flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition"
                    style={{
                      backgroundColor:
                        enderecoSelecionado === endereco.id
                          ? "#f8ead5"
                          : "#fff4e2",
                      borderColor:
                        enderecoSelecionado === endereco.id
                          ? "#87ab76"
                          : "#dfc9a9",
                    }}
                  >
                    <input
                      type="radio"
                      name="endereco"
                      value={endereco.id}
                      checked={
                        enderecoSelecionado === endereco.id
                      }
                      onChange={() =>
                        setEnderecoSelecionado(endereco.id)
                      }
                      className="mt-1 accent-[#65341c]"
                    />

                    <div className="min-w-0">
                      <p className="font-bold">
                        {endereco.rua}, {endereco.numero}
                      </p>

                      <p className="mt-1">
                        {endereco.bairro} — {endereco.cidade}/
                        {endereco.estado}
                      </p>

                      <p className="text-sm opacity-80">
                        CEP: {endereco.cep}
                      </p>

                      {endereco.complemento && (
                        <p className="text-sm opacity-80">
                          Complemento: {endereco.complemento}
                        </p>
                      )}

                      {endereco.principal && (
                        <p className="mt-2 text-sm font-bold">
                          Endereço principal
                        </p>
                      )}
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p className="mt-5">
                Você ainda não possui endereços cadastrados.
              </p>
            )}

            {!mostrarFormulario && (
              <button
                type="button"
                onClick={() => setMostrarFormulario(true)}
                className="mt-5 rounded-xl px-5 py-3 font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: "#87ab76",
                  color: "#fff4e2",
                }}
              >
                + Adicionar novo endereço
              </button>
            )}
          </section>
        )}

        {/* Formulário de novo endereço */}
        {possuiProdutoFisico && mostrarFormulario && (
          <section
            className="mt-6 rounded-2xl border p-5 shadow-sm sm:p-7"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          >
            <h2 className="text-2xl font-bold">
              Novo endereço
            </h2>

            <p className="mt-2 opacity-80">
              Preencha os dados do endereço de entrega.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="cep" className="mb-1 block font-semibold">
                  CEP
                </label>

                <input
                  id="cep"
                  type="text"
                  value={novoEndereco.cep}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      cep: e.target.value,
                    })
                  }
                  placeholder="00000-000"
                  required
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>

              <div>
                <label htmlFor="rua" className="mb-1 block font-semibold">
                  Rua
                </label>

                <input
                  id="rua"
                  type="text"
                  value={novoEndereco.rua}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      rua: e.target.value,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>

              <div>
                <label htmlFor="numero" className="mb-1 block font-semibold">
                  Número
                </label>

                <input
                  id="numero"
                  type="text"
                  value={novoEndereco.numero}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      numero: e.target.value,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>

              <div>
                <label
                  htmlFor="complemento"
                  className="mb-1 block font-semibold"
                >
                  Complemento (opcional)
                </label>

                <input
                  id="complemento"
                  type="text"
                  value={novoEndereco.complemento}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      complemento: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>

              <div>
                <label htmlFor="bairro" className="mb-1 block font-semibold">
                  Bairro
                </label>

                <input
                  id="bairro"
                  type="text"
                  value={novoEndereco.bairro}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      bairro: e.target.value,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>

              <div>
                <label htmlFor="cidade" className="mb-1 block font-semibold">
                  Cidade
                </label>

                <input
                  id="cidade"
                  type="text"
                  value={novoEndereco.cidade}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      cidade: e.target.value,
                    })
                  }
                  required
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>

              <div>
                <label htmlFor="estado" className="mb-1 block font-semibold">
                  Estado (UF)
                </label>

                <input
                  id="estado"
                  type="text"
                  maxLength={2}
                  value={novoEndereco.estado}
                  onChange={(e) =>
                    setNovoEndereco({
                      ...novoEndereco,
                      estado: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="RS"
                  required
                  className="w-full rounded-lg border border-[#dfc9a9] bg-white px-3 py-3 text-[#65341c] outline-none focus:ring-2 focus:ring-[#87ab76]"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={salvarNovoEndereco}
                className="rounded-xl px-5 py-3 font-semibold transition hover:opacity-90"
                style={{
                  backgroundColor: "#87ab76",
                  color: "#fff4e2",
                }}
              >
                Salvar endereço
              </button>

              <button
                type="button"
                onClick={() => setMostrarFormulario(false)}
                className="rounded-xl border px-5 py-3 font-semibold transition hover:opacity-75"
                style={{ borderColor: "#dfc9a9" }}
              >
                Cancelar
              </button>
            </div>
          </section>
        )}

        {/* Pedido digital */}
        {!possuiProdutoFisico && (
          <section
            className="mt-6 rounded-2xl border p-5 shadow-sm sm:p-7"
            style={{
              backgroundColor: "#fff4e2",
              borderColor: "#dfc9a9",
            }}
          >
            <h2 className="text-2xl font-bold">
              Seu pedido é digital!
            </h2>

            <p className="mt-3 leading-relaxed opacity-80">
              Não será necessário informar um endereço.
              Após a confirmação do pagamento, seus livros
              ficarão disponíveis na sua biblioteca digital.
            </p>
          </section>
        )}

        {/* Continuar para pagamento */}
        <section
          className="mt-6 rounded-2xl border p-5 shadow-sm sm:p-7"
          style={{
            backgroundColor: "#e8dcc5",
            borderColor: "#dfc9a9",
          }}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold opacity-75">
                Total do pedido
              </p>

              <p className="mt-1 text-3xl font-bold">
                {formatarMoeda(total)}
              </p>
            </div>

            <button
              type="button"
              onClick={continuarCompra}
              disabled={processando}
              className="w-full rounded-xl px-6 py-4 text-lg font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              style={{
                backgroundColor: "#87ab76",
                color: "#fff4e2",
              }}
            >
              {processando
                ? "Preparando pedido..."
                : "Continuar para pagamento"}
            </button>
          </div>
        </section>

      </div>
    </main>
  );
}
