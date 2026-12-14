"use client";

import Image from "next/image";
import { FotoAmpliavel } from "@/components/FotoAmpliavel";
import { useEffect, useState } from "react";

const FOTOS = [
  { arquivo: "cookietone-ninho-inteiro-original.webp", descricao: "Ninho com Nutella inteiro" },
  { arquivo: "cookietone-aberto-original.webp", descricao: "Recheio de Ninho com Nutella" },
  { arquivo: "cookietone-kinder-inteiro-original.webp", descricao: "Kinder inteiro" },
  { arquivo: "cookietone-kinder-aberto-original.webp", descricao: "Recheio de Kinder" },
];

export function GaleriaCookietones() {
  const [foto, setFoto] = useState(0);
  const [reproduzir, setReproduzir] = useState(false);
  const [pausaTemporaria, setPausaTemporaria] = useState(false);

  useEffect(() => {
    const movimento = window.matchMedia("(prefers-reduced-motion: reduce)");
    function sincronizar() {
      setReproduzir(!movimento.matches);
    }
    sincronizar();
    movimento.addEventListener("change", sincronizar);
    return () => movimento.removeEventListener("change", sincronizar);
  }, []);

  useEffect(() => {
    if (!reproduzir || pausaTemporaria) return;
    const timer = window.setInterval(() => setFoto((atual) => (atual + 1) % FOTOS.length), 4600);
    return () => window.clearInterval(timer);
  }, [reproduzir, pausaTemporaria]);

  function mudar(delta: number) {
    setReproduzir(false);
    setFoto((atual) => (atual + delta + FOTOS.length) % FOTOS.length);
  }

  return (
    <div className="galeria-cookietones" role="region" aria-roledescription="carrossel" aria-label="Fotos dos Cookietones"
      onMouseEnter={() => setPausaTemporaria(true)} onMouseLeave={() => setPausaTemporaria(false)}
      onFocusCapture={(evento) => { if (!evento.target.classList.contains("galeria-cookietones-pausa")) setReproduzir(false); }}>
      <FotoAmpliavel src={`/natal/${FOTOS[foto].arquivo}`} nome={FOTOS[foto].descricao} largura={960} altura={1280}
        aoAbrir={() => setReproduzir(false)} anterior={() => mudar(-1)} proxima={() => mudar(1)}>
        <span className="galeria-cookietones-fotos">
        {FOTOS.map(({ arquivo, descricao }, i) => (
          <Image key={arquivo} src={`/natal/${arquivo}`} width={960} height={1280}
            sizes="(min-width: 1080px) 23vw, (min-width: 620px) 44vw, 92vw" alt={descricao}
            className={i === foto ? "foto-ativa" : undefined} aria-hidden={i !== foto} />
        ))}
        </span>
      </FotoAmpliavel>
      <div className="galeria-cookietones-controles">
        <div className="galeria-cookietones-botoes">
          <button type="button" aria-label="Foto anterior" onClick={() => mudar(-1)}>‹</button>
          <button type="button" aria-label="Próxima foto" onClick={() => mudar(1)}>›</button>
        </div>
        <p aria-live={reproduzir ? "off" : "polite"}>{FOTOS[foto].descricao} <span>{foto + 1}/{FOTOS.length}</span></p>
        <button className="galeria-cookietones-pausa" type="button"
          onClick={() => setReproduzir((atual) => !atual)}>{reproduzir ? "Pausar" : "Reproduzir"}</button>
      </div>
    </div>
  );
}
