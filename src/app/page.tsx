import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { TornEdge } from "@/components/TornEdge";
import { Fita } from "@/components/Fita";
import { DestaqueSemana } from "@/components/DestaqueSemana";
import { CarrosselEncomendas } from "@/components/CarrosselEncomendas";
import { CardapioSabores } from "@/components/CardapioSabores";
import { SeletorBox } from "@/components/SeletorBox";
import { buscarCardapio, buscarDestaqueFixo } from "@/lib/produtos";
import { agruparPorCapitulo, destaqueDaSemana, formatarPreco, linkWhatsapp, rodizioDaSemana } from "@/lib/site";

// O controle “No site” do CRM vale já no próximo carregamento.
export const revalidate = 0;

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
  const [{ sabores, caixas }, fixo] = await Promise.all([
    buscarCardapio(),
    buscarDestaqueFixo(),
  ]);
  const caixa = caixas.find(({ caixa }) => !caixa.status && caixa.produtoId !== "natal-caixa")?.caixa;
  const rodizio = rodizioDaSemana(sabores);
  // A venda de outro sabor não troca o destaque. Só o ID fica guardado, nunca o preço ou o estoque.
  const idDaSemana = rodizio.automatico && await unstable_cache(
    async () => rodizio.automatico?.produtoId,
    ["destaque", String(rodizio.semana)],
    { revalidate: 7 * 24 * 60 * 60 },
  )();
  const destaque = destaqueDaSemana(rodizio, fixo, idDaSemana);
  const capitulos = agruparPorCapitulo(sabores);

  return (
    <>
      <a className="atalho-cardapio" href="#cardapio">Ir direto ao cardápio</a>
      <Header temCombos={caixas.length > 0} />
      <main className="loja">
        {destaque ? <DestaqueSemana sabor={destaque} /> : (
          <section className="abertura">
            <div className="estampa-abertura" aria-hidden="true" />
            <div className="miolo">
              <div className="abertura-texto">
                <p className="rubrica">Feitos à mão em Natal, RN</p>
                <h1>{!caixa ? <>Cookies da<br />casa</> : <>Sua caixa,<br />seus sabores</>}</h1>
                {!caixa ? (
                  <p>Confira os cookies disponíveis na fornada de hoje.</p>
                ) : (
                  <p>
                    {caixa.qtdCookiesBox ? `Escolha ${caixa.qtdCookiesBox} cookies` : "Escolha seus cookies"} e misture os sabores ou repita o seu favorito.
                    {caixa.produtoId && caixa.preco > 0 && <strong className="block mt-2 text-xl">A partir de {formatarPreco(caixa.preco)}</strong>}
                  </p>
                )}
                <a className="botao-principal" href={!caixa ? "#cardapio" : "#combos"}>
                  {!caixa ? "Ver cardápio" : "Montar minha caixa"} <span aria-hidden="true">↓</span>
                </a>
              </div>
              <div className="abertura-caixa">
                <Image src="/marca/caixa-vinho.webp" width={1250} height={938} sizes="(max-width: 700px) 80vw, 42vw" priority alt="Caixa de cookies do Seu Cookie com alça e estampa de cookies" />
                <Fita className="-top-3 left-1/2 -translate-x-1/2" />
              </div>
            </div>
          </section>
        )}

        <section className="relative bg-papel secao" id="cardapio">
          <TornEdge cor={destaque ? "var(--massa)" : "var(--berinjela)"} />
          <div className="miolo">
            <div className="titulo-secao"><h2>O cardápio</h2><span aria-hidden="true" /></div>
            {!capitulos.length && !caixas.length && (
              <p className="mt-6">
                O cardápio está indisponível no momento.{" "}
                <a className="underline underline-offset-4" href={linkWhatsapp("Oi! Quais cookies estão disponíveis hoje?")}>
                  Consultar sabores pelo WhatsApp
                </a>
              </p>
            )}
            {!capitulos.length && caixas.length > 0 && <a className="link-claro" href="#combos">Ver caixas disponíveis ↓</a>}
            {capitulos.map((capitulo) => (
              <section className="capitulo" key={capitulo.titulo} aria-label={capitulo.titulo}>
                <h3 className="rubrica">{capitulo.titulo}</h3>
                <CardapioSabores sabores={capitulo.receitas} />
              </section>
            ))}
          </div>
        </section>

        {caixas.length > 0 && (
          <section id="combos" className="relative secao combos">
            <TornEdge cor="var(--papel)" />
            <div className="miolo">
              <p className="rubrica">Combos{caixas.length === 1 && caixas[0].caixa.numero !== "—" && ` · nº ${caixas[0].caixa.numero}`}</p>
              <h2 className="titulo-grande">Monte sua caixa</h2>
              {caixas.map(({ caixa, sabores }) => (
                <section key={caixa.produtoId} className="mt-3 [&+section]:mt-12">
                  <h3 className="font-bold">{caixa.nome}{caixas.length > 1 && caixa.numero !== "—" && ` · nº ${caixa.numero}`}</h3>
                  {caixa.ingredientes && <p>{caixa.ingredientes}</p>}
                  <SeletorBox caixa={caixa} sabores={sabores} />
                </section>
              ))}
            </div>
          </section>
        )}

        <section id="encomendas" className="relative encomendas" aria-labelledby="titulo-encomendas">
          <TornEdge cor={caixas.length ? "var(--massa)" : "var(--papel)"} />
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
                  Escolha os cookies, informe seu nome e WhatsApp e confirme o pedido no carrinho.
                  Na conversa, combine o pagamento e a entrega ou retirada.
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
