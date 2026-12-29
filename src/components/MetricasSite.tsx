"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { definirPreferencia, enviarEventos, medir, observarPreferencia, preferencia } from "@/lib/metricas";

function alvo(el: Element) {
  if (el.matches('a[href^="https://wa.me/"]')) return el.closest("#encomendas") ? "orcamento" : "whatsapp";
  if (el.matches('a[href^="https://instagram.com/"]')) return "instagram";
  if (el.matches(".voltar-cardapio")) return "voltar";
  if (el.matches('a[href$="#cardapio"]')) return "cardapio";
  if (el.matches('a[href$="#combos"]')) return "combos";
  if (el.matches('a[href$="#encomendas"]')) return "encomendas";
  if (el.matches('a[href="/"]')) return "inicio";
  if (el.matches('a[href="/conheca"]')) return "conheca";
  if (el.matches('.foto-ampliavel,.borda-picote[aria-haspopup="dialog"]')) return "foto";
  if (el.closest(".foto-dialogo,.carrossel-encomendas")) return "galeria";
  if (el.matches('[aria-haspopup="dialog"]')) return "abrir_carrinho";
  if (el.closest(".painel-pedido")) return "carrinho";
  if (el.closest(".montagem,.natal-sabores")) return el.matches(".botao-principal") ? "adicionar_caixa" : "sabor_caixa";
  if (el.matches('[aria-label^="Diminuir"]')) return "diminuir";
  if (el.matches(".passador button,.destaque button,.natal-adicionar")) return "adicionar";
  return "outro";
}

export function MetricasSite() {
  const caminho = usePathname();
  const opcao = useSyncExternalStore(observarPreferencia, preferencia, () => "carregando");
  const dialogo = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (opcao !== "permitido") return;
    const pagina = setTimeout(() => medir({ tipo: "pagina", alvo: caminho === "/conheca" ? "conheca" : "loja" }), 0);
    function clicar(evento: MouseEvent) {
      const el = evento.target instanceof Element && evento.target.closest("a,button");
      if (el && !el.closest("[data-privacidade]")) medir({ tipo: "clique", alvo: alvo(el) });
    }
    let ultima = 0;
    function rolar(evento: Event) {
      if (evento instanceof KeyboardEvent && !["ArrowDown", "PageDown", "End", " "].includes(evento.key)) return;
      if (evento.target instanceof Element && evento.target.closest("dialog,input,textarea,[data-privacidade]")) return;
      if (Date.now() - ultima < 60000) return;
      ultima = Date.now();
      medir({ tipo: "rolagem" });
    }
    function ocultar() {
      if (document.hidden) enviarEventos();
    }
    document.addEventListener("click", clicar, true);
    document.addEventListener("wheel", rolar, { passive: true });
    document.addEventListener("touchmove", rolar, { passive: true });
    document.addEventListener("keydown", rolar);
    document.addEventListener("visibilitychange", ocultar);
    window.addEventListener("pagehide", enviarEventos);
    return () => {
      clearTimeout(pagina);
      document.removeEventListener("click", clicar, true);
      document.removeEventListener("wheel", rolar);
      document.removeEventListener("touchmove", rolar);
      document.removeEventListener("keydown", rolar);
      document.removeEventListener("visibilitychange", ocultar);
      window.removeEventListener("pagehide", enviarEventos);
      enviarEventos();
    };
  }, [opcao, caminho]);

  function escolher(aceitar: boolean) {
    dialogo.current?.close();
    definirPreferencia(aceitar);
  }
  const botoes = (
    <div className="escolha-medicao">
      <button type="button" onClick={() => escolher(false)}>Recusar</button>
      <button type="button" onClick={() => escolher(true)}>Aceitar</button>
    </div>
  );
  return (
    <>
      <button data-privacidade type="button" className="min-h-11 text-left underline decoration-massa/60 underline-offset-4"
        onClick={() => dialogo.current?.showModal()}>Privacidade</button>
      {opcao === "pendente" && createPortal(
        <aside aria-label="Preferências de privacidade" data-privacidade className="aviso-medicao">
          <div className="miolo">
            <button type="button" className="detalhes-medicao" aria-haspopup="dialog" onClick={() => dialogo.current?.showModal()}>
              Usamos cookies e tecnologias semelhantes para entender como você navega e melhorar sua experiência na nossa loja.{" "}
              <span className="whitespace-nowrap underline underline-offset-2">Saiba mais</span>
            </button>
            {botoes}
          </div>
        </aside>, document.body)}
      <dialog ref={dialogo} data-privacidade aria-labelledby="privacidade-titulo" className="privacidade">
        <h2 id="privacidade-titulo">Privacidade</h2>
        <p>Se você aceitar, guardamos um código aleatório neste navegador por 90 dias para saber quantas pessoas voltam à loja.</p>
        <p>Medimos páginas, rolagem, cliques, itens adicionados e a origem da visita. Vinculamos o pedido ao acesso para avaliar as campanhas. Nome, telefone e mensagens ficam fora das métricas.</p>
        <p>A limpeza dos registros de visita começa após 13 meses. Recusar interrompe a medição e remove o código deste navegador. Você pode mudar de ideia em Privacidade, no rodapé. O pedido funciona com qualquer escolha.</p>
        {opcao === "indisponivel" ? <p>Medição desativada neste navegador.</p> : <>
          {opcao !== "pendente" && <strong>Medição {opcao === "permitido" ? "ativada" : "desativada"}</strong>}
          {botoes}
        </>}
        <button type="button" className="detalhes-medicao" onClick={() => dialogo.current?.close()}>Fechar</button>
      </dialog>
    </>
  );
}
