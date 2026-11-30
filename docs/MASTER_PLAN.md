# Master Plan — Portal IBOPVH

## Missão

Portal institucional da Igreja Batista Olaria (Porto Velho/RO), com conteúdo,
hotsites, inscrições e área administrativa.

## Estado atual

- Ciclo de vida: produção
- Publicação: Vercel, `https://www.ibopvh.com.br`
- Banco: PostgreSQL (Supabase)
- Homologação: EBD Digital — E2, E3 e E4 homologadas; **E5 homologada em 27/10/2026**; **E6 publicada em 27/10/2026** com o ciclo oficial `adultos-2026-11-29` (29/11/2026, domingo, sem exceções, 13 lições até 21/02/2027); decisão 3 pendente
- Verificado em: 2026-10-27

## Princípios e limites

- Conteúdo institucional e dados de inscrições são sensíveis; não expor em logs
  ou memória.
- Não duplicar arquitetura, stack ou histórico: `agente.md` e
  `docs/CHANGELOG.md` são as fontes.
- Alterações de produção exigem autorização específica.

## Próximo passo

A **E7 foi publicada e homologada em 30/11/2026**: JSON 1.1, período editorial,
ano/trimestre anuláveis, PDF por slug e UI. A 1T2022 e o ciclo
`adultos-2026-11-29` (13 lições até 21/02/2027) foram preservados. `/ebd`
continua `noindex`; a remoção e o compartilhamento de links públicos são decisão
separada. Plano em `docs/planos/E7_PERIODO_EDITORIAL.md`.
