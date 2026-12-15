import Image from "next/image";
import type { ReactNode } from "react";
import { FotoAmpliavel } from "@/components/FotoAmpliavel";
import { GaleriaCookietones } from "@/components/GaleriaCookietones";
import { ComprarCaixaNatal, ComprarCartaoNatal, ComprarCookietone, ComprarPoteNatal } from "@/components/CompraNatal";
import { TornEdge } from "@/components/TornEdge";
import { formatarPreco } from "@/lib/site";
import { PRECO_CAIXA_NATAL, PRECO_CARTAO_NATAL, PRECO_POTE_NATAL, TAMANHOS_COOKIETONE } from "@/lib/natal";

const TAMANHO_FOTO = "(min-width: 1080px) 23vw, (min-width: 620px) 44vw, 92vw";

function Opcoes({ acao, children }: { acao: string; children: ReactNode }) {
  return (
    <details className="natal-configurar">
      <summary><span>{acao}</span><span className="natal-acordeao-icone" aria-hidden="true" /></summary>
      <div className="natal-configurar-corpo">{children}</div>
    </details>
  );
}

export function CardapioNatal() {
  return (
    <section className="relative secao natal" id="natal" aria-labelledby="titulo-natal">
      <TornEdge cor="var(--vinho-natal)" />
      <div className="miolo">
        <header className="natal-cabecalho">
          <h2 id="titulo-natal" className="titulo-grande">Encomendas de Natal</h2>
          <div className="natal-prazo">
            <strong>Peça com pelo menos 24h de antecedência</strong>
            <p>Finalize pelo WhatsApp para combinar a entrega.</p>
          </div>
        </header>
        <div className="natal-grade">
          <article className="natal-produto">
            <GaleriaCookietones />
            <div className="natal-descricao">
              <h3>Cookietone</h3>
              <p>Ninho com Nutella ou Kinder. Escolha P ou G.</p>
              <p className="natal-preco">A partir de <strong>{formatarPreco(TAMANHOS_COOKIETONE.P)}</strong></p>
              <Opcoes acao="Escolher tamanho e sabor">
                <ComprarCookietone />
                <p className="natal-detalhes">Ninho com Nutella: massa tradicional com brigadeiro de Ninho e Nutella. Kinder: massa Chocoduo com creme de Kinder Crispy.</p>
              </Opcoes>
            </div>
          </article>

          <article className="natal-produto">
            <FotoAmpliavel src="/natal/caixa-natalina-foto-dez15.svg" largura={960} altura={1040} nome="Caixa natalina">
              <Image className="natal-vitrine-foto" src="/natal/caixa-natalina-foto-dez15.svg" width={960} height={1040} alt="" sizes={TAMANHO_FOTO} />
            </FotoAmpliavel>
            <p className="natal-foto-detalhe">Escolha os sabores</p>
            <div className="natal-descricao">
              <h3>Caixa natalina</h3>
              <p>6 cookies de 50 g. Misture Nutella, Kinder e Red Galak.</p>
              <p className="natal-preco"><strong>{formatarPreco(PRECO_CAIXA_NATAL)}</strong></p>
              <Opcoes acao="Montar minha caixa"><ComprarCaixaNatal /></Opcoes>
            </div>
          </article>

          <article className="natal-produto natal-pote">
            <FotoAmpliavel src="/natal/pote-natalino-vitrine.webp" largura={585} altura={715} nome="Pote natalino">
              <span className="natal-vitrine-foto">
                <Image src="/natal/pote-natalino-vitrine.webp" width={585} height={715} alt="" sizes={TAMANHO_FOTO} />
              </span>
            </FotoAmpliavel>
            <p className="natal-foto-detalhe">Pote de vidro personalizado</p>
            <div className="natal-descricao">
              <h3>Pote natalino</h3>
              <p>35 mini cookies num pote de vidro personalizado.</p>
              <p className="natal-preco"><strong>{formatarPreco(PRECO_POTE_NATAL)}</strong></p>
              <ComprarPoteNatal />
            </div>
          </article>

          <article className="natal-produto natal-cartao">
            <FotoAmpliavel src="/natal/cartao-natalino-vitrine.webp" largura={900} altura={661} nome="Cartão natalino">
              <span className="natal-vitrine-foto natal-cartao-foto">
                <Image src="/natal/cartao-natalino-vitrine.webp" width={900} height={661} alt="" sizes={TAMANHO_FOTO} />
              </span>
            </FotoAmpliavel>
            <p className="natal-foto-detalhe">Com dedicatória</p>
            <div className="natal-descricao">
              <h3>Cartão natalino</h3>
              <p>Dedicatória e 1 cookie de 50 g. Combine o texto pelo WhatsApp.</p>
              <p className="natal-preco"><strong>{formatarPreco(PRECO_CARTAO_NATAL)}</strong></p>
              <Opcoes acao="Escolher sabor do cookie"><ComprarCartaoNatal /></Opcoes>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
