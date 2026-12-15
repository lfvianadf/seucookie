export const SITE_URL = "https://seucookiebr.com.br";

export const CONTATO = {
  whatsapp: "5584994082236",
  instagram: "sigaseucookie",
  cidade: "Natal",
};

export function linkWhatsapp(mensagem: string) {
  return `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(mensagem)}`;
}

export type Receita = {
  numero: string;
  nome: string;
  peso?: string;
  ingredientes: string;
  preco: number;
  status?: "saiu do forno" | "esse acabou :(";
  favorito?: boolean;
  ehCaixa?: boolean;
  /** URL da foto no Supabase Storage — ausente usa o placeholder padrão */
  foto?: string;
  /** Unidades em estoque — ausente = estoque não controlado (trata como ilimitado) */
  estoque?: number;
  /** Capítulo/categoria do cardápio no Supabase — ausente cai na seção padrão "os sabores" */
  capitulo?: string;
  /** uuid do produto no Supabase — ausente quando o dado vem do fallback local */
  produtoId?: string;
  /** Quanto esse cookie soma ao preço base quando entra numa box (normalmente 0) */
  acrescimoBox?: number;
  /** Só na Receita da própria box: nº fixo de cookies exigido, ou null = composição livre */
  qtdCookiesBox?: number | null;
};

export const CAPITULO_PADRAO = "os sabores";

/** Agrupa os sabores por capítulo, preservando a ordem de chegada (já vem ordenado por número). */
export function agruparPorCapitulo(sabores: Receita[]) {
  const grupos = new Map<string, Receita[]>();
  for (const sabor of sabores) {
    const chave = sabor.capitulo?.trim().toLowerCase() || CAPITULO_PADRAO;
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave)!.push(sabor);
  }
  return [...grupos.entries()].map(([titulo, receitas]) => ({ titulo, receitas }));
}

/** Usado só no fallback local (Supabase fora do ar) — mantém o comportamento fixo em 4. */
export const QUANTIDADE_CAIXA_FALLBACK = 4;

/** preco base + soma dos acréscimos de cada cookie escolhido × quantidade. */
export function calcularPrecoBox(
  precoBase: number,
  composicao: ComposicaoCaixa[],
  cookies: Receita[],
) {
  const acrescimos = composicao.reduce((soma, item) => {
    const cookie = cookies.find((c) => c.produtoId === item.produtoId);
    return soma + (cookie?.acrescimoBox ?? 0) * item.quantidade;
  }, 0);
  return precoBase + acrescimos;
}

/** Usados só se a busca no Supabase falhar — ver src/lib/produtos.ts */
export const SABORES_FALLBACK: Receita[] = [
  {
    numero: "01",
    nome: "tradicional",
    peso: "100g",
    ingredientes: "recheio de nutella",
    preco: 12.9,
  },
  {
    numero: "02",
    nome: "red velvet",
    peso: "100g",
    ingredientes: "recheio de chocolate branco",
    preco: 12.9,
  },
  {
    numero: "03",
    nome: "churros",
    peso: "100g",
    ingredientes: "recheio de doce de leite e canela",
    preco: 11.9,
  },
];

export const CAIXA_FALLBACK: Receita = {
  numero: "04",
  nome: "box com 4 cookies",
  peso: "60g cada",
  ingredientes: "monte a sua caixa — escolha os 4 sabores",
  preco: 32.9,
  ehCaixa: true,
  qtdCookiesBox: QUANTIDADE_CAIXA_FALLBACK,
};

export function formatarPreco(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export type ComposicaoCaixa = {
  numero: string;
  nome: string;
  quantidade: number;
  produtoId: string;
};

export type ItemCarrinho = {
  id: string;
  numero: string;
  nome: string;
  peso?: string;
  preco: number;
  quantidade: number;
  composicao?: ComposicaoCaixa[];
  produtoId?: string;
};

// O número de receita pode estar vazio ou se repetir entre produtos do CRM.
export function chaveProduto(item: Pick<Receita, "produtoId" | "numero">) {
  return item.produtoId || item.numero;
}

export function montarMensagemPedido(
  itens: ItemCarrinho[],
  total: number,
  pedidoId?: string,
) {
  const linhas = itens.map((item) => {
    const composicao = item.composicao
      ?.map((c) => `${c.quantidade}x ${c.nome}`)
      .join(", ");
    const dentroParenteses = composicao || item.peso;
    const detalhe = dentroParenteses ? ` (${dentroParenteses})` : "";
    const subtotal = formatarPreco(item.preco * item.quantidade);
    const numero = /^\d+$/.test(item.numero) ? `nº${item.numero} ` : "";
    return `• ${item.quantidade}x ${numero}${item.nome}${detalhe} — ${subtotal}`;
  });

  return [
    pedidoId
      ? `Oi! Fiz o pedido #${pedidoId.slice(0, 8)} pelo site e queria combinar o pagamento e a entrega ou retirada.`
      : "Oi! Preciso de ajuda para confirmar este pedido do site.",
    "",
    ...linhas,
    "",
    `Total: ${formatarPreco(total)}`,
    ...(itens.some((item) => item.numero.startsWith("natal-"))
      ? ["", "Gostaria de combinar a entrega da encomenda de Natal (mínimo de 24h de antecedência)."]
      : []),
  ].join("\n");
}
