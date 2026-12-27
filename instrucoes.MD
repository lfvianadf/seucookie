# Integração da loja com o CRM

O site e o CRM usam o mesmo projeto Supabase. Defina `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no ambiente da loja. A chave administrativa deve ficar fora do navegador.

## Cardápio

A página inicial e `/conheca` consultam o CRM a cada carregamento. O controle **No site** exibe ou oculta o produto. Uma aba já aberta precisa ser recarregada. Só entram produtos não arquivados e liberados para varejo ou ambos os canais. Movimentações de estoque podem recalcular a disponibilidade. Para manter o produto oculto mesmo após uma movimentação, use **Arquivar** no CRM. Um sabor visível sem saldo aparece esgotado. Desativá-lo também o retira do destaque e das opções de caixa. Sem conexão com o CRM, a loja oferece contato pelo WhatsApp e não anuncia preços de exemplo.

`src/lib/produtos.ts` consulta o catálogo e os vínculos das caixas juntos. `src/lib/cardapio.ts` monta as opções a partir dos dados públicos. Cada caixa tem seu próprio preço, quantidade, sabores permitidos e acréscimos. As caixas aparecem só em **Monte sua caixa**, sem número de receita. A montagem do combo regular conserva a animação da embalagem. A página Conheça lista apenas os sabores avulsos. O cardápio, a lista de receitas de Conheça e a ampliação mostram a foto com seu cenário completo. Red Galak e Duplo Maltine já têm o prato branco na foto do CRM. Nutella, Churros e Kinder Bueno usam versões adaptadas em `public/cardapio/`, vinculadas aos arquivos atuais em `fotoDoCardapio`. Ao trocar a foto no CRM, a nova imagem entra diretamente. Se uma edição falhar, a loja tenta a original e depois o adesivo.

A loja exibe as opções natalinas liberadas no CRM, sem ativar uma campanha fixa. São feitas sob demanda e ficam fora do destaque semanal. A caixa natalina precisa de pelo menos um sabor habilitado. Os códigos `natal-cookie-*` são exclusivos da composição e nunca aparecem como avulsos. O checkout usa `codigo_natal` para esses produtos e o UUID para os demais. O número da receita é apenas visual.

O cardápio que os buscadores recebem em JSON-LD vem de `dadosDoCardapio`, com os mesmos sabores, fotos, preços e disponibilidade da vitrine. A caixa informa o preço base. Ao desativar um produto no CRM, ele sai também desses dados no próximo carregamento. Os resultados de busca podem demorar a refletir a mudança. Mantenha `public/llms.txt` sem preços fixos e com links para as seções da loja.

## Destaque da semana

A abertura da página inicial alterna entre os cookies disponíveis na ordem do cardápio. A semana começa na segunda-feira à meia-noite em Natal (UTC−3). O cache semanal guarda só o UUID escolhido. O preço e o estoque continuam vindo do cardápio.

Em **CRM → Cardápio → Destaque da semana**, selecione um sabor e clique em **Salvar destaque**. Para desfazer, selecione **Rodízio automático** e salve. As mudanças aparecem ao recarregar a página, sem nova implantação.

A tabela `destaque_site`, criada pela migração `20261226160500_destaque_semana_site.sql` do CRM, guarda o UUID fixado em `produto_id`. O valor nulo ativa o rodízio. Se a consulta falhar ou o produto estiver indisponível, a loja mantém o rodízio.

Se o sabor fixado esgotar, entra o destaque automático. Se nenhum cookie com preço e UUID estiver disponível, a loja volta à abertura da caixa. O texto vem da descrição do CRM. Só o destaque recorta a foto original sobre o prato com borda vinho. Os contornos ficam em `src/components/FotoProduto.tsx`. Novas fotos usam recorte circular no destaque. Sem foto, aparece o adesivo do sabor ou a marca.

## Finalização

`src/components/CarrinhoPainel.tsx` pede nome e WhatsApp com DDD. `src/lib/pedidos.ts` usa `criar_pedido_site` sem medição. Se o visitante permitir a medição, `criar_pedido_site_medido` envia os mesmos itens e composições e inclui o contexto da visita. As duas funções chamam o mesmo checkout. O contrato e as migrações ficam no projeto `seucookie-crm`, em `INTEGRACAO-CLIENTE-PEDIDO.md` e `supabase/migrations`.

O banco vincula o cliente pelo telefone e confere os produtos, preços e estoque na mesma transação. A compra entra em **Pedidos → Recebido** com origem **Site**. As opções natalinas são feitas sob demanda. A aba Encomendas do CRM é reservada a vendas com acerto.

Aguarde o UUID confirmado para limpar o carrinho e abrir a conversa com o número do pedido. Em caso de falha de rede, mantenha os itens e a chave da tentativa. Reenviar os mesmos dados com a mesma chave evita uma segunda venda. O navegador não deve consultar dados de clientes nem inserir diretamente nas tabelas de pedidos.

## Métricas e campanhas

Abra [Loja → Métricas do site](https://admin.sigaseucookie.com.br/metricas) no CRM. Em **Criar link de campanha**, escolha canal e destino, preencha a campanha e identifique a publicação. Para comparar duas peças, mantenha o nome da campanha e mude a publicação. Use o link completo em cada anúncio. Os filtros passam a listar a campanha após a primeira visita medida.

A loja só mede com permissão. A preferência pode ser alterada em **Privacidade** no rodapé. O código aleatório do navegador vale por 90 dias. Uma campanha diferente ou 30 minutos sem atividade iniciam outra visita. O painel identifica visitantes por navegador. Dispositivos diferentes podem contar a mesma pessoa mais de uma vez.

A loja usa `utm_source`, `utm_medium`, `utm_campaign` e `utm_content`. Sem marcação, a origem pode vir da rede de referência. Uma referência social sozinha não comprova que o acesso foi pago. O CRM não reconstrói a origem das vendas anteriores à medição.

A migração `20261227051445_metricas_site.sql` fica no CRM. Ela deve estar aplicada antes de publicar a coleta. Para validar sem gravar visitas ou pedidos reais, execute `node --test tests/*.test.mjs` aqui e o teste de checkout em memória no CRM.
