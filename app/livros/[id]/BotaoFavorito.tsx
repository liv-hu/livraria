
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type BotaoFavoritoProps = {
  livroId: number;
};

export default function BotaoFavorito({
  livroId,
}: BotaoFavoritoProps) {
  const router = useRouter();
  const supabase = createClient();

  const [favoritado, setFavoritado] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [processando, setProcessando] = useState(false);

  useEffect(() => {
    async function verificarFavorito() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setCarregando(false);
        return;
      }

      const { data, error } = await supabase
        .from("favoritos")
        .select("id")
        .eq("cliente_id", user.id)
        .eq("livro_id", livroId)
        .maybeSingle();

      if (!error && data) {
        setFavoritado(true);
      }

      setCarregando(false);
    }

    verificarFavorito();
  }, [livroId]);

  async function alternarFavorito() {
    setProcessando(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push(`/login?next=/livros/${livroId}`);
      return;
    }

    if (favoritado) {
      const { error } = await supabase
        .from("favoritos")
        .delete()
        .eq("cliente_id", user.id)
        .eq("livro_id", livroId);

      if (error) {
        alert("Não foi possível remover dos favoritos.");
      } else {
        setFavoritado(false);
      }
    } else {
      const { error } = await supabase
        .from("favoritos")
        .insert({
          cliente_id: user.id,
          livro_id: livroId,
        });

      if (error) {
        alert("Não foi possível adicionar aos favoritos.");
      } else {
        setFavoritado(true);
      }
    }

    setProcessando(false);
  }

  return (
    <button
      onClick={alternarFavorito}
      disabled={carregando || processando}
      aria-pressed={favoritado}
      className="rounded-xl border px-5 py-3 font-bold disabled:opacity-50"
      style={{
        backgroundColor: favoritado ? "#65341c" : "#fff4e2",
        color: favoritado ? "#fff4e2" : "#65341c",
      }}
    >
      {carregando
        ? "Carregando..."
        : favoritado
          ? "♥ Remover dos favoritos"
          : "♡ Adicionar aos favoritos"}
    </button>
  );
}
