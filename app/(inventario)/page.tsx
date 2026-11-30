import Link from "next/link";
import { titulos, descricoes, type Tabela } from "@/lib/tipos";
export default function Inicio() {
  return (
    <>
      <h1>Inventário de informática</h1>
      <p className="text-lg text-slate-600">
        Acompanhe os equipamentos da empresa, suas categorias e seus setores.
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(titulos) as Tabela[]).map((t) => (
          <Link
            key={t}
            href={"/" + t}
            className="painel block border-t-4 border-t-blue-700 hover:border-blue-500"
          >
            <h2 className="text-blue-900">{titulos[t]}</h2>
            <p className="mt-3 text-slate-600">{descricoes[t]}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
