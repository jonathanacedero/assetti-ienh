# AssetTI — Sistema de Cadastro de Equipamentos de Informática

Projeto de Análise e Desenvolvimento de Sistemas da Faculdade IENH. Uma empresa fictícia organiza computadores, monitores e impressoras por categoria e setor.

**Integrantes:** Jonathan Ruan Barros Acedero, Guilherme Mayer Pinto, Nikolas Lopes e Pedro Vedovatto.

**Site na Vercel:** https://assetti-ienh-3zc5.vercel.app **GitHub:** https://github.com/jonathanacedero/assetti-ienh

O projeto gratuito do Supabase está configurado com os três cadastros e duas contas demonstrativas. As instruções abaixo permitem reproduzir a configuração em outro projeto. As senhas são entregues separadamente.

## O que o sistema faz

Qualquer pessoa autenticada pode cadastrar, listar, editar e excluir nas três tabelas. Equipamentos têm vínculos obrigatórios com categorias e setores. O banco impede excluir um vínculo em uso.

## Configurar o Supabase

Para um projeto novo, execute supabase/schema.sql. Para atualizar a instalação existente, execute somente supabase/atualizar.sql no SQL Editor. Em Authentication, habilite o cadastro por senha e desative Confirm email. O formulário recebe um nome de usuário e senha. O cliente acrescenta internamente @assetti.example ao nome para usar o Supabase Auth sem caixa postal ou envio de mensagens. Os usuários demonstrativos admin e consulta mantêm suas senhas. Ambos podem editar o inventário. Contas anteriores cadastradas com outro domínio devem criar um novo usuário nesta versão.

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
5. Abra o domínio em uma janela privada e valide o CRUD com duas contas. Confira o acesso público ao repositório. Atualize os links no início deste arquivo somente depois da verificação. Entregue as credenciais de demonstração ao professor por um canal privado.

## Organização

- app/ — rotas do App Router e estilos Tailwind.
- components/Sessao.tsx — estado da sessão, menu e proteção visual das páginas.
- components/Cadastro.tsx — formulários, consultas e ações dos três cadastros.
- lib/ — conexão pública, tipos e nomes das telas.
- supabase/schema.sql — estrutura, segurança e dados de demonstração.
- APRESENTACAO.md — roteiro para explicar e testar o sistema.
