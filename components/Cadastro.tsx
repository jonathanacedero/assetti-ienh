"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { banco } from "@/lib/supabase";
import { usePerfil } from "./Sessao";
import {
  descricoes,
  titulos,
  type Categoria,
  type Setor,
  type Equipamento,
  type Tabela,
} from "@/lib/tipos";

type Registro = Categoria | Equipamento;
const vazio = {
  nome: "",
  descricao: "",
  marca: "",
  modelo: "",
  categoria_id: "",
  setor_id: "",
};

export default function Cadastro({ tabela }: { tabela: Tabela }) {
  const autenticado = Boolean(usePerfil());
  const equipamentos = tabela === "equipamentos";
  const [linhas, setLinhas] = useState<Registro[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [campos, setCampos] = useState(vazio);
  const [editando, setEditando] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [falha, setFalha] = useState(false);

  const carregar = useCallback(async () => {
    if (!banco) return;
    setCarregando(true);
    setFalha(false);
    try {
      // Busca os registros atuais e as opções dos dois seletores.
      const lista = await banco
        .from(tabela)
        .select("*")
        .order("nome")
        .order("id");
      if (lista.error) throw lista.error;
      if (tabela === "equipamentos") {
        const [cat, set] = await Promise.all([
          banco.from("categorias").select("*").order("nome"),
          banco.from("setores").select("*").order("nome"),
        ]);
        if (cat.error || set.error) throw new Error();
        setCategorias(cat.data);
        setSetores(set.data);
      }
      setLinhas(lista.data);
    } catch {
      setFalha(true);
    } finally {
      setCarregando(false);
    }
  }, [tabela]);
  useEffect(() => {
    void carregar();
  }, [carregar]);

  function limpar() {
    setEditando(null);
    setCampos(vazio);
  }
  function editar(item: Registro) {
    setEditando(item.id);
    setMensagem("");
    setCampos(
      "categoria_id" in item
        ? {
            ...vazio,
            nome: item.nome,
            marca: item.marca ?? "",
            modelo: item.modelo ?? "",
            categoria_id: String(item.categoria_id),
            setor_id: String(item.setor_id),
          }
        : { ...vazio, nome: item.nome, descricao: item.descricao ?? "" },
    );
    document.getElementById("nome")?.focus();
  }
  async function salvar(evento: FormEvent) {
    evento.preventDefault();
    if (!banco || !autenticado || ocupado) return;
    const nome = campos.nome.trim();
    if (!nome) {
      setMensagem("Informe um nome.");
      return;
    }
    const dados: {
      nome: string;
      descricao?: string | null;
      marca?: string | null;
      modelo?: string | null;
      categoria_id?: number;
      setor_id?: number;
    } = equipamentos
      ? {
          nome,
          marca: campos.marca.trim() || null,
          modelo: campos.modelo.trim() || null,
          categoria_id: Number(campos.categoria_id),
          setor_id: Number(campos.setor_id),
        }
      : { nome, descricao: campos.descricao.trim() || null };
    setOcupado(true);
    try {
      // O mesmo formulário cadastra um registro ou atualiza o ID selecionado.
      const consulta =
        editando === null
          ? banco.from(tabela).insert(dados)
          : banco.from(tabela).update(dados).eq("id", editando);
      const { error } = await consulta.select("id").single();
      if (error) {
        setMensagem(
          error.code === "23505"
            ? "Já existe um registro com esse nome."
            : "Não foi possível salvar. Confira os dados e sua permissão.",
        );
        return;
      }
      limpar();
      setMensagem(
        editando === null ? "Registro cadastrado." : "Registro atualizado.",
      );
      await carregar();
    } finally {
      setOcupado(false);
    }
  }
  async function excluir(item: Registro) {
    if (
      !banco ||
      !autenticado ||
      ocupado ||
      !window.confirm("Excluir “" + item.nome + "”?")
    )
      return;
    setOcupado(true);
    try {
      // O banco impede a exclusão de categorias e setores em uso.
      const { error } = await banco
        .from(tabela)
        .delete()
        .eq("id", item.id)
        .select("id")
        .single();
      if (error) {
        setMensagem(
          ["23001", "23503"].includes(error.code)
            ? "Há equipamentos associados. Altere a associação antes de excluir."
            : "Não foi possível excluir o registro.",
        );
        return;
      }
      if (editando === item.id) limpar();
      setMensagem("Registro excluído.");
      await carregar();
    } finally {
      setOcupado(false);
    }
  }
  function campo(chave: keyof typeof vazio, rotulo: string) {
    return (
      <label>
        {rotulo}
        <input
          id={chave}
          value={campos[chave]}
          required={chave === "nome"}
          onChange={(e) => setCampos({ ...campos, [chave]: e.target.value })}
        />
      </label>
    );
  }
  function seletor(
    chave: "categoria_id" | "setor_id",
    rotulo: string,
    opcoes: Categoria[],
  ) {
    return (
      <label>
        {rotulo}
        <select
          required
          value={campos[chave]}
          onChange={(e) => setCampos({ ...campos, [chave]: e.target.value })}
        >
          <option value="">Selecione</option>
          {opcoes.map((op) => (
            <option key={op.id} value={op.id}>
              {op.nome}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <header>
        <h1>{titulos[tabela]}</h1>
        <p className="mt-2 text-slate-600">{descricoes[tabela]}</p>
      </header>
      {autenticado && (
        <form className="painel space-y-5" onSubmit={salvar}>
          <h2>{editando === null ? "Novo registro" : "Editar registro"}</h2>
          <fieldset disabled={ocupado} className="grid gap-4 sm:grid-cols-2">
            {campo("nome", "Nome")}
            {equipamentos ? (
              <>
                {campo("marca", "Marca")}
                {campo("modelo", "Modelo")}
                {seletor("categoria_id", "Categoria", categorias)}
                {seletor("setor_id", "Setor", setores)}
              </>
            ) : (
              campo("descricao", "Descrição")
            )}
          </fieldset>
          <div className="flex gap-2">
            <button
              className="primario"
              disabled={ocupado || carregando || falha}
            >
              {editando === null ? "Cadastrar" : "Salvar alterações"}
            </button>
            {editando !== null && (
              <button
                type="button"
                disabled={ocupado}
                className="secundario"
                onClick={limpar}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>
      )}
      {mensagem && (
        <p className="aviso" role="status">
          {mensagem}
        </p>
      )}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <h2 className="p-5">Registros cadastrados</h2>
        {carregando ? (
          <p className="p-5" role="status">
            Carregando…
          </p>
        ) : falha ? (
          <div className="p-5" role="alert">
            Falha ao consultar o banco.{" "}
            <button onClick={carregar} className="secundario">
              Tentar novamente
            </button>
          </div>
        ) : linhas.length === 0 ? (
          <p className="p-5">Nenhum registro cadastrado.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  {[
                    "Nome",
                    ...(equipamentos
                      ? ["Marca", "Modelo", "Categoria", "Setor"]
                      : ["Descrição"]),
                    ...(autenticado ? ["Ações"] : []),
                  ].map((t) => (
                    <th key={t} scope="col">
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {linhas.map((item) => (
                  <tr key={item.id}>
                    <td className="font-medium">{item.nome}</td>
                    {"categoria_id" in item ? (
                      <>
                        <td>{item.marca || "—"}</td>
                        <td>{item.modelo || "—"}</td>
                        <td>
                          {
                            categorias.find((c) => c.id === item.categoria_id)
                              ?.nome
                          }
                        </td>
                        <td>
                          {setores.find((s) => s.id === item.setor_id)?.nome}
                        </td>
                      </>
                    ) : (
                      <td>{item.descricao || "—"}</td>
                    )}
                    {autenticado && (
                      <td>
                        <div className="flex gap-1">
                          <button
                            disabled={ocupado}
                            onClick={() => editar(item)}
                            className="secundario"
                          >
                            Editar
                          </button>
                          <button
                            disabled={ocupado}
                            onClick={() => excluir(item)}
                            className="min-h-11 rounded px-3 text-red-700 hover:bg-red-50"
                          >
                            Excluir
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
