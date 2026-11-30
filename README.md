# AssetTI — Sistema de Cadastro de Equipamentos de Informática

Projeto de Análise e Desenvolvimento de Sistemas da Faculdade IENH. Uma empresa fictícia organiza computadores, monitores e impressoras por categoria e setor.

**Integrantes:** Jonathan Ruan Barros Acedero, Guilherme Mayer Pinto, Nikolas Lopes e Pedro Vedovatto.

**Site na Vercel:** https://assetti-ienh-3zc5.vercel.app. **GitHub:** https://github.com/jonathanacedero/assetti-ienh

O projeto gratuito do Supabase está configurado com os três cadastros e duas contas demonstrativas. As instruções abaixo permitem reproduzir a configuração em outro projeto. As senhas são entregues separadamente.

## O que o sistema faz

Uma pessoa pode criar uma conta, confirmar o e-mail, entrar, consultar as três listas e sair. Um administrador também pode cadastrar, editar e excluir registros. A tela de equipamentos oferece seletores de categoria e setor. A exclusão exige confirmação.

| Tabela | Campos | Regra |
|---|---|---|
| categorias | id, nome, descricao | Nome obrigatório e único |
| setores | id, nome, descricao | Nome obrigatório e único |
| equipamentos | id, nome, marca, modelo, categoria_id, setor_id | Nome e os dois vínculos são obrigatórios |

A autenticação fica no Supabase Auth. O papel administrativo fica em app_metadata, definido pelo administrador do projeto. Toda nova conta tem acesso de consulta por padrão. O JWT emitido pelo Auth leva o papel ao PostgreSQL, que aplica a RLS em todas as tabelas. Informações enviadas pelo usuário em user_metadata são ignoradas para autorização.

## Preparar o Supabase

1. Crie um projeto novo no plano Free. Aguarde a inicialização.
2. No SQL Editor, execute todo o arquivo `supabase/schema.sql` uma única vez. Ele cria tabelas, políticas, vínculos e 11 registros. Em caso de erro, a transação é desfeita.
3. Em Authentication, habilite o provedor Email, o cadastro público e a confirmação de e-mail. Para testar cadastro público, use uma caixa de teste que receba a confirmação. Para as duas contas fictícias, use o procedimento abaixo.
4. Em Authentication → Users → Add user → Create new user, crie duas contas fictícias com confirmação automática, por exemplo `admin@assetti.example` e `consulta@assetti.example`. Escolha senhas diferentes no painel. Guarde-as separadamente do código. Copie o UUID **da conta administrativa** criada.
5. No SQL Editor, substitua o UUID de exemplo pelo UUID copiado. Confira se o comando retorna exatamente a conta esperada. O UUID impede promover outra pessoa por ter cadastrado um e-mail parecido.

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
                        || '{"papel":"admin"}'::jsonb
where id = '00000000-0000-0000-0000-000000000000'
  and email = 'admin@assetti.example'
returning id, email;
```

6. A segunda conta já tem acesso de consulta. Após alterar um papel, saia e entre novamente para obter um JWT atualizado.
7. Em Connect ou Settings → API Keys, copie a Project URL e a chave **publishable**. Confirme que a Data API está habilitada para o esquema public. Cadastre a URL de retorno local `http://localhost:3000/login` em Authentication → URL Configuration → Redirect URLs.

## Executar localmente

Use Node.js 24 e npm. Na pasta que contém package.json, execute:

```sh
npm ci
```

Copie `.env.example` para `.env.local` e preencha NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Use exclusivamente a chave pública nessas variáveis. Inicie com `npm run dev` e abra http://localhost:3000. Para conferir a produção, execute `npm run build`, `npm run typecheck` e `npm start`.

## Publicar no GitHub e na Vercel

1. Crie um repositório público vazio chamado assetti-ienh no GitHub. No diretório extraído do ZIP, execute os comandos abaixo. Se estiver usando o repositório local já inicializado, pule os três primeiros comandos. Troque SUA-CONTA pelo nome real do proprietário.

```sh
git init -b main
git add .
git commit -m "Implementa o inventário AssetTI"
git remote add origin https://github.com/SUA-CONTA/assetti-ienh.git
git push -u origin main
```

2. Na Vercel, utilize o plano Hobby. Em Add New → Project, importe esse repositório, autorize o acesso apenas a ele e mantenha o preset Next.js.
3. Configure as duas variáveis públicas para Production, selecione Node.js 24 e clique em Deploy. Alterações nessas variáveis exigem novo build.
4. Copie a URL de **produção** gerada. No Supabase, configure essa URL como Site URL e acrescente a URL completa terminada em /login a Redirect URLs.
5. Abra o domínio em uma janela privada e valide os dois perfis. Confira o acesso público ao repositório. Atualize os links no início deste arquivo somente depois da verificação. Entregue as credenciais de demonstração ao professor por um canal privado.

## Organização

- app/ — rotas do App Router e estilos Tailwind.
- components/Sessao.tsx — estado da sessão, menu e proteção visual das páginas.
- components/Cadastro.tsx — formulários, consultas e ações dos três cadastros.
- lib/ — conexão pública, tipos e nomes das telas.
- supabase/schema.sql — estrutura, segurança e dados de demonstração.
- APRESENTACAO.md — roteiro para explicar e testar o sistema.
