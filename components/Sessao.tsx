"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { banco } from "@/lib/supabase";
import type { Usuario } from "@/lib/tipos";

const Perfil = createContext<Usuario | null>(null);
export const usePerfil = () => useContext(Perfil);
const menu = [
  ["/", "Início"],
  ["/equipamentos", "Equipamentos"],
  ["/categorias", "Categorias"],
  ["/setores", "Setores"],
  ["/sobre", "Sobre"],
];

export default function Sessao({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const caminho = usePathname();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [erro, setErro] = useState("");
  useEffect(() => {
    if (!banco) {
      router.replace("/login");
      return;
    }
    // Reage ao login, à renovação da sessão e ao logout em outra aba.
    const { data } = banco.auth.onAuthStateChange((_, sessao) => {
      const pessoa = sessao?.user;
      setUsuario(
        pessoa
          ? {
              id: pessoa.id,
              administrador: pessoa.app_metadata.papel === "admin",
            }
          : null,
      );
      if (!pessoa) router.replace("/login");
    });
    return () => data.subscription.unsubscribe();
  }, [router]);

  async function sair() {
    const resposta = await banco?.auth.signOut({ scope: "local" });
    if (resposta?.error) setErro("Falha ao sair. Tente novamente.");
  }
  if (!usuario)
    return (
      <main className="p-8" role="status">
        Verificando sessão…
      </main>
    );
  return (
    <Perfil.Provider value={usuario}>
      <header className="bg-blue-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            AssetTI
          </Link>
          <nav
            aria-label="Menu principal"
            className="flex flex-wrap items-center gap-1"
          >
            {menu.map(([url, nome]) => (
              <Link
                key={url}
                href={url}
                aria-current={url === caminho ? "page" : undefined}
                className={
                  "rounded-md px-3 py-2.5 text-sm font-semibold hover:bg-blue-800 " +
                  (url === caminho ? "bg-blue-800" : "")
                }
              >
                {nome}
              </Link>
            ))}
            <button
              className="rounded-md border border-blue-400 px-3 py-2 text-sm"
              onClick={sair}
            >
              Sair
            </button>
          </nav>
        </div>
      </header>
      <main
        key={usuario.id}
        className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8 sm:py-12"
      >
        {erro && <p role="alert">{erro}</p>}
        {children}
      </main>
    </Perfil.Provider>
  );
}
