export type Tabela = "equipamentos" | "categorias" | "setores";
export interface Categoria {
  id: number;
  nome: string;
  descricao: string | null;
}
export type Setor = Categoria;
export interface Equipamento {
  id: number;
  nome: string;
  marca: string | null;
  modelo: string | null;
  categoria_id: number;
  setor_id: number;
}
export interface Usuario {
  id: string;
  administrador: boolean;
}
export const titulos = {
  equipamentos: "Equipamentos",
  categorias: "Categorias",
  setores: "Setores",
};
export const descricoes = {
  equipamentos:
    "Consulte os equipamentos e veja a categoria e o setor de cada item.",
  categorias:
    "Organize os equipamentos por tipo, como notebook, desktop ou monitor.",
  setores:
    "Identifique os departamentos em que os equipamentos estão alocados.",
};
