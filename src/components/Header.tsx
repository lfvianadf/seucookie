"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BotaoCarrinho } from "./BotaoCarrinho";
import { TracoManuscrito } from "./TracoManuscrito";

const secoes = [
  { id: "cardapio", nome: "Cardápio" },
  { id: "combos", nome: "Caixas" },
  { id: "encomendas", nome: "Encomendas" },
];

export function Header({ temCombos = true, naLoja = false }: { temCombos?: boolean; naLoja?: boolean }) {
  const inicio = naLoja ? "" : "/";
  const [ativa, setAtiva] = useState<string>();

  useEffect(() => {
    if (!naLoja) return;
    const destinos = Array.from(document.querySelectorAll<HTMLElement>(".loja > section[id]"));
    function atualizar() {
      const linha = Math.max(96, window.innerHeight / 3);
      const fim = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      const atual = fim ? undefined : destinos.find((secao) => {
        const { top, bottom } = secao.getBoundingClientRect();
        return top <= linha && bottom > linha;
      });
      setAtiva(atual?.id);
    }
    atualizar();
    window.addEventListener("scroll", atualizar, { passive: true });
    window.addEventListener("resize", atualizar);
    return () => {
      window.removeEventListener("scroll", atualizar);
      window.removeEventListener("resize", atualizar);
    };
  }, [naLoja, temCombos]);

  return (
    <header className="cabecalho nav">
      <div className="miolo flex items-center justify-between gap-3">
        <Link href="/" aria-label="Seu Cookie, início">
          <Image src="/marca/logo-bege.webp" alt="Seu Cookie" width={90} height={72} priority className="logo-cabecalho" />
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-3 font-bold sm:gap-8">
          {secoes.map(({ id, nome }) => (id !== "combos" || temCombos) && (
            <a key={id} href={`${inicio}#${id}`} aria-current={ativa === id ? "location" : undefined}>
              {nome}
              <TracoManuscrito />
            </a>
          ))}
          <BotaoCarrinho />
        </nav>
      </div>
    </header>
  );
}
