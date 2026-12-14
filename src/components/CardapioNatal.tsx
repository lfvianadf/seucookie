import Image from "next/image";
import { formatarPreco, linkWhatsapp } from "@/lib/site";
import { TornEdge } from "@/components/TornEdge";

export function CardapioNatal() {
  return (
    <section className="relative secao natal" id="natal" aria-labelledby="titulo-natal">
      <TornEdge cor="var(--massa)" />
      <div className="miolo">
        <h2 id="titulo-natal" className="titulo-grande">Encomendas de Natal</h2>
        <p className="natal-prazo">
          Peça com <strong>pelo menos 24 horas de antecedência</strong> e combine a entrega com a gente pelo WhatsApp.
        </p>

        <div className="natal-grade">
          <article className="natal-produto natal-destaque">
            <Image src="/natal/cookietones.webp" width={960} height={1280} alt="Dois Cookietones em tamanhos diferentes, com coberturas de chocolate e Kinder" sizes="(min-width: 768px) 45vw, 92vw" />
            <div className="natal-descricao">
              <h3>Cookietones</h3>
              <p><strong>P {formatarPreco(29.9)} · G {formatarPreco(59.9)}</strong></p>
              <dl>
                <dt>Ninho com Nutella</dt>
                <dd>Massa do nosso cookie tradicional, recheada com brigadeiro de Ninho e Nutella.</dd>
                <dt>Kinder</dt>
                <dd>Massa Chocoduo recheada com creme de Kinder Crispy.</dd>
              </dl>
              <a className="link-claro" href={linkWhatsapp("Oi! Quero encomendar um Cookietone. Vamos combinar o tamanho, o sabor e a entrega?")}>
                Pedir Cookietone <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>

          <article className="natal-produto">
            <Image src="/natal/caixa-natalina.webp" width={820} height={755} alt="Caixa vermelha de Natal aberta com seis cookies sortidos" sizes="(min-width: 768px) 34vw, 92vw" />
            <div className="natal-descricao">
              <h3>Caixa natalina</h3>
              <p>6 cookies de 50 g à sua escolha entre Nutella, Kinder e Red Galak.</p>
              <p><strong>{formatarPreco(39.9)}</strong></p>
              <a className="link-claro" href={linkWhatsapp("Oi! Quero encomendar uma Caixa Natalina com 6 cookies. Vamos combinar os sabores e a entrega?")}>
                Pedir caixa natalina <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>

          <article className="natal-produto">
            <div className="natal-descricao">
              <h3>Cartão natalino</h3>
              <p>Um cartão com dedicatória, acompanhado de um cookie de 50 g.</p>
              <p><strong>{formatarPreco(9.9)}</strong></p>
              <a className="link-claro" href={linkWhatsapp("Oi! Quero encomendar um Cartão Natalino com um cookie e personalizar a dedicatória.")}>
                Pedir cartão natalino <span aria-hidden="true">↗</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
