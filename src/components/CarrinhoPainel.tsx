"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ContadorQuantidade } from "./ContadorQuantidade";
import { useCarrinho } from "@/context/CarrinhoContext";
import { criarPedido } from "@/lib/pedidos";
import { formatarPreco, linkWhatsapp, montarMensagemPedido } from "@/lib/site";

const campo = "mt-1 block min-h-11 w-full rounded-sm border border-berinjela/40 bg-papel px-3 py-2 text-base font-normal";
const CHAVE_ENVIO = "seucookie:envio";

export function CarrinhoPainel() {
  const {
    itens,
    aberto,
    fecharCarrinho,
    removerItem,
    alterarQuantidade,
    limparCarrinho,
    total,
  } = useCarrinho();

  const painel = useRef<HTMLDialogElement>(null);
  const tentativa = useRef("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [recibo, setRecibo] = useState<{ numero: string; link: string } | null>(null);

  useEffect(() => {
    if (!aberto || !painel.current) return;
    const dialog = painel.current;
    const origem = document.activeElement;
    const overflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (origem instanceof HTMLElement) origem.focus({ preventScroll: true });
    };
  }, [aberto]);

  if (!aberto) return null;

  function fechar() {
    if (enviando) return;
    setErro("");
    setRecibo(null);
    fecharCarrinho();
  }

  async function finalizar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (enviando || !itens.length) return;
    const dados = new FormData(event.currentTarget);
    const nome = String(dados.get("nome")).trim();
    const telefone = String(dados.get("telefone")).replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
    const contato = event.currentTarget.elements.namedItem("telefone") as HTMLInputElement;
    if (!/^[1-9]\d{9,10}$/.test(telefone)) {
      contato.setCustomValidity("Informe seu WhatsApp com DDD.");
      contato.reportValidity();
      return;
    }

    setEnviando(true);
    setErro("");
    try {
      // Só a chave aleatória persiste. Reenviar o mesmo carrinho reaproveita o pedido.
      tentativa.current ||= crypto.randomUUID();
      try {
        tentativa.current = localStorage.getItem(CHAVE_ENVIO) || tentativa.current;
        localStorage.setItem(CHAVE_ENVIO, tentativa.current);
      } catch { /* armazenamento bloqueado: mantém a chave em memória */ }
      const resultado = await criarPedido({ chave: tentativa.current, nome, telefone, itens });
      if (resultado.erro !== undefined) {
        setErro(resultado.erro);
        return;
      }
      const link = linkWhatsapp(montarMensagemPedido(itens, total, resultado.pedidoId));
      setRecibo({ numero: resultado.pedidoId.slice(0, 8), link });
      tentativa.current = "";
      try { localStorage.removeItem(CHAVE_ENVIO); } catch { /* sem armazenamento */ }
      limparCarrinho();
      try { window.open(link, "_blank", "noopener,noreferrer"); } catch { /* o recibo também tem o link */ }
    } catch {
      setErro("Não conseguimos confirmar seu pedido. Confira a conexão e tente de novo. Mantivemos os itens no carrinho.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <dialog ref={painel} aria-label="Seu pedido" className="painel-pedido"
      onCancel={(event) => { event.preventDefault(); fechar(); }} onClick={(event) => {
        if (event.target === event.currentTarget) fechar();
      }}>
      <form className="flex h-full flex-col bg-papel" onSubmit={finalizar} aria-busy={enviando}
        onChange={() => setErro("")}>
        <div className="flex items-center justify-between border-b border-berinjela/15 px-6 py-5">
          <h2 className="font-titulo text-3xl text-berinjela">Seu pedido</h2>
          <button
            type="button"
            onClick={fechar}
            disabled={enviando}
            aria-label="Fechar carrinho"
            className="-mr-2 -my-2 px-2 py-2 font-corpo text-sm font-bold text-ameixa"
          >
            fechar
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {recibo ? (
            <div role="status">
              <p className="font-titulo text-2xl">Pedido #{recibo.numero} recebido!</p>
              <p className="mt-2 text-ameixa">Envie a mensagem no WhatsApp para combinar pagamento e entrega ou retirada.</p>
              <a className="botao-principal mt-5 w-full justify-center" href={recibo.link} target="_blank" rel="noopener noreferrer" autoFocus>
                Abrir WhatsApp
              </a>
            </div>
          ) : itens.length === 0 ? (
            <p className="font-corpo text-ameixa">
              o caderno tá aberto, mas o pedido ainda não. escolhe um sabor aí.
            </p>
          ) : (
            <fieldset disabled={enviando} className="min-w-0">
              <ul className="divide-y divide-berinjela/15">
                {itens.map((item) => (
                  <li key={item.id} className="py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-titulo text-lg text-berinjela">
                          {item.nome}
                        </p>
                        {item.composicao ? (
                          <p className="mt-0.5 font-corpo text-xs text-ameixa">
                            {item.composicao
                              .map((c) => `${c.quantidade}x ${c.nome}`)
                              .join(", ")}
                          </p>
                        ) : (
                          item.peso && (
                            <p className="mt-0.5 font-corpo text-xs text-ameixa">
                              {item.peso}
                            </p>
                          )
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => { setErro(""); removerItem(item.id); }}
                        aria-label={`Remover ${item.nome} do carrinho`}
                        className="shrink-0 px-1 py-1 font-corpo text-xs font-bold text-ameixa underline underline-offset-2"
                      >
                        remover
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-3 rounded-sm border border-berinjela/25">
                        <button
                          type="button"
                          onClick={() => { setErro(""); alterarQuantidade(item.id, -1); }}
                          aria-label={`Diminuir quantidade de ${item.nome}`}
                          className="px-3 py-1 font-corpo text-lg font-bold text-berinjela"
                        >
                          −
                        </button>
                        <ContadorQuantidade valor={item.quantidade} className="min-w-4 text-center font-corpo text-sm font-bold text-berinjela" />
                        <button
                          type="button"
                          onClick={() => { setErro(""); alterarQuantidade(item.id, 1); }}
                          aria-label={`Aumentar quantidade de ${item.nome}`}
                          className="px-3 py-1 font-corpo text-lg font-bold text-berinjela"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-corpo text-sm font-bold text-berinjela">
                        {formatarPreco(item.preco * item.quantidade)}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="space-y-4 border-t border-berinjela/15 pt-5 text-sm font-bold">
                <label className="block">
                  Seu nome
                  <input className={campo} name="nome" autoComplete="name" maxLength={100} required
                    pattern=".*\S.*" title="Informe seu nome" />
                </label>
                <label className="block">
                  WhatsApp com DDD
                  <input className={campo} name="telefone" type="tel" autoComplete="tel" inputMode="tel"
                    maxLength={22} required pattern="[0-9+\(\) .\-]+" placeholder="(84) 99999-9999"
                    onInput={(event) => event.currentTarget.setCustomValidity("")} />
                </label>
              </div>
            </fieldset>
          )}
        </div>

        {itens.length > 0 && (
          <div className="border-t border-berinjela/15 px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="font-corpo text-ameixa">total</span>
              <span className="font-titulo text-2xl text-berinjela">
                {formatarPreco(total)}
              </span>
            </div>
            {erro ? (
              <p role="alert" className="mt-2 text-sm font-bold">{erro}</p>
            ) : (
              <p className="mt-2 text-sm text-ameixa">Vamos abrir o WhatsApp para combinar o pagamento e a entrega ou retirada.</p>
            )}
            <button
              type="submit"
              disabled={enviando}
              className="botao-principal mt-4 w-full justify-center"
            >
              {enviando ? "Registrando pedido…" : "Confirmar pedido"}
            </button>
            {erro && (
              <a className="mt-2 flex min-h-11 items-center justify-center text-sm font-bold underline" target="_blank"
                rel="noopener noreferrer" href={linkWhatsapp(montarMensagemPedido(itens, total))}>
                Pedir ajuda no WhatsApp
              </a>
            )}
          </div>
        )}
      </form>
    </dialog>
  );
}
