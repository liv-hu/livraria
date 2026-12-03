
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function MeusDadosPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario || !user) {
    redirect("/login");
  }

  const { data: cliente, error } = await supabase
    .from("clientes")
    .select("nome, telefone")
    .eq("id", user.id)
    .single();

  if (error) {
    console.error("Erro ao buscar dados do cliente:", error);
  }

  return (
    <div>
      <section className="mb-8">
        <p className="text-sm uppercase tracking-[0.2em] opacity-70">
          Informações pessoais
        </p>

        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          Meus dados
        </h1>

        <p className="mt-3 opacity-80">
          Confira as informações cadastradas na sua conta.
        </p>
      </section>

      {error ? (
        <div
          className="rounded-2xl border p-6"
          style={{
            backgroundColor: "var(--superficie)",
            borderColor: "var(--borda)",
          }}
          role="alert"
        >
          Não foi possível carregar seus dados. Tente novamente mais tarde.
        </div>
      ) : (
        <section
          className="rounded-2xl border p-6 shadow-sm sm:p-8"
          style={{
            backgroundColor: "var(--superficie)",
            borderColor: "var(--borda)",
          }}
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="text-3xl" aria-hidden="true">♙</span>
            <h2 className="text-2xl font-bold">Dados de cadastro</h2>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm opacity-70">Nome completo</p>
              <p className="mt-1 text-lg font-semibold">
                {cliente?.nome || "Não informado"}
              </p>
            </div>

            <div>
              <p className="text-sm opacity-70">E-mail</p>
              <p className="mt-1 break-all text-lg font-semibold">
                {user.email || "Não informado"}
              </p>
            </div>

            <div>
              <p className="text-sm opacity-70">Telefone</p>
              <p className="mt-1 text-lg font-semibold">
                {cliente?.telefone || "Não informado"}
              </p>
            </div>
          </div>

          <p className="mt-8 border-t pt-5 text-sm opacity-70"
            style={{ borderColor: "var(--borda)" }}
          >
            Estas são as informações utilizadas no seu cadastro na livraria.
          </p>
        </section>
      )}
    </div>
  );
}
