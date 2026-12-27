import assert from "node:assert/strict";
import test from "node:test";
import { destaqueDaSemana, rodizioDaSemana } from "../src/lib/site.ts";

const sabores = ["Nutella", "Churros", "Kinder Bueno"].map((nome, i) => ({
  nome, produtoId: `id-${i}`, numero: "04", ingredientes: "", preco: 12, estoque: 1,
}));
const segunda = Date.parse("2026-12-28T03:00:00Z");
const semana = 7 * 24 * 60 * 60 * 1000;

test("troca à meia-noite da segunda em Natal e percorre todos os sabores na virada do ano", () => {
  const destaque = (data) => destaqueDaSemana(rodizioDaSemana(sabores, data));
  assert.equal(destaque(segunda - 1), destaque(segunda - semana));
  const ciclo = sabores.map((_, i) => destaque(segunda + semana * i));
  assert.deepEqual(new Set(ciclo), new Set(sabores));
  assert.equal(destaque(segunda + semana * sabores.length), ciclo[0]);
});

test("a escolha do CRM prevalece sobre a semana e o rodízio volta ao limpar a escolha", () => {
  const rodizio = rodizioDaSemana(sabores, segunda);
  assert.equal(destaqueDaSemana(rodizio, "id-2", "id-1"), sabores[2]);
  assert.equal(destaqueDaSemana(rodizioDaSemana(sabores, segunda + semana), "id-2"), sabores[2]);
  assert.equal(destaqueDaSemana(rodizio, null, "id-1"), sabores[1]);
  assert.equal(destaqueDaSemana(rodizio, null), rodizio.automatico);
});

test("ignora um produto oculto, esgotado ou removido sem escolher outro pelo mesmo nome", () => {
  const rodizio = rodizioDaSemana(sabores, segunda);
  const estoque = rodizioDaSemana([{ ...sabores[0], estoque: 0 }, { ...sabores[1], estoque: undefined }]);
  assert.equal(destaqueDaSemana(estoque, "id-0").produtoId, "id-1");
  assert.equal(destaqueDaSemana(rodizio, "removido"), rodizio.automatico);
  assert.equal(destaqueDaSemana(rodizio, "Nutella", "id-2"), sabores[2]);
});

test("preserva o sabor da semana com preço atualizado e substitui apenas se ele esgotar", () => {
  const rodizio = rodizioDaSemana([{ ...sabores[1], preco: 14 }, sabores[2]], segunda);
  assert.equal(destaqueDaSemana(rodizio, undefined, "id-1").preco, 14);
  assert.equal(destaqueDaSemana(rodizio, undefined, "id-2"), sabores[2]);
  assert.equal(destaqueDaSemana(rodizio, undefined, "id-0"), rodizio.automatico);
});

test("não promove caixas, produtos sem preço ou indisponíveis nem opções de Natal", () => {
  assert.equal(destaqueDaSemana(rodizioDaSemana([
    { ...sabores[0], produtoId: undefined },
    { ...sabores[0], produtoId: "natal-cookietone-P-0" },
    { ...sabores[0], ehCaixa: true },
    { ...sabores[1], preco: 0 },
    { ...sabores[2], status: "esse acabou :(" },
  ])), undefined);
});
