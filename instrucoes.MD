# Integração da loja com o CRM

O site e o CRM usam o mesmo projeto Supabase. Defina `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no ambiente da loja. A chave administrativa deve ficar fora do navegador.

## Cardápio

`src/lib/produtos.ts` lê os produtos disponíveis e os sabores permitidos nas caixas. A vitrine de Natal usa `codigo_natal` e os preços do CRM. Os demais itens usam o UUID do produto. O número da receita é apenas visual.

## Destaque da semana

A abertura da página inicial alterna entre os cookies disponíveis na ordem do cardápio. A semana começa na segunda-feira à meia-noite em Natal (UTC−3). A página usa a revalidação de 60 segundos da loja. O cache semanal guarda só o UUID escolhido. O preço e o estoque continuam vindo do cardápio.

Em **CRM → Cardápio → Destaque da semana**, selecione um sabor e clique em **Salvar destaque**. Para desfazer, selecione **Rodízio automático** e salve. As mudanças entram na próxima atualização do site, sem nova implantação.

A tabela `destaque_site`, criada pela migração `20261226160500_destaque_semana_site.sql` do CRM, guarda o UUID fixado em `produto_id`. O valor nulo ativa o rodízio. Se a consulta falhar ou o produto estiver indisponível, a loja mantém o rodízio.

Se o sabor fixado esgotar, entra o destaque automático. Se nenhum cookie com preço e UUID estiver disponível, a loja volta à abertura da caixa. As chamadas e os recortes das fotos atuais ficam em `src/components/DestaqueSemana.tsx`. Novas fotos usam recorte circular e a descrição do CRM. Sem foto, aparece o adesivo do sabor ou a marca.

## Finalização

`src/components/CarrinhoPainel.tsx` pede nome e WhatsApp com DDD. `src/lib/pedidos.ts` envia os itens e as composições para a função `criar_pedido_site`. O contrato e as migrações ficam no projeto `seucookie-crm`, em `INTEGRACAO-CLIENTE-PEDIDO.md` e `supabase/migrations`.

O banco vincula o cliente pelo telefone e confere os produtos, preços e estoque na mesma transação. A compra entra em **Pedidos → Recebido** com origem **Site**. As opções natalinas são feitas sob demanda. A aba Encomendas do CRM é reservada a vendas com acerto.

Aguarde o UUID confirmado para limpar o carrinho e abrir a conversa com o número do pedido. Em caso de falha de rede, mantenha os itens e a chave da tentativa. Reenviar os mesmos dados com a mesma chave evita uma segunda venda. O navegador não deve consultar dados de clientes nem inserir diretamente nas tabelas de pedidos.
