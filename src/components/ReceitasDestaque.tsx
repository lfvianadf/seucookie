import { CarimboReceita } from "./CarimboReceita";
import { adesivoDoSabor } from "@/lib/adesivos";
import { FotoReceita } from "./FotoReceita";
import { SeloStatus } from "./SeloStatus";
import { TracoManuscrito } from "./TracoManuscrito";
import { TornEdge } from "./TornEdge";
import { formatarPreco, type Receita } from "@/lib/site";

type ReceitasDestaqueProps = {
  receitas: Receita[];
};

export function ReceitasDestaque({ receitas }: ReceitasDestaqueProps) {
  return (
    <section className="relative px-6 py-20 sm:px-10 sm:py-28">
      <TornEdge cor="var(--massa)" />

      <div className="mx-auto max-w-4xl">
        <h2 className="ml-4 inline-block font-titulo text-3xl text-berinjela sm:ml-10">
          as receitas
        </h2>
        <TracoManuscrito className="ml-4 mt-1 h-3 w-32 sm:ml-10" />
        <p className="ml-4 mt-3 font-corpo text-ameixa sm:ml-10">
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- O link nativo mantém a rolagem suave ou reduzida do menu ao trocar de página. */}
          <a
            href="/#cardapio"
            className="font-bold text-berinjela underline decoration-rosa decoration-2 underline-offset-4"
          >
            confira o cardápio de cookies
          </a>
          {" "}e faça seu pedido.
        </p>

        <ul className="mt-10 divide-y divide-berinjela/15 border-y border-berinjela/15">
          {receitas.map((receita) => {
            const esgotado = Boolean(receita.status);
            return (
              <li
                key={receita.produtoId ?? receita.nome}
                className={`grid grid-cols-[clamp(92px,28vw,136px)_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-5 sm:grid-cols-[136px_minmax(0,1fr)_auto] sm:gap-x-9 sm:py-7 ${esgotado ? "opacity-60" : ""}`}
              >
                <div className="relative row-span-2 sm:row-span-1">
                  <FotoReceita
                    arte
                    nome={receita.nome}
                    foto={receita.foto}
                    src={adesivoDoSabor(receita.nome) ?? "/marca/logo.webp"}
                    sizes="(min-width: 488px) 136px, 28vw"
                    className={esgotado ? "grayscale" : ""}
                  />
                  {receita.numero !== "—" && <div className="pointer-events-none absolute bottom-0 -right-3 hidden sm:block sm:-bottom-5 sm:-right-5">
                    <CarimboReceita numero={receita.numero} className="bg-papel" />
                  </div>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {receita.numero !== "—" && <span className="font-manuscrita text-xl leading-none text-ameixa sm:hidden">
                      nº {receita.numero}
                    </span>}
                    {receita.status && (
                      <SeloStatus variante="esgotado">{receita.status}</SeloStatus>
                    )}
                  </div>
                  <h3 className="mt-1 font-titulo text-xl leading-tight [overflow-wrap:anywhere] sm:text-2xl">
                    {receita.nome}
                  </h3>
                  <p className="mt-1 font-corpo text-sm text-ameixa sm:text-base">
                    {receita.ingredientes}
                    {receita.peso ? ` · ${receita.peso}` : ""}
                  </p>
                </div>
                <span className="col-start-2 font-corpo text-lg font-bold text-berinjela sm:col-start-3 sm:row-start-1">
                  {formatarPreco(receita.preco)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
