
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import LeitorDigital from "./LeitorDigital";

type LeitorPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function LeitorPage({
  params,
}: LeitorPageProps) {
  const { id } = await params;
  const bibliotecaId = Number(id);

  if (!Number.isInteger(bibliotecaId) || bibliotecaId <= 0) {
    notFound();
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    redirect("/login");
  }

  const { data: livro, error } = await supabase
    .from("biblioteca_digital")
    .select(`
      id,
      itens_pedido (
        produtos_livro (
          livros (
            titulo,
            autor
          )
        )
      )
    `)
    .eq("id", bibliotecaId)
    .eq("cliente_id", user.id)
    .single();

  if (error || !livro) {
    notFound();
  }

  const pedidoItem = Array.isArray(livro.itens_pedido)
    ? livro.itens_pedido[0]
    : livro.itens_pedido;

  const produto = Array.isArray(pedidoItem?.produtos_livro)
    ? pedidoItem.produtos_livro[0]
    : pedidoItem?.produtos_livro;

  const dadosLivro = Array.isArray(produto?.livros)
    ? produto.livros[0]
    : produto?.livros;

  if (!dadosLivro) {
    notFound();
  }

  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <LeitorDigital
          bibliotecaId={livro.id}
          titulo={dadosLivro.titulo}
          autor={dadosLivro.autor}
        />
      </div>
    </main>
  );
}
