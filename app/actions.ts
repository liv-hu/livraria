
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type ItemParaSincronizar = {
  produtoId: number;
  quantidade: number;
};

export async function sincronizarCarrinho(
  itens: ItemParaSincronizar[]
) {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    throw new Error("Você precisa entrar na sua conta.");
  }

  if (!itens.length) {
    throw new Error("O carrinho está vazio.");
  }

  // Cria o carrinho do cliente, caso ainda não exista.
  // Se já existir, mantém o mesmo carrinho.
  const { data: carrinho, error: erroCarrinho } = await supabase
    .from("carrinhos")
    .upsert(
      { cliente_id: user.id },
      { onConflict: "cliente_id" }
    )
    .select("id")
    .single();

  if (erroCarrinho || !carrinho) {
    console.error("Erro ao localizar carrinho:", erroCarrinho);
    throw new Error("Não foi possível preparar seu carrinho.");
  }

  // Remove os itens antigos para salvar a versão atual.
  const { error: erroRemocao } = await supabase
    .from("itens_carrinho")
    .delete()
    .eq("carrinho_id", carrinho.id);

  if (erroRemocao) {
    console.error("Erro ao atualizar itens:", erroRemocao);
    throw new Error("Não foi possível atualizar os itens do carrinho.");
  }

  // Salva os produtos e suas quantidades no banco.
  const itensBanco = itens.map((item) => ({
    carrinho_id: carrinho.id,
    produto_id: item.produtoId,
    quantidade: item.quantidade,
  }));

  const { error: erroItens } = await supabase
    .from("itens_carrinho")
    .insert(itensBanco);

  if (erroItens) {
    console.error("Erro ao salvar itens:", erroItens);
    throw new Error("Não foi possível salvar os produtos no carrinho.");
  }

  return true;
}

export async function criarPedido(enderecoId?: number) {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    throw new Error("Você precisa entrar na sua conta.");
  }

  const { data, error } = await supabase.rpc("criar_pedido", {
    p_endereco_id: enderecoId ?? null,
  });

  if (error) {
    console.error("Erro ao criar pedido:", error);
    throw new Error(error.message);
  }

  revalidatePath("/carrinho");
  revalidatePath("/minha-conta");

  return data as number;
}



export async function confirmarPagamento(
  pedidoId: number,
  aprovado: boolean
) {
  const supabase = await createClient();

  // Verifica quem está conectado
  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    throw new Error("Você precisa entrar na sua conta.");
  }

  // Confere se o pedido pertence ao cliente
  const { data: pedido, error: erroPedido } = await supabase
    .from("pedidos")
    .select("id, status, status_pagamento")
    .eq("id", pedidoId)
    .eq("cliente_id", user.id)
    .single();

  if (erroPedido || !pedido) {
    throw new Error("Pedido não encontrado.");
  }

  if (
    pedido.status !== "pendente" ||
    pedido.status_pagamento !== "pendente"
  ) {
    throw new Error("Este pedido já foi processado.");
  }

  // Utiliza o cliente administrativo somente no servidor
  const admin = createAdminClient();

  const { data, error } = await admin.rpc(
    "confirmar_pagamento_simulado",
    {
      p_pedido_id: pedidoId,
      p_aprovado: aprovado,
    }
  );

  if (error) {
    console.error("Erro ao confirmar pagamento:", error);
    throw new Error(error.message);
  }

  revalidatePath("/minha-conta");
  revalidatePath("/biblioteca");

  return data as boolean;
}
