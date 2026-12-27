import assert from "node:assert/strict";
import test from "node:test";
import { definirPreferencia, enviarEventos, medir, origemDaVisita, preferencia } from "../src/lib/metricas.ts";

test("origem do link prevalece e referência social sozinha não comprova anúncio pago", () => {
  assert.deepEqual(origemDaVisita("?utm_source=Instagram&utm_campaign=Pré+Natal&utm_medium=paid_social&utm_content=Video_1&fbclid=abc", "https://www.facebook.com/"), {
    origem: "instagram", campanha: "pre-natal", meio: "paid_social", conteudo: "video_1",
  });
  assert.equal(origemDaVisita("", "https://l.instagram.com/p/abc").origem, "instagram");
  assert.equal(origemDaVisita("?fbclid=abc", "").origem, "meta");
  assert.equal(origemDaVisita("?fbclid=abc", "").meio, "social");
  assert.deepEqual(origemDaVisita("?utm_campaign=84900000000&utm_source=teste%40exemplo.org&utm_content=84-99999-9999", "https://instagram.com.exemplo.org/"), {
    origem: "direto", meio: "direto", campanha: "", conteudo: "",
  });
});

test("só mede após a escolha e separa visitas por campanha ou 30 minutos sem atividade", t => {
  const envios = [];
  const storage = () => {
    const dados = new Map();
    return {
      getItem: k => dados.get(k) ?? null,
      setItem: (k, v) => dados.set(k, v),
      removeItem: k => dados.delete(k),
    };
  };
  const globais = {
    localStorage: storage(), sessionStorage: storage(), window: new EventTarget(),
    document: { referrer: "https://l.instagram.com/exemplo" },
    location: { search: "?utm_campaign=especial&fbclid=segredo" },
    fetch: async (url, options) => {
      assert.equal(options.referrerPolicy, "no-referrer");
      assert.equal(options.keepalive, true);
      envios.push(JSON.parse(options.body));
    },
  };
  for (const [nome, valor] of Object.entries(globais)) {
    const antigo = Object.getOwnPropertyDescriptor(globalThis, nome);
    Object.defineProperty(globalThis, nome, { configurable: true, value: valor });
    t.after(() => antigo ? Object.defineProperty(globalThis, nome, antigo) : delete globalThis[nome]);
  }
  let agora = Date.now();
  t.mock.method(Date, "now", () => agora);
  const pagina = () => medir({ tipo: "pagina", alvo: "loja" });
  assert.equal(preferencia(), "pendente");
  assert.equal(pagina(), undefined);
  definirPreferencia(false);
  assert.equal(medir({ tipo: "checkout" }), undefined);
  assert.equal(envios.length, 0);
  definirPreferencia(true);
  const primeira = pagina();
  assert.equal(primeira.campanha, "especial");
  assert.equal(primeira.origem, "instagram");
  globais.location.search = "";
  assert.deepEqual(medir({ tipo: "pagina", alvo: "conheca" }), primeira);
  assert.deepEqual(medir({ tipo: "checkout" }), primeira);
  assert.equal(envios.length, 1);
  assert.equal(envios[0].p_eventos.length, 3);
  assert.equal(JSON.stringify(envios).includes("segredo"), false);
  globais.location.search = "?utm_source=meta&utm_campaign=segunda";
  const nova = pagina();
  assert.notEqual(nova.id, primeira.id);
  assert.equal(nova.visitante, primeira.visitante);
  assert.equal(nova.campanha, "segunda");
  agora += 30 * 60000;
  const retorno = medir({ tipo: "clique", alvo: "adicionar" });
  assert.notEqual(retorno.id, nova.id);
  assert.equal(retorno.campanha, "");
  assert.equal(retorno.origem, "direto");
  assert.equal(retorno.visitante, nova.visitante);
  definirPreferencia(false);
  enviarEventos();
  assert.equal(envios.length, 2);
  assert.equal(medir({ tipo: "checkout" }), undefined);
  assert.equal(globais.sessionStorage.getItem("seucookie:visita"), null);
  definirPreferencia(true);
  assert.notEqual(pagina().visitante, retorno.visitante);
  agora += 90 * 86400000;
  assert.equal(preferencia(), "pendente");
  enviarEventos();
  assert.equal(envios.length, 2);
  globais.localStorage.setItem = () => { throw Error("sem espaço"); };
  definirPreferencia(false);
  assert.equal(preferencia(), "indisponivel");
  globais.localStorage.getItem = () => { throw Error("armazenamento bloqueado"); };
  assert.equal(medir({ tipo: "checkout" }), undefined);
});
