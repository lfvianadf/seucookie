import type { Receita } from "./site";

// Vincular a edição ao arquivo deixa qualquer nova foto do CRM entrar automaticamente.
const fotosNoPrato: Record<string, string> = {
  "dff55b46-20d6-4d06-8867-80789422abc9.jpg": "/cardapio/nutella.webp",
  "6fa87dad-5a5b-4769-a051-6266aab1ad8f.jpeg": "/cardapio/churros.webp",
  "cb2422af-729d-474b-8a78-386c4829c72c.jpeg": "/cardapio/kinder-bueno.webp",
};

export function fotoDoCardapio(foto: string | undefined, alternativa: string, falha?: string) {
  if (!foto || foto === falha) return alternativa;
  const noPrato = fotosNoPrato[foto.slice(foto.lastIndexOf("/") + 1)];
  return noPrato && noPrato !== falha ? noPrato : foto;
}

type Produto = {
  id: string;
  nome: string;
  numero_receita: number | null;
  descricao: string | null;
  preco: number;
  capitulo: string | null;
  foto_url: string | null;
  qtd_estoque: number | null;
  disponivel: boolean;
  arquivado: boolean;
  canal: "varejo" | "ambos" | "encomenda";
  codigo_natal: string | null;
  tipo_produto: "cookie" | "box";
  qtd_cookies_box: number | null;
  acrescimo_box: number | string | null;
  produto_box_itens: { cookie_id: string }[];
};

function paraReceita(produto: Produto): Receita {
  const ehCaixa = produto.tipo_produto === "box";
  // Caixas dependem dos sabores vinculados. As opções de Natal são sob demanda.
  const estoque = ehCaixa || produto.codigo_natal ? undefined : produto.qtd_estoque ?? undefined;
  const foto = produto.foto_url?.trim();
  return {
    numero: ehCaixa || produto.numero_receita == null ? "—" : String(produto.numero_receita).padStart(2, "0"),
    nome: produto.nome,
    ingredientes: produto.descricao ?? "",
    preco: produto.preco,
    ehCaixa,
    foto: foto?.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`) ? foto : undefined,
    status: estoque != null && estoque <= 0 ? "esse acabou :(" : undefined,
    estoque,
    capitulo: produto.capitulo ?? undefined,
    produtoId: produto.codigo_natal ?? produto.id,
    acrescimoBox: Number(produto.acrescimo_box ?? 0),
    qtdCookiesBox: ehCaixa ? produto.qtd_cookies_box : undefined,
  };
}

export function montarCardapio(produtos: Produto[]) {
  const visiveis = produtos.filter((p) => p.disponivel && !p.arquivado && (p.canal === "varejo" || p.canal === "ambos"));
  const cookies = visiveis.filter((p) => p.tipo_produto === "cookie");
  const sabores = cookies
    .filter((p) => p.preco > 0 && !p.codigo_natal?.startsWith("natal-cookie-"))
    .map(paraReceita);
  const caixas = visiveis.filter((p) => p.tipo_produto === "box" && p.preco > 0).map((produto) => {
    const caixa = paraReceita(produto);
    const ids = new Set(produto.produto_box_itens.map((item) => item.cookie_id));
    const sabores = cookies.filter((p) => ids.has(p.id) && (produto.codigo_natal
      ? p.codigo_natal?.startsWith("natal-cookie-")
      : !p.codigo_natal)).map(paraReceita);
    const saldo = sabores.reduce((soma, sabor) => soma + (sabor.estoque ?? Infinity), 0);
    if (saldo < (caixa.qtdCookiesBox ?? 1)) caixa.status = "esse acabou :(";
    return { caixa, sabores };
  });
  return { sabores, caixas };
}
