export type ItemCarrinho = {
  produtoId: number;
  livroId: number;
  titulo: string;
  autor: string;
  formato: string;
  preco: number;
  quantidade: number;
  estoque: number | null;
};

const CHAVE_CARRINHO = "livraria-carrinho";

export function obterCarrinho(): ItemCarrinho[] {
  if (typeof window === "undefined") {
    return [];
  }

  

  const dados = localStorage.getItem(CHAVE_CARRINHO);

  if (!dados) {
    return [];
  }

  try {
    return JSON.parse(dados) as ItemCarrinho[];
  } catch {
    return [];
  }
}



export function salvarCarrinho(itens: ItemCarrinho[]) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    CHAVE_CARRINHO,
    JSON.stringify(itens)
  );
}

export function adicionarAoCarrinho(novoItem: ItemCarrinho) {
  const itens = obterCarrinho();

  const itemExistente = itens.find(
    (item) => item.produtoId === novoItem.produtoId
  );

  if (itemExistente) {
    itemExistente.quantidade += novoItem.quantidade;
  } else {
    itens.push(novoItem);
  }

  salvarCarrinho(itens);
}

export function removerDoCarrinho(produtoId: number) {
  const itens = obterCarrinho();

  const novosItens = itens.filter(
    (item) => item.produtoId !== produtoId
  );

  salvarCarrinho(novosItens);
}

export function limparCarrinho() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(CHAVE_CARRINHO);
}