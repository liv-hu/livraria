import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("Erro ao sair da conta:", error);

    return NextResponse.redirect(
      new URL("/minha-conta?erro=logout", request.url),
      { status: 303 }
    );
  }

  return NextResponse.redirect(new URL("/", request.url), {
    status: 303,
  });
}