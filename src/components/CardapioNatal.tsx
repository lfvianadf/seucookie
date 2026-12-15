import Image from "next/image";
import type { ReactNode } from "react";
import { FotoAmpliavel } from "@/components/FotoAmpliavel";
import { GaleriaCookietones } from "@/components/GaleriaCookietones";
import { ComprarCaixaNatal, ComprarCartaoNatal, ComprarCookietone, ComprarPoteNatal } from "@/components/CompraNatal";
import { TornEdge } from "@/components/TornEdge";
import { formatarPreco } from "@/lib/site";
import { menorPreco, type PrecosNatal } from "@/lib/natal";

const TAMANHO_FOTO = "(min-width: 1080px) 23vw, (min-width: 620px) 44vw, 92vw";

function Opcoes({ acao, children }: { acao: string; children: ReactNode }) {
  return (
    <details className="natal-configurar">
      <summary><span>{acao}</span><span className="natal-acordeao-icone" aria-hidden="true" /></summary>
      <div className="natal-configurar-corpo">{children}</div>
    </details>
  );
}

function Preco({ valor, aPartir = false }: { valor?: number; aPartir?: boolean }) {
  return (
    <p className="natal-preco">
      {aPartir && valor != null && "A partir de "}
      <strong>{valor == null ? "Indisponível" : formatarPreco(valor)}</strong>
    </p>
  );
}

export function CardapioNatal({ precos }: { precos: PrecosNatal }) {
  const cookietone = menorPreco(precos, "natal-cookietone-");
  const cartao = menorPreco(precos, "natal-cartao-");
  return (
    <section className="relative secao natal" id="natal" aria-labelledby="titulo-natal">
      <TornEdge cor="var(--vinho-natal)" />
      <div className="miolo">
        <header className="natal-cabecalho">
          <h2 id="titulo-natal" className="titulo-grande">Encomendas de Natal</h2>
          <div className="natal-prazo">
            <strong>Peça com pelo menos 24h de antecedência</strong>
            <p>Confirme no carrinho e combine a entrega pelo WhatsApp.</p>
          </div>
        </header>
        <div className="natal-grade">
          <article className="natal-produto">
            <GaleriaCookietones />
            <div className="natal-descricao">
              <h3>Cookietone</h3>
              <p>Ninho com Nutella ou Kinder. Escolha P ou G.</p>
              <Preco valor={cookietone} aPartir />
              {cookietone != null && <Opcoes acao="Escolher tamanho e sabor">
                <ComprarCookietone precos={precos} />
                <p className="natal-detalhes">Ninho com Nutella: massa tradicional com brigadeiro de Ninho e Nutella. Kinder: massa Chocoduo com creme de Kinder Crispy.</p>
              </Opcoes>}
            </div>
          </article>

          <article className="natal-produto">
            <FotoAmpliavel src="/natal/caixa-natalina-inteira.webp" largura={1372} altura={1166} nome="Caixa natalina">
              <Image className="natal-vitrine-foto" src="/natal/caixa-natalina-inteira.webp" width={1372} height={1166} alt="" sizes={TAMANHO_FOTO} />
            </FotoAmpliavel>
            <p className="natal-foto-detalhe">Escolha os sabores</p>
            <div className="natal-descricao">
              <h3>Caixa natalina</h3>
              <p>6 cookies de 50 g. Misture Nutella, Kinder e Red Galak.</p>
              <Preco valor={precos["natal-caixa"]} />
              {precos["natal-caixa"] != null && <Opcoes acao="Montar minha caixa"><ComprarCaixaNatal precos={precos} /></Opcoes>}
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
              <Preco valor={precos["natal-pote"]} />
              {precos["natal-pote"] != null && <ComprarPoteNatal preco={precos["natal-pote"]} />}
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
              <Preco valor={cartao} />
              {cartao != null && <Opcoes acao="Escolher sabor do cookie"><ComprarCartaoNatal precos={precos} /></Opcoes>}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
