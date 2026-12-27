import { medir } from "./metricas";
import { supabase } from "./supabase";
import type { ItemCarrinho } from "./site";

type DadosCheckout = {
  chave: string;
  nome: string;
  telefone: string;
  itens: ItemCarrinho[];
};

function referencia(item: { numero: string; produtoId?: string }) {
  // Os carrinhos de Natal salvos antes da integração já têm o código da opção.
  return item.numero.startsWith("natal-") ? item.numero : item.produtoId;
}

export async function criarPedido({ chave, nome, telefone, itens }: DadosCheckout) {
  if (!itens.length || itens.some((item) =>
    !referencia(item) || item.composicao?.some((sabor) => !referencia(sabor))
  )) {
    return { erro: "Um item está sem vínculo com o cardápio. Atualize a página e adicione esse item novamente." };
  }

  const dados = {
    p_chave: chave,
    p_nome: nome.trim(),
    p_telefone: telefone,
    p_itens: itens.map((item) => ({
      produto: referencia(item),
      quantidade: item.quantidade,
      preco_unitario: Number(item.preco.toFixed(2)),
      composicao: item.composicao?.map((sabor) => ({
        produto: referencia(sabor),
        quantidade: sabor.quantidade,
      })),
    })),
  };
  const visita = medir({ tipo: "checkout" });
  const envio = visita
    ? supabase.rpc("criar_pedido_site_medido", { ...dados, p_visita: visita })
    : supabase.rpc("criar_pedido_site", dados);
  if (typeof AbortSignal.timeout === "function") envio.abortSignal(AbortSignal.timeout(15000));
  const { data, error } = await envio;

  if (error?.code === "P0001") return { erro: error.message };
  if (error || typeof data !== "string" || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(data)) {
    throw new Error("Pedido sem confirmação");
  }
  return { pedidoId: data };
}
