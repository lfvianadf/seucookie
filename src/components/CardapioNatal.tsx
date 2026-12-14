import Image from "next/image";
import { GaleriaCookietones } from "@/components/GaleriaCookietones";
import { ComprarCaixaNatal, ComprarCartaoNatal, ComprarCookietone, ComprarPoteNatal } from "@/components/CompraNatal";
import { TornEdge } from "@/components/TornEdge";

export function CardapioNatal() {
  return (
    <section className="relative secao natal" id="natal" aria-labelledby="titulo-natal">
      <TornEdge cor="var(--vinho-natal)" />
      <div className="miolo">
        <h2 id="titulo-natal" className="titulo-grande">Encomendas de Natal</h2>
        <p className="natal-prazo">
          Peça com <strong>pelo menos 24 horas de antecedência</strong> e combine a entrega com a gente ao finalizar o carrinho pelo WhatsApp.
        </p>

        <div className="natal-grade">
          <article className="natal-produto">
            <GaleriaCookietones />
            <div className="natal-descricao">
              <h3>Cookietones</h3>
              <dl>
                <dt>Ninho com Nutella</dt>
                <dd>Massa do nosso cookie tradicional, recheada com brigadeiro de Ninho e Nutella.</dd>
                <dt>Kinder</dt>
                <dd>Massa Chocoduo recheada com creme de Kinder Crispy.</dd>
              </dl>
              <ComprarCookietone />
            </div>
          </article>

          <article className="natal-produto">
            <Image src="/natal/caixa-natalina.webp" width={900} height={578} alt="Caixa vermelha de Natal aberta com seis cookies sortidos" sizes="(min-width: 768px) 46vw, 92vw" />
            <div className="natal-descricao">
              <h3>Caixa natalina</h3>
              <p>6 cookies de 50 g à sua escolha entre Nutella, Kinder e Red Galak.</p>
              <ComprarCaixaNatal />
            </div>
          </article>

          <article className="natal-produto natal-cartao natal-pote">
            <div className="natal-pote-foto">
              <Image src="/natal/pote-natalino.webp" width={585} height={715} alt="Pote de vidro personalizado do Seu Cookie, aberto com mini cookies e com a tampa natalina" sizes="(min-width: 768px) 28vw, 78vw" />
            </div>
            <div className="natal-descricao">
              <h3>Pote natalino</h3>
              <p>35 mini cookies em um pote de vidro personalizado.</p>
              <ComprarPoteNatal />
            </div>
          </article>

          <article className="natal-produto natal-cartao">
            <div className="natal-cartao-foto">
              <Image src="/natal/cartao-natalino.webp" width={900} height={661} alt="Cartão de Natal do Seu Cookie, com um cookie embalado à esquerda e espaço para a dedicatória à direita" sizes="(min-width: 768px) 42vw, 92vw" />
            </div>
            <div className="natal-descricao">
              <h3>Cartão natalino</h3>
              <p>Um cartão com dedicatória, acompanhado de um cookie de 50 g. A dedicatória é combinada pelo WhatsApp.</p>
              <ComprarCartaoNatal />
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
