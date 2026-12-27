// Nenhum evento contém nome, telefone, URL, texto de botão ou identificador do anúncio.
const PREFERENCIA = "seucookie:privacidade";
const SESSAO = "seucookie:visita";
const INATIVIDADE = 30 * 60 * 1000;
const VALIDADE = 90 * 24 * 60 * 60 * 1000;

type Origem = { origem: string; meio: string; campanha: string; conteudo: string };
type Visita = Origem & { id: string; visitante: string };
type Evento =
  | { tipo: "pagina"; alvo: "loja" | "conheca" }
  | { tipo: "clique"; alvo: string }
  | { tipo: "adicao"; produto: string }
  | { tipo: "rolagem" | "checkout" };

function etiqueta(valor: string | null) {
  const texto = (valor ?? "").trim().toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "-");
  return /^[a-z0-9][a-z0-9_.-]{0,63}$/.test(texto) && !/\d{10,}/.test(texto.replace(/\D/g, "")) ? texto : "";
}

export function origemDaVisita(busca: string, referencia: string): Origem {
  const params = new URLSearchParams(busca);
  let host = "";
  try { host = new URL(referencia).hostname; } catch { /* acesso sem referência */ }
  const rede = /(^|\.)instagram\.com$/.test(host) ? "instagram"
    : /(^|\.)(facebook\.com|fb\.com)$/.test(host) ? "facebook"
    : params.has("fbclid") ? "meta"
    : /(^|\.)google\.com(\.br)?$/.test(host) ? "google" : "";
  const origem = etiqueta(params.get("utm_source")) || rede || "direto";
  const meio = etiqueta(params.get("utm_medium")) ||
    (["instagram", "facebook", "meta"].includes(origem) ? "social"
      : origem === "google" ? "busca" : origem === "direto" ? "direto" : "referencia");
  return { origem, meio, campanha: etiqueta(params.get("utm_campaign")), conteudo: etiqueta(params.get("utm_content")) };
}

let armazenamentoBloqueado = false;

export function preferencia() {
  if (armazenamentoBloqueado) return "indisponivel";
  try {
    const salvo = JSON.parse(localStorage.getItem(PREFERENCIA) || "null");
    if (!Number.isFinite(salvo?.ate) || salvo.ate <= Date.now()) return "pendente";
    return salvo.visitante ? "permitido" : "recusado";
  } catch { return "indisponivel"; }
}

export function definirPreferencia(permitir: boolean) {
  try {
    if (!permitir || preferencia() !== "permitido") {
      localStorage.setItem(PREFERENCIA, JSON.stringify({
        ate: Date.now() + VALIDADE, visitante: permitir ? crypto.randomUUID() : null,
      }));
      sessionStorage.removeItem(SESSAO);
      lote = [];
    }
  } catch {
    armazenamentoBloqueado = true;
    lote = [];
  }
  window.dispatchEvent(new Event("privacidade"));
}

export function observarPreferencia(atualizar: () => void) {
  window.addEventListener("storage", atualizar);
  window.addEventListener("privacidade", atualizar);
  return () => {
    window.removeEventListener("storage", atualizar);
    window.removeEventListener("privacidade", atualizar);
  };
}

// Em uma navegação interna do Next, document.referrer continua sendo o da entrada.
let leuReferencia = false;

function visitaAtual(entrada: boolean): Visita | undefined {
  if (preferencia() !== "permitido") return;
  const { visitante } = JSON.parse(localStorage.getItem(PREFERENCIA)!);
  const agora = Date.now();
  const anterior = JSON.parse(sessionStorage.getItem(SESSAO) || "null");
  const recente = anterior?.visita?.visitante === visitante && agora - anterior.ultima < INATIVIDADE;
  const tags = origemDaVisita(entrada ? location.search : "", entrada && !leuReferencia ? document.referrer : "");
  if (entrada) leuReferencia = true;
  const mudou = entrada && (tags.origem !== "direto" || tags.campanha) &&
    Object.entries(tags).some(([k, v]) => anterior?.visita?.[k] !== v);
  const visita = recente && !mudou ? anterior.visita : { id: crypto.randomUUID(), visitante, ...tags };
  sessionStorage.setItem(SESSAO, JSON.stringify({ visita, ultima: agora }));
  return visita;
}

let lote: (Evento & { id: string })[] = [];
let visitaLote: Visita | undefined;
let envio: ReturnType<typeof setTimeout> | undefined;

export function enviarEventos() {
  clearTimeout(envio);
  const eventos = lote;
  lote = [];
  if (!eventos.length || !visitaLote || preferencia() !== "permitido") return;
  const chave = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  // O envio continua quando o cliente abre o WhatsApp ou muda de página.
  void fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/registrar_eventos_site`, {
    method: "POST", keepalive: true, referrerPolicy: "no-referrer", credentials: "omit",
    headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify({ p_visita: visitaLote, p_eventos: eventos }),
  }).catch(() => {});
}

export function medir(evento: Evento) {
  try {
    const visita = visitaAtual(evento.tipo === "pagina");
    if (!visita) return;
    if (visita.id !== visitaLote?.id) enviarEventos();
    visitaLote = visita;
    lote.push({ ...evento, id: crypto.randomUUID() });
    if (lote.length === 1) envio = setTimeout(enviarEventos, 400);
    if (lote.length === 20 || evento.tipo === "checkout") enviarEventos();
    return visita;
  } catch { /* Falhas de medição nunca impedem o carrinho ou o pedido. */ }
}
