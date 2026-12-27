import { supabase } from "./supabase";
import { montarCardapio } from "./cardapio";

export async function buscarDestaqueFixo(): Promise<string | null> {
  const { data, error } = await supabase.from("destaque_site").select("produto_id").maybeSingle();
  if (error) console.error("Falha ao consultar o destaque, usando rodízio:", error.code);
  return data?.produto_id ?? null;
}

export async function buscarCardapio() {
  const { data, error } = await supabase
    .from("produtos")
    .select(`
      id, nome, numero_receita, descricao, preco, capitulo, foto_url, qtd_estoque,
      disponivel, arquivado, canal, codigo_natal, tipo_produto, qtd_cookies_box, acrescimo_box,
      produto_box_itens!produto_box_itens_box_id_fkey(cookie_id)
    `)
    .order("numero_receita")
    .order("nome");

  if (error) console.error("Falha ao consultar o cardápio:", error.code);
  return montarCardapio(data ?? []);
}
