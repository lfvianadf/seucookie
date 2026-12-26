# seu cookie

Um caderno de receitas de família que virou loja. Landing page + cardápio, construídos em Next.js seguindo as diretrizes de marca em [claude.md](./claude.md).

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000). Veja como [conectar o cardápio ao CRM e fixar o destaque da semana](./instrucoes.MD#destaque-da-semana).

## Estrutura

- `src/app/page.tsx` — destaque da semana, cardápio por capítulos, combos e encomendas
- `src/lib/produtos.ts` — preços, fotos e disponibilidade do cardápio do CRM
- `src/components/` — componentes visuais próprios (fita, carimbo de receita, flor prensada, selo de status)
- `src/lib/site.ts` — rodízio semanal, contatos e dados de contingência
- `src/app/globals.css` — tokens de cor (`papel`, `berinjela`, `massa`, `rosa`, `salvia`, `ameixa`) e textura de papel

## Pendências antes de publicar

- [ ] Trocar as fotos placeholder pelas fotos reais dos cookies (`next/image`)
- [ ] Revisar as receitas de exemplo em `src/lib/site.ts` pelo cardápio real
- [ ] Conferir o checklist da seção 10 do `claude.md`
