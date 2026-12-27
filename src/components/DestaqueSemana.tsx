"use client";

import Image from "next/image";
import { useState } from "react";
import { adesivoDoSabor } from "@/lib/adesivos";
import type { Receita } from "@/lib/site";
import { FotoProduto } from "./FotoProduto";
import { SeletorQuantidadeSabor } from "./SeletorQuantidadeSabor";

export function DestaqueSemana({ sabor }: { sabor: Receita }) {
  const [erroFoto, setErroFoto] = useState<string>();
  const foto = sabor.foto !== erroFoto ? sabor.foto : undefined;

  return (
    <section className="hero destaque" aria-labelledby="sabor-da-semana" data-enter>
      <div className="miolo wrap">
        <div className="hero-text destaque-titulo">
          {sabor.numero !== "—" && (
            <p className="destaque-chamada">
              receita nº{" "}
              <span>
                {sabor.numero}
                <svg aria-hidden="true" viewBox="0 0 60 44" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.6">
                  <path d="M39 3C25 1 5 9 3 23S16 43 33 40C49 37 59 27 56 16S34 0 17 9" />
                </svg>
              </span>
            </p>
          )}
          <h1 id="sabor-da-semana" data-longo={/\S{9}/.test(sabor.nome) || undefined}>
            <span className="sr-only">Cookie de </span>{sabor.nome}
          </h1>
        </div>
        <div className="destaque-prato hero__art">
          <Image src="/marca/prato.webp" alt="" width={1254} height={1254} priority sizes="(max-width: 700px) 92vw, (max-width: 1200px) 50vw, 640px" />
          <div className="destaque-cookie">
            <FotoProduto
              src={foto || adesivoDoSabor(sabor.nome) || "/marca/logo.webp"}
              alt={foto ? `Cookie de ${sabor.nome}` : ""}
              destaque
              sizes="(max-width: 700px) 65vw, (max-width: 1200px) 36vw, 460px"
              onError={foto ? () => setErroFoto(foto) : undefined}
            />
          </div>
          <svg className="destaque-nota" viewBox="0 0 500 500" role="img" aria-label="Destaque da semana">
            <defs>
              <path id="arco-destaque" d="M245 24a224 224 0 0 1 224 224" />
            </defs>
            <text textAnchor="middle">
              <textPath href="#arco-destaque" startOffset="43%">destaque da semana</textPath>
            </text>
          </svg>
        </div>
        <div className="destaque-pedido">
          <p className="destaque-descricao">
            {sabor.ingredientes || "Cookie feito à mão em Natal, RN."}
          </p>
          <div className="destaque-compra">
            <SeletorQuantidadeSabor sabor={sabor} destaque />
          </div>
          <a className="destaque-link" href="#cardapio">
            <span>Ver outros sabores</span> <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
    </section>
  );
}
