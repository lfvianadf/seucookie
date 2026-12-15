import { supabase } from "./supabase";
import { PRECOS_NATAL_FALLBACK, type PrecosNatal } from "./natal";
import { CAIXA_FALLBACK, SABORES_FALLBACK, type Receita } from "./site";

export type ProdutoSupabase = {
  id: string;
  nome: string;
  numero_receita: number | null;
  descricao: string | null;
  preco: number;
  capitulo: string | null;
  foto_url: string | null;
  qtd_estoque: number | null;
  disponivel: boolean;
  tipo_produto: "cookie" | "box";
  qtd_cookies_box: number | null;
  acrescimo_box: number | string | null;
};

function paraReceita(produto: ProdutoSupabase): Receita {
  // a box não tem estoque próprio (qtd_estoque nela é sempre 0/irrelevante) —
  // a disponibilidade dela já vem pronta e calculada no campo `disponivel`.
  const esgotado =
    produto.tipo_produto === "box"
      ? produto.disponivel === false
      : produto.qtd_estoque === 0 || produto.disponivel === false;

  return {
    numero:
      produto.numero_receita != null
        ? String(produto.numero_receita).padStart(2, "0")
        : "—",
    nome: produto.nome,
    ingredientes: produto.descricao ?? "",
    preco: produto.preco,
    ehCaixa: produto.tipo_produto === "box",
    foto: produto.foto_url ?? undefined,
    status: esgotado ? "esse acabou :(" : undefined,
    estoque:
      produto.tipo_produto === "box"
        ? undefined
        : esgotado
          ? 0
          : produto.qtd_estoque ?? undefined,
    capitulo: produto.capitulo ?? undefined,
    produtoId: produto.id,
    acrescimoBox: produto.acrescimo_box != null ? Number(produto.acrescimo_box) : undefined,
    qtdCookiesBox: produto.tipo_produto === "box" ? produto.qtd_cookies_box ?? null : undefined,
  };
}

export type Cardapio = {
  precosNatal: PrecosNatal;
  /** Todos os cookies — usado na listagem "os sabores" / por capítulo. */
  sabores: Receita[];
  caixa: Receita;
  /** Só os cookies liberados pra essa caixa (produto_box_itens). */
  saboresDaCaixa: Receita[];
};

/**
 * Busca o cardápio no Supabase. Se a consulta falhar, usa o
 * fallback local (src/lib/site.ts) — a loja nunca fica com tela em branco
 * por causa de uma instabilidade do banco.
 */
export async function buscarCardapio(): Promise<Cardapio> {
  try {
    const { data, error } = await supabase
      .from("produtos")
      .select(
        "id, nome, numero_receita, descricao, preco, capitulo, foto_url, qtd_estoque, disponivel, tipo_produto, qtd_cookies_box, acrescimo_box, codigo_natal",
      )
      .order("numero_receita", { ascending: true });

    if (error) throw error;
    const precosNatal: PrecosNatal = Object.fromEntries(
      data.filter((p) => p.codigo_natal && (p.preco > 0 || p.codigo_natal.startsWith("natal-cookie-")))
        .map((p) => [p.codigo_natal, Number(p.preco)]),
    );
    if (!Object.keys(precosNatal).some((codigo) => codigo.startsWith("natal-cookie-"))) {
      delete precosNatal["natal-caixa"];
    }
    const regulares = data.filter((p) => !p.codigo_natal);
    const sabores = regulares.filter((p) => p.tipo_produto === "cookie").map(paraReceita);
    const caixaProduto = regulares.find((p) => p.tipo_produto === "box");
    if (!caixaProduto) {
      return { precosNatal, sabores, caixa: { ...CAIXA_FALLBACK, status: "esse acabou :(" }, saboresDaCaixa: [] };
    }

    const { data: itensBox, error: itensBoxError } = await supabase
      .from("produto_box_itens")
      .select("cookie_id")
      .eq("box_id", caixaProduto.id);

    if (itensBoxError) console.error("Falha ao consultar sabores da caixa:", itensBoxError.code);

    const idsPermitidos = new Set((itensBox ?? []).map((item) => item.cookie_id));
    const saboresDaCaixa = sabores.filter((sabor) => idsPermitidos.has(sabor.produtoId));
    const caixa = paraReceita(caixaProduto);
    const estoque = saboresDaCaixa.reduce((soma, sabor) => soma + (sabor.estoque ?? Infinity), 0);
    if (estoque < (caixa.qtdCookiesBox ?? 1)) caixa.status = "esse acabou :(";

    return { precosNatal, sabores, caixa, saboresDaCaixa };
  } catch (err) {
    console.error("Falha ao buscar cardápio no Supabase, usando fallback local:", err);
    return {
      precosNatal: PRECOS_NATAL_FALLBACK,
      sabores: SABORES_FALLBACK,
      caixa: CAIXA_FALLBACK,
      saboresDaCaixa: SABORES_FALLBACK,
    };
  }
}
