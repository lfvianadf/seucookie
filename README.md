# seu cookie

Um caderno de receitas de família que virou loja. Landing page + cardápio, construídos em Next.js seguindo as diretrizes de marca em [claude.md](./claude.md).

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Veja como [conectar o cardápio ao CRM e fixar o destaque da semana](./instrucoes.MD#destaque-da-semana).

Em [Métricas e campanhas](./instrucoes.MD#métricas-e-campanhas), veja como criar links no CRM e conferir a origem dos pedidos.

## Estrutura

- `src/app/page.tsx` — destaque da semana, cardápio por capítulos, combos e encomendas
- `src/lib/produtos.ts` e `src/lib/cardapio.ts` — leitura do CRM, disponibilidade, fotos e composição de cada caixa
- `src/components/` — componentes visuais próprios (fita, carimbo de receita, flor prensada, selo de status)
- `src/lib/site.ts` — rodízio semanal, preços e contatos
- `src/app/globals.css` — tokens de cor (`papel`, `berinjela`, `massa`, `rosa`, `salvia`, `ameixa`) e textura de papel

## Verificação

Com Node 24, rode `node --test tests/*.test.mjs`, `npm run lint` e `npm run build`. Os testes de cardápio, destaque e métricas usam dados simulados. Nenhum deles envia pedidos à loja.
