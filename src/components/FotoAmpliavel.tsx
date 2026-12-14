"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  src: string;
  nome: string;
  largura: number;
  altura: number;
  children: ReactNode;
  aoAbrir?: () => void;
  anterior?: () => void;
  proxima?: () => void;
};

export function FotoAmpliavel({ src, nome, largura, altura, children, aoAbrir, anterior, proxima }: Props) {
  const [aberta, setAberta] = useState(false);
  const janela = useRef<HTMLDialogElement>(null);
  const gatilho = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = janela.current;
    if (!aberta || !dialog) return;
    const overflow = document.body.style.overflow;
    const origem = gatilho.current;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      origem?.focus({ preventScroll: true });
    };
  }, [aberta]);

  return (
    <>
      <button ref={gatilho} className="foto-ampliavel" type="button" aria-haspopup="dialog" aria-label={`Ampliar foto: ${nome}`}
        onClick={() => { aoAbrir?.(); setAberta(true); }}>
        {children}
        <span className="foto-ampliavel-icone" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="10" cy="10" r="6" /><path d="m14.5 14.5 5 5M7 10h6m-3-3v6" />
          </svg>
        </span>
      </button>
      <dialog ref={janela} className="foto-dialogo" aria-label={`Foto ampliada: ${nome}`}
        onCancel={() => setAberta(false)}
        onClick={(evento) => { if (evento.target === evento.currentTarget) setAberta(false); }}
        onKeyDown={(evento) => {
          if (evento.key === "ArrowLeft" && anterior) { evento.preventDefault(); anterior(); }
          if (evento.key === "ArrowRight" && proxima) { evento.preventDefault(); proxima(); }
        }}>
        <div className="foto-dialogo-miolo">
          <div className="foto-dialogo-cabecalho">
            <p aria-live="polite">{nome}</p>
            <button type="button" aria-label="Fechar foto ampliada" onClick={() => setAberta(false)}>Fechar <span aria-hidden="true">×</span></button>
          </div>
          {aberta && (
            <div className="foto-dialogo-quadro">
              <Image src={src} alt={nome} width={largura} height={altura} sizes="(min-width: 1000px) 900px, 95vw" />
            </div>
          )}
          {(anterior || proxima) && <div className="foto-dialogo-controles">
            <button type="button" onClick={anterior}>‹ Foto anterior</button>
            <button type="button" onClick={proxima}>Próxima foto ›</button>
          </div>}
        </div>
      </dialog>
    </>
  );
}
