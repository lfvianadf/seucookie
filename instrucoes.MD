# Integração da loja com o CRM

O site e o CRM usam o mesmo projeto Supabase. Defina `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` no ambiente da loja. A chave administrativa deve ficar fora do navegador.

## Cardápio

`src/lib/produtos.ts` lê os produtos disponíveis e os sabores permitidos nas caixas. A vitrine de Natal usa `codigo_natal` e os preços do CRM. Os demais itens usam o UUID do produto. O número da receita é apenas visual.

## Finalização

`src/components/CarrinhoPainel.tsx` pede nome e WhatsApp com DDD. `src/lib/pedidos.ts` envia os itens e as composições para a função `criar_pedido_site`. O contrato e as migrações ficam no projeto `seucookie-crm`, em `INTEGRACAO-CLIENTE-PEDIDO.md` e `supabase/migrations`.

O banco vincula o cliente pelo telefone e confere os produtos, preços e estoque na mesma transação. A compra entra em **Pedidos → Recebido** com origem **Site**. As opções natalinas são feitas sob demanda. A aba Encomendas do CRM é reservada a vendas com acerto.

Aguarde o UUID confirmado para limpar o carrinho e abrir a conversa com o número do pedido. Em caso de falha de rede, mantenha os itens e a chave da tentativa. Reenviar os mesmos dados com a mesma chave evita uma segunda venda. O navegador não deve consultar dados de clientes nem inserir diretamente nas tabelas de pedidos.
