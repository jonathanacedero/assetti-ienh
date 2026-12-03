"use client";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { banco } from "@/lib/supabase";

export default function Login() {
  const router = useRouter();
  const [cadastro, setCadastro] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => {
    const eventos = banco?.auth.onAuthStateChange((_, sessao) => {
      if (sessao) router.replace("/");
    });
    return () => eventos?.data.subscription.unsubscribe();
  }, [router]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!banco || ocupado) return;
    const dados = new FormData(evento.currentTarget);
    const credenciais = {
      email: String(dados.get("usuario")).trim().toLowerCase() + "@assetti.example",
      password: String(dados.get("senha")),
    };
    setOcupado(true);
    setMensagem("");
    try {
      // O Supabase Auth recebe a senha e gerencia a sessão.
      const resposta = cadastro
        ? await banco.auth.signUp(credenciais)
        : await banco.auth.signInWithPassword(credenciais);
      if (resposta.error) {
        setMensagem(
          cadastro
            ? "Cadastro não realizado. Confira os dados e tente novamente."
            : "Confira o usuário e a senha.",
        );
      } else if (!resposta.data.session) {
        setMensagem(
          "O cadastro precisa ser habilitado pelo responsável pelo sistema.",
        );
        setCadastro(false);
      } else router.replace("/");
    } catch {
      setMensagem("Falha de conexão. Tente novamente.");
    } finally {
      setOcupado(false);
    }
  }
  return (
    <>
      <header className="bg-blue-900 px-6 py-5 text-xl font-bold text-white">
        AssetTI
      </header>
      <main className="mx-auto max-w-md px-4 py-12 sm:py-20">
        <div className="painel">
          <h1>{cadastro ? "Criar conta" : "Entrar"}</h1>
          <p className="my-4 text-slate-600">
            {cadastro
              ? "Crie uma conta para gerenciar o inventário."
              : "Acesse o inventário de equipamentos de informática."}
          </p>
          <form onSubmit={enviar} className="space-y-4">
            <label>
              Usuário
              <input type="text" name="usuario" autoComplete="username" pattern="[a-zA-Z0-9_]{3,32}" title="Use de 3 a 32 letras sem acento, números ou sublinhados" required />
            </label>
            <label>
              Senha
              <input
                type="password"
                name="senha"
                minLength={cadastro ? 8 : 1}
                autoComplete={cadastro ? "new-password" : "current-password"}
                required
              />
            </label>
            {cadastro && (
              <p className="text-sm">Use pelo menos oito caracteres.</p>
            )}
            <button disabled={ocupado || !banco} className="primario w-full">
              {ocupado ? "Aguarde…" : cadastro ? "Cadastrar" : "Entrar"}
            </button>
          </form>
          <p role="status" className="mt-4 text-sm">
            {!banco
              ? "Conexão com o Supabase pendente de configuração."
              : mensagem}
          </p>
          <button
            disabled={ocupado}
            className="secundario mt-2"
            onClick={() => {
              setCadastro(!cadastro);
              setMensagem("");
            }}
          >
            {cadastro ? "Voltar ao login" : "Criar uma conta"}
          </button>
        </div>
      </main>
    </>
  );
}
