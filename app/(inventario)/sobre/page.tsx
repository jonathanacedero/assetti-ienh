export default function Sobre() {
  return (
    <>
      <h1>Sobre o AssetTI</h1>
      <section className="painel max-w-3xl space-y-4">
        <h2>Sistema de Cadastro de Equipamentos de Informática</h2>
        <p>
          Projeto de Análise e Desenvolvimento de Sistemas da Faculdade IENH.
          Uma empresa fictícia organiza seu inventário por categoria e setor.
        </p>
        <h2>Integrantes</h2>
        <ul className="list-disc space-y-1 pl-5">
          {[
            "Jonathan Ruan Barros Acedero",
            "Guilherme Mayer Pinto",
            "Nikolas Lopes",
            "Pedro Vedovatto",
          ].map((nome) => (
            <li key={nome}>{nome}</li>
          ))}
        </ul>
        <h2>Tecnologias</h2>
        <p>
          Next.js com App Router, React, TypeScript e Tailwind CSS. O Supabase
          fornece PostgreSQL e autenticação. A hospedagem prevista é a Vercel.
        </p>
      </section>
    </>
  );
}
