"use client";

import Image from "next/image";
import { useState } from "react";
import { adesivoDoSabor } from "@/lib/adesivos";
import type { Receita } from "@/lib/site";
import { SeletorQuantidadeSabor } from "./SeletorQuantidadeSabor";

// Os recortes acompanham o arquivo original, nunca o número da receita (que pode se repetir).
const fotos: Record<string, { chamada: string; contorno: string; ajuste?: string }> = {
  "aa052380-39f1-4d02-966f-84ab69fe3aea.jpeg": {
    chamada: "A gente recheia a massa de baunilha com Nutella e ainda põe um pouco por cima.",
    contorno: "M14 353 Q22 285 85 233 L94 215 L130 193 Q183 163 221 151 Q268 125 331 154 L363 173 L386 175 Q437 193 462 239 L498 276 Q534 332 530 389 L508 451 L494 460 L482 478 L463 491 Q436 544 396 576 L360 590 Q303 619 228 596 L174 593 Q115 580 62 522 L38 496 Q9 452 14 353Z",
  },
  "9ab334cd-cb7c-4e96-b815-f7ce061df3b3.jpeg": {
    chamada: "Chocolate branco e leite Ninho na massa, creme de Galak no recheio.",
    contorno: "M41 315 Q41 276 58 251 Q85 202 125 160 Q166 114 225 102 Q280 93 370 100 Q413 104 437 141 Q460 136 470 166 Q496 201 494 227 L505 272 Q521 332 502 424 Q475 488 428 523 Q381 561 297 567 Q284 580 265 576 Q198 570 155 550 L140 530 L138 520 L122 523 Q86 488 65 425 Q44 354 41 315Z",
    ajuste: "-1.5% 4.5%",
  },
  "6fa87dad-5a5b-4769-a051-6266aab1ad8f.jpeg": {
    chamada: "Canela e chocolate branco na massa. Doce de leite no meio e por cima.",
    contorno: "M23 381 Q25 326 39 305 Q54 249 81 236 Q77 217 109 188 Q139 158 194 155 L270 139 Q312 136 357 155 L370 157 Q426 189 452 221 Q492 260 499 302 Q519 390 496 431 L477 471 Q450 526 407 547 L365 571 Q319 604 243 595 L225 592 L201 596 Q124 580 81 521 Q49 473 34 425Z",
  },
  "cb2422af-729d-474b-8a78-386c4829c72c.jpeg": {
    chamada: "Massa de chocoduo com Kinder Bueno no recheio e um pedaço da barrinha por cima.",
    contorno: "M18 352 Q23 299 49 254 C53 249 62 254 62 246 Q60 239 65 235 L109 196 Q134 160 158 159 Q177 139 214 131 L237 135 Q258 106 264 120 Q269 131 282 131 Q357 140 375 174 Q417 190 446 236 L469 260 Q522 318 520 337 L515 384 Q530 402 505 450 Q484 497 421 522 Q373 553 319 565 Q266 585 226 583 L181 576 Q147 558 114 542 L72 508 L58 483 Q39 454 38 428 Q19 396 18 352Z",
  },
  "19779446-b9c9-4017-8dfa-03ca2c1a6b3e.jpeg": {
    chamada: "Massa de duplo chocolate, recheio de Ovomaltine e pedacinhos de Ovomaltine Rocks.",
    contorno: "M33 340 Q42 246 121 176 Q154 138 218 125 Q248 112 273 122 L290 119 Q369 145 387 166 Q422 179 434 224 L451 250 L480 289 Q517 298 513 322 L504 360 L502 391 L485 438 Q467 502 411 553 Q340 611 266 609 L187 591 L145 570 Q111 560 91 524 L58 482 Q33 490 43 437 Q33 394 33 340Z",
  },
};

export function DestaqueSemana({ sabor }: { sabor: Receita }) {
  const [erroFoto, setErroFoto] = useState<string>();
  const foto = sabor.foto !== erroFoto && sabor.foto?.startsWith(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/`)
    ? sabor.foto : undefined;
  const arte = fotos[sabor.foto?.split("/").pop() ?? ""];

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
            {foto && arte && (
              <svg aria-hidden="true" width="0" height="0">
                <clipPath id="contorno-cookie" clipPathUnits="objectBoundingBox">
                  {/* A foto de 540 × 720 fica centralizada no quadrado de 540 × 540. */}
                  <path transform={`scale(${1 / 540}) translate(0 -90)`} d={arte.contorno} />
                </clipPath>
              </svg>
            )}
            <Image
              src={foto || adesivoDoSabor(sabor.nome) || "/marca/logo.webp"}
              alt={foto ? `Cookie de ${sabor.nome}` : ""}
              width={540} height={540} priority sizes="(max-width: 700px) 65vw, (max-width: 1200px) 36vw, 460px"
              className={foto ? "size-full object-cover" : "size-full object-contain"}
              style={{
                clipPath: foto ? (arte ? "url(#contorno-cookie)" : "circle(46%)") : undefined,
                translate: foto ? arte?.ajuste : undefined,
              }}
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
            {arte?.chamada || sabor.ingredientes || "Cookie feito à mão em Natal, RN."}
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
