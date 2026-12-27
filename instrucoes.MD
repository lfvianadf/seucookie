# Integração da loja com o CRM

O site e o CRM usam o mesmo projeto Supabase. Defina `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no ambiente da loja. A chave administrativa deve ficar fora do navegador.

## Cardápio

A página inicial e `/conheca` consultam o CRM a cada carregamento. O controle **No site** exibe ou oculta o produto. Uma aba já aberta precisa ser recarregada. Só entram produtos não arquivados e liberados para varejo ou ambos os canais. Movimentações de estoque podem recalcular a disponibilidade. Para manter o produto oculto mesmo após uma movimentação, use **Arquivar** no CRM. Um sabor visível sem saldo aparece esgotado. Desativá-lo também o retira do destaque e das opções de caixa. Sem conexão com o CRM, a loja oferece contato pelo WhatsApp e não anuncia preços de exemplo.

`src/lib/produtos.ts` consulta o catálogo e os vínculos das caixas juntos. `src/lib/cardapio.ts` monta as opções a partir dos dados públicos. Cada caixa tem seu próprio preço, quantidade, sabores permitidos e acréscimos. As caixas aparecem só em **Monte sua caixa**, sem número de receita. A montagem do combo regular conserva a animação da embalagem. A página Conheça lista apenas os sabores avulsos. O cardápio, a lista de receitas de Conheça e a ampliação mostram a foto com seu cenário completo. Red Galak e Duplo Maltine já têm o prato branco na foto do CRM. Nutella, Churros e Kinder Bueno usam versões adaptadas em `public/cardapio/`, vinculadas aos arquivos atuais em `fotoDoCardapio`. Ao trocar a foto no CRM, a nova imagem entra diretamente. Se uma edição falhar, a loja tenta a original e depois o adesivo.

A loja exibe as opções natalinas liberadas no CRM, sem ativar uma campanha fixa. São feitas sob demanda e ficam fora do destaque semanal. A caixa natalina precisa de pelo menos um sabor habilitado. Os códigos `natal-cookie-*` são exclusivos da composição e nunca aparecem como avulsos. O checkout usa `codigo_natal` para esses produtos e o UUID para os demais. O número da receita é apenas visual.

## Destaque da semana

A abertura da página inicial alterna entre os cookies disponíveis na ordem do cardápio. A semana começa na segunda-feira à meia-noite em Natal (UTC−3). O cache semanal guarda só o UUID escolhido. O preço e o estoque continuam vindo do cardápio.

Em **CRM → Cardápio → Destaque da semana**, selecione um sabor e clique em **Salvar destaque**. Para desfazer, selecione **Rodízio automático** e salve. As mudanças aparecem ao recarregar a página, sem nova implantação.

A tabela `destaque_site`, criada pela migração `20261226160500_destaque_semana_site.sql` do CRM, guarda o UUID fixado em `produto_id`. O valor nulo ativa o rodízio. Se a consulta falhar ou o produto estiver indisponível, a loja mantém o rodízio.

Se o sabor fixado esgotar, entra o destaque automático. Se nenhum cookie com preço e UUID estiver disponível, a loja volta à abertura da caixa. O texto vem da descrição do CRM. Só o destaque recorta a foto original sobre o prato com borda vinho. Os contornos ficam em `src/components/FotoProduto.tsx`. Novas fotos usam recorte circular no destaque. Sem foto, aparece o adesivo do sabor ou a marca.

## Finalização

`src/components/CarrinhoPainel.tsx` pede nome e WhatsApp com DDD. `src/lib/pedidos.ts` envia os itens e as composições para a função `criar_pedido_site`. O contrato e as migrações ficam no projeto `seucookie-crm`, em `INTEGRACAO-CLIENTE-PEDIDO.md` e `supabase/migrations`.

O banco vincula o cliente pelo telefone e confere os produtos, preços e estoque na mesma transação. A compra entra em **Pedidos → Recebido** com origem **Site**. As opções natalinas são feitas sob demanda. A aba Encomendas do CRM é reservada a vendas com acerto.

Aguarde o UUID confirmado para limpar o carrinho e abrir a conversa com o número do pedido. Em caso de falha de rede, mantenha os itens e a chave da tentativa. Reenviar os mesmos dados com a mesma chave evita uma segunda venda. O navegador não deve consultar dados de clientes nem inserir diretamente nas tabelas de pedidos.
