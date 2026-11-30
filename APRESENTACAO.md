# Apresentação do AssetTI

## 1. Abrir o inventário

“O AssetTI responde a duas perguntas simples: que equipamento temos e em qual setor ele está?” Abra Equipamentos e use o Lenovo ThinkPad como exemplo. Ele pertence à categoria Notebook e está no Financeiro. Os vínculos usam os IDs das outras duas tabelas para evitar que alguém precise digitar esses nomes a cada cadastro.

## 2. Mostrar os três CRUDs

Entre com a conta administrativa. Em Categorias, crie “Projetor”. Em Setores, crie “Treinamento”. Em Equipamentos, cadastre “Projetor da sala”, escolha a categoria e o setor e salve. Atualize a página para conferir a persistência. Edite o modelo do equipamento e depois a descrição de cada um dos outros dois registros.

Tente excluir a categoria enquanto o projetor estiver associado. O banco deve impedir a exclusão. Cancele uma exclusão para mostrar a confirmação. Depois exclua o projetor, a categoria e o setor, nessa ordem. Assim a demonstração passa pelas quatro operações em cada tabela e preserva os exemplos iniciais.

## 3. Explicar o código

O App Router usa pastas para formar as URLs. O arquivo app/(inventario)/equipamentos/page.tsx escolhe qual cadastro mostrar. O grupo entre parênteses compartilha o layout e não aparece na URL.

```tsx
return <Cadastro tabela="equipamentos" />;
```

O componente Cadastro usa useState para lembrar o registro em edição. A interface Equipamento usa number para os IDs e string para o nome. O TypeScript avisa durante o desenvolvimento se um campo receber um valor incompatível.

Os campos marca e modelo podem estar vazios. Já a categoria e o setor precisam existir. No banco, esta linha faz a ligação e impede remover uma categoria em uso:

```sql
categoria_id integer not null references public.categorias(id) on delete restrict,
```

lib/supabase.ts cria o cliente a partir da URL e da chave pública. O componente consulta a tabela e atualiza a lista depois de salvar ou excluir. A ordem pelo ID desempata nomes iguais:

```ts
const lista = await banco.from(tabela).select("*").order("nome").order("id");
```

## 4. Mostrar os dois perfis

Abra uma segunda janela privada com a conta comum. A lista continua disponível e as ações de alteração desaparecem. Tente abrir Equipamentos em uma janela sem sessão: o sistema deve levar ao login. Cadastre uma conta usando uma caixa de teste, confirme o e-mail, entre, recarregue a página e depois use Sair.

A autenticação verifica quem está entrando. A autorização define o que essa pessoa pode fazer. Na política do banco, a condição abaixo permite a escrita somente quando o token assinado pelo Supabase contém o papel administrativo. Um usuário comum continua limitado à leitura mesmo se montar a requisição fora da tela.

```sql
using ((select auth.jwt()) -> 'app_metadata' ->> 'papel' = 'admin')
```

## 5. Mostrar a interface no celular

Reduza a largura da janela. As opções do menu passam para outra linha. Em Cadastro, a classe sm:grid-cols-2 distribui o formulário em duas colunas quando há espaço. Em telas menores os campos ficam empilhados. A tabela usa overflow-x-auto para permitir rolagem lateral dentro da lista.

## 6. Explicar a publicação

O fluxo preparado começa com o código no GitHub. A Vercel importa o repositório, recebe duas variáveis públicas e gera o site com npm run build. O Supabase mantém o banco e o login. O endereço definitivo precisa ser autorizado no retorno de confirmação de e-mail.

O código está no GitHub e o banco está hospedado no Supabase Free. O deploy na Vercel aguarda a conclusão do cadastro da conta. Na defesa, mostrem a URL pública e o histórico do deploy depois de validá-los.
