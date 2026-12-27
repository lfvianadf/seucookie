import assert from "node:assert/strict";
import test from "node:test";
import { fotoDoCardapio, montarCardapio } from "../src/lib/cardapio.ts";
import { calcularPrecoBox, rodizioDaSemana } from "../src/lib/site.ts";

const cookie = {
  id: "sabor", nome: "Churros", numero_receita: 4, preco: 12.9, canal: "varejo",
  tipo_produto: "cookie", disponivel: true, arquivado: false, qtd_estoque: 4, acrescimo_box: "1.99",
  codigo_natal: null, produto_box_itens: [],
};
const caixa = {
  ...cookie, id: "combo", nome: "Combo", preco: 39.9, tipo_produto: "box",
  qtd_cookies_box: 4, qtd_estoque: 0, produto_box_itens: [{ cookie_id: cookie.id }],
};
const mini = {
  ...cookie, id: "mini", codigo_natal: "natal-cookie-0", preco: 0, qtd_estoque: 0, acrescimo_box: 0,
};
const natal = {
  ...caixa, id: "caixa-natal", codigo_natal: "natal-caixa", qtd_cookies_box: 6,
  produto_box_itens: [{ cookie_id: mini.id }, { cookie_id: cookie.id }],
};

test("a edição no prato acompanha o arquivo e cede lugar a novas fotos do CRM", () => {
  const original = "https://catalogo.example/storage/v1/object/public/seucookie/produtos/dff55b46-20d6-4d06-8867-80789422abc9.jpg";
  const nova = original.replace(/[^/]+$/, "nova.webp");
  const adesivo = "/marca/nutella.webp";
  const noPrato = fotoDoCardapio(original, adesivo);
  assert.equal(noPrato, "/cardapio/nutella.webp");
  assert.equal(fotoDoCardapio(original, adesivo, noPrato), original);
  assert.equal(fotoDoCardapio(original, adesivo, original), adesivo);
  assert.equal(fotoDoCardapio(nova, adesivo), nova);
  assert.equal(fotoDoCardapio(undefined, adesivo), adesivo);
});

test("No site tira e recoloca o sabor na vitrine, no destaque e na montagem da caixa", () => {
  for (const disponivel of [true, false, true]) {
    const { sabores, caixas } = montarCardapio([{ ...cookie, disponivel }, caixa]);
    assert.equal(sabores.length, Number(disponivel));
    assert.equal(rodizioDaSemana(sabores).automatico?.produtoId, disponivel ? cookie.id : undefined);
    assert.deepEqual(caixas[0].sabores, sabores);
    assert.equal(Boolean(caixas[0].caixa.status), !disponivel);
  }
});

test("oculta repasses, caixas desativadas e itens sem preço, sem inventar produtos", () => {
  assert.deepEqual(montarCardapio([
    { ...caixa, disponivel: false }, { ...cookie, canal: "encomenda" },
    { ...cookie, preco: 0 }, { ...natal, disponivel: false }, mini,
  ]), { sabores: [], caixas: [] });
  const { sabores } = montarCardapio([{ ...cookie, canal: "ambos", qtd_estoque: 0 }]);
  assert.equal(sabores[0].status, "esse acabou :(");
});

test("arquivados ficam fora do cardápio e da composição mesmo com saldo", () => {
  const { sabores, caixas } = montarCardapio([
    { ...cookie, arquivado: true }, caixa, { ...natal, arquivado: true }, mini,
  ]);
  assert.deepEqual(sabores, []);
  assert.equal(caixas.length, 1);
  assert.deepEqual(caixas[0].sabores, []);
  assert.ok(caixas[0].caixa.status);
});

test("usa apenas os vínculos e acréscimos da box, mesmo com números de receita repetidos", () => {
  const outro = { ...cookie, id: "outro", nome: "Outro" };
  const { caixas } = montarCardapio([cookie, outro, caixa, { ...caixa, id: "sem-saldo", qtd_cookies_box: 5 }]);
  assert.equal(caixas[0].caixa.produtoId, caixa.id);
  assert.equal(caixas[0].caixa.numero, "—");
  assert.equal(caixas[0].sabores[0].numero, "04");
  assert.deepEqual(caixas[0].sabores.map(s => s.produtoId), [cookie.id]);
  assert.equal(caixas[1].caixa.status, "esse acabou :(");
  assert.equal(calcularPrecoBox(caixa.preco, [{ produtoId: cookie.id, quantidade: 4 }], caixas[0].sabores).toFixed(2), "47.86");
});

test("Natal sob demanda respeita cada toggle e usa os códigos do checkout sem misturar as caixas", () => {
  const pote = { ...cookie, id: "pote", nome: "Pote", codigo_natal: "natal-pote", qtd_estoque: 0 };
  const { sabores, caixas } = montarCardapio([mini, natal, pote, cookie, caixa]);
  assert.deepEqual(sabores.map(s => s.produtoId), ["natal-pote", cookie.id]);
  assert.equal(sabores[0].status, undefined);
  assert.equal(rodizioDaSemana(sabores).automatico.produtoId, cookie.id);
  assert.equal(caixas[0].caixa.produtoId, "natal-caixa");
  assert.equal(caixas[0].caixa.qtdCookiesBox, 6);
  assert.equal(caixas[0].caixa.status, undefined);
  assert.deepEqual(caixas[0].sabores.map(s => s.produtoId), ["natal-cookie-0"]);
  assert.equal(caixas[0].sabores[0].estoque, undefined);
  assert.deepEqual(caixas[1].sabores.map(s => s.produtoId), [cookie.id]);
  const pausado = montarCardapio([natal, { ...pote, disponivel: false }, { ...mini, disponivel: false }]);
  assert.equal(pausado.sabores.length, 0);
  assert.equal(pausado.caixas[0].caixa.status, "esse acabou :(");
  assert.equal(montarCardapio([{ ...mini, preco: 9 }]).sabores.length, 0);
});

test("mantém a descrição e só aceita fotos do armazenamento público do CRM", t => {
  const origem = "https://catalogo.example";
  const foto = origem + "/storage/v1/object/public/seucookie/produtos/churros.jpeg";
  const anterior = process.env.NEXT_PUBLIC_SUPABASE_URL;
  process.env.NEXT_PUBLIC_SUPABASE_URL = origem;
  t.after(() => {
    if (anterior == null) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    else process.env.NEXT_PUBLIC_SUPABASE_URL = anterior;
  });
  const { sabores } = montarCardapio([
    { ...cookie, foto_url: foto, descricao: "Doce de leite" },
    { ...cookie, id: "outra", foto_url: "https://outro.example/foto.jpg" },
  ]);
  assert.equal(sabores[0].foto, foto);
  assert.equal(sabores[0].ingredientes, "Doce de leite");
  assert.equal(sabores[1].foto, undefined);
});
