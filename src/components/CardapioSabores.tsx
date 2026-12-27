import { FotoReceita } from "./FotoReceita";
import { SeletorQuantidadeSabor } from "./SeletorQuantidadeSabor";
import { adesivoDoSabor } from "@/lib/adesivos";
import { formatarPreco, type Receita } from "@/lib/site";

export function CardapioSabores({ sabores }: { sabores: Receita[] }) {
  return (
    <ul className="grade-sabores">
      {sabores.map((sabor) => {
        const adesivo = adesivoDoSabor(sabor.nome);
        return (
          <li className="receita" key={sabor.produtoId ?? sabor.nome}>
            <div className="receita-arte">
              {sabor.foto || adesivo ? (
                <FotoReceita foto={sabor.foto} src={adesivo ?? "/marca/logo.webp"} nome={sabor.nome} arte
                  sizes={sabor.foto ? "(min-width: 1280px) 379px, 32vw" : "145px"} />
              ) : (
                <span className="monograma" aria-hidden="true">{sabor.nome.slice(0, 1)}</span>
              )}
              {sabor.numero !== "—" && <span className="receita-numero">nº {sabor.numero}</span>}
            </div>
            <div className="receita-texto">
              <h4>{sabor.nome}</h4>
              {sabor.status && <strong className="block text-sm">{sabor.status}</strong>}
              <p>{sabor.ingredientes}{sabor.peso && ` · ${sabor.peso}`}</p>
              <div className="receita-compra">
                <strong>{formatarPreco(sabor.preco)}</strong>
                <SeletorQuantidadeSabor sabor={sabor} />
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
