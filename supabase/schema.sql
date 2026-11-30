-- Execute uma vez no SQL Editor de um projeto novo. Uma falha desfaz o lote.
begin;
create table public.categorias (
  id integer generated always as identity primary key,
  nome text not null unique check (btrim(nome) <> ''),
  descricao text
);
create table public.setores (
  id integer generated always as identity primary key,
  nome text not null unique check (btrim(nome) <> ''),
  descricao text
);
create table public.equipamentos (
  id integer generated always as identity primary key,
  nome text not null check (btrim(nome) <> ''),
  marca text,
  modelo text,
  categoria_id integer not null references public.categorias(id) on delete restrict,
  setor_id integer not null references public.setores(id) on delete restrict
);
-- Cada pessoa autenticada consulta o inventário. Apenas o admin o modifica.
-- O Auth assina o JWT. O próprio usuário não pode definir app_metadata.

alter table public.categorias enable row level security;
revoke all on public.categorias from public, anon, authenticated;
grant select, insert, update, delete on public.categorias to authenticated;
create policy leitura on public.categorias for select to authenticated using (true);
create policy administracao on public.categorias for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin');

alter table public.setores enable row level security;
revoke all on public.setores from public, anon, authenticated;
grant select, insert, update, delete on public.setores to authenticated;
create policy leitura on public.setores for select to authenticated using (true);
create policy administracao on public.setores for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin');

alter table public.equipamentos enable row level security;
revoke all on public.equipamentos from public, anon, authenticated;
grant select, insert, update, delete on public.equipamentos to authenticated;
create policy leitura on public.equipamentos for select to authenticated using (true);
create policy administracao on public.equipamentos for all to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin')
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin');

insert into public.categorias (nome, descricao) values
 ('Notebook','Computador portátil'), ('Desktop','Computador de mesa'),
 ('Monitor','Tela de vídeo'), ('Impressora','Impressão de documentos');
insert into public.setores (nome, descricao) values
 ('Tecnologia da Informação','Suporte e manutenção'),
 ('Financeiro','Contas e pagamentos'), ('Comercial','Atendimento e vendas');
insert into public.equipamentos (nome, marca, modelo, categoria_id, setor_id)
select dados.nome, dados.marca, dados.modelo, c.id, s.id
from (values
 ('Dell OptiPlex','Dell','OptiPlex 3000','Desktop','Tecnologia da Informação'),
 ('Lenovo ThinkPad','Lenovo','ThinkPad E14','Notebook','Financeiro'),
 ('Monitor LG','LG','24MK430H','Monitor','Comercial'),
 ('Impressora HP','HP','LaserJet Pro','Impressora','Financeiro')
) as dados(nome, marca, modelo, categoria, setor)
join public.categorias c on c.nome = dados.categoria
join public.setores s on s.nome = dados.setor;
commit;
