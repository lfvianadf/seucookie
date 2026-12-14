import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TornEdge } from "@/components/TornEdge";
import { CardapioNatal } from "@/components/CardapioNatal";
import { CarrosselEncomendas } from "@/components/CarrosselEncomendas";
import { CardapioSabores } from "@/components/CardapioSabores";
import { SeletorBox } from "@/components/SeletorBox";
import { buscarCardapio } from "@/lib/produtos";
import { agruparPorCapitulo, linkWhatsapp } from "@/lib/site";

export const revalidate = 60;

const TITULO = "Cookies artesanais em Natal (RN)";
const DESCRICAO =
  "Seu Cookie: cookies artesanais e recheados em Natal (RN). Confira o cardápio, monte sua caixa e peça pelo WhatsApp. Entrega e retirada a combinar.";

export const metadata: Metadata = {
  title: { absolute: `${TITULO} — seu cookie` },
  description: DESCRICAO,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    url: "/",
    title: `${TITULO} — seu cookie`,
    description: DESCRICAO,
  },
  twitter: {
    title: `${TITULO} — seu cookie`,
    description: DESCRICAO,
  },
};

export default async function CardapioPage() {
  const { sabores, caixa, saboresDaCaixa } = await buscarCardapio();
  const capitulos = agruparPorCapitulo(sabores);

  return (
    <>
      <Header natal />
      <main className="loja">
        <section className="abertura abertura-natal">
          <input className="sr-only neve-natal-pausa" type="checkbox" id="pausar-neve-natal" />
          <div className="neve-natal" aria-hidden="true">
            {[4, 9, 16, 23, 29, 34, 39, 47, 52, 57, 63, 68, 75, 81, 87, 94].map((x, i) => (
              <span key={x} style={{ left: `${x}%`, animationDelay: `-${(i * 0.89) % 12}s`, animationDuration: `${9 + i % 4 * 2}s`, width: i % 3 === 0 ? 4 : 2, height: i % 3 === 0 ? 4 : 2 }} />
            ))}
          </div>
          <div className="miolo abertura-natal-miolo">
            <div className="abertura-texto">
              <p className="rubrica">Da nossa fornada, com carinho</p>
              <h1>Natal do<br />Seu Cookie</h1>
              <p>Cookietones recheados, caixas de cookies e cartões com dedicatória. Feitos à mão em Natal, RN.</p>
              <a className="botao-principal" href="#natal">Ver cardápio de Natal <span aria-hidden="true">↓</span></a>
              <div className="natal-acoes-secundarias">
                <a className="link-claro natal-atalho" href="#cardapio">Ver cardápio de sempre</a>
                <label className="neve-natal-controle" htmlFor="pausar-neve-natal">Pausar neve</label>
              </div>
            </div>
            <Image className="abertura-natal-foto" src="/natal/cookietones.webp" width={960} height={1280} alt="Cookietones de Ninho com Nutella e Kinder na mesa de Natal" sizes="(min-width: 768px) 48vw, 90vw" priority />
          </div>
        </section>

        <CardapioNatal />

        <section className="relative bg-papel secao" id="cardapio">
          <div className="miolo">
            <div className="titulo-secao"><h2>O cardápio</h2><span aria-hidden="true" /></div>
            {capitulos.map((capitulo) => (
              <section className="capitulo" key={capitulo.titulo} aria-label={capitulo.titulo}>
                <h3 className="rubrica">{capitulo.titulo}</h3>
                <CardapioSabores sabores={capitulo.receitas} />
              </section>
            ))}
          </div>
        </section>

        <section id="combos" className="relative secao combos">
          <TornEdge cor="var(--papel)" />
          <div className="miolo">
            <p className="rubrica">Combos{caixa.numero !== "—" && ` · nº ${caixa.numero}`}</p>
            <h2 className="titulo-grande">Monte sua caixa</h2>
            <h3 className="mt-3 font-bold">{caixa.nome}</h3>
            <p className="mb-7">{caixa.ingredientes}{caixa.peso && ` · ${caixa.peso}`}</p>
            <SeletorBox caixa={caixa} sabores={saboresDaCaixa} />
          </div>
        </section>

        <section id="encomendas" className="relative encomendas" aria-labelledby="titulo-encomendas">
          <TornEdge cor="var(--massa)" />
          <div className="miolo encomendas-grade">
            <div className="encomendas-apresentacao">
              <div>
                <h2 id="titulo-encomendas" className="titulo-grande">Encomendas de cookies</h2>
                <p>Aceitamos encomendas para aniversários, empresas, presentes e confraternizações. Fale com a gente para combinar a data, a quantidade, os sabores e a embalagem.</p>
              </div>
              <a className="link-claro" href={linkWhatsapp("Oi! Gostaria de um orçamento para uma encomenda de cookies.")}>
                Pedir orçamento no WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </div>
            <CarrosselEncomendas />
          </div>
        </section>
        <section className="relative bg-papel secao perguntas">
          <TornEdge cor="var(--berinjela)" />
          <div className="miolo">
            <h2 className="font-titulo text-2xl text-berinjela">
              como pedir seu cookie em Natal
            </h2>
            <dl className="mt-6 space-y-6 font-corpo">
              <div>
                <dt className="font-bold">Como comprar?</dt>
                <dd className="mt-1 text-ameixa">
                  Adicione os cookies ou a caixa ao carrinho e envie o pedido
                  pelo WhatsApp. O pagamento é combinado na conversa.
                </dd>
              </div>
              <div>
                <dt className="font-bold">Tem entrega e retirada em Natal?</dt>
                <dd className="mt-1 text-ameixa">
                  Sim. Combine pelo WhatsApp a retirada em Natal ou a entrega
                  na região, confirmando seu endereço, taxa e horário.
                </dd>
              </div>
              <div>
                <dt className="font-bold">Posso encomendar para festas e presentes?</dt>
                <dd className="mt-1 text-ameixa">
                  Sim. Fale com a gente pelo WhatsApp para combinar quantidades,
                  sabores e a data da sua encomenda.
                </dd>
              </div>
            </dl>
          </div>
        </section>
      </main>
      <Footer corAnterior="var(--papel)" />
    </>
  );
}
