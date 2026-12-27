import Image from "next/image";
import Link from "next/link";
import { BotaoCarrinho } from "./BotaoCarrinho";

export function Header({ temCombos = true, naLoja = false }: { temCombos?: boolean; naLoja?: boolean }) {
  const inicio = naLoja ? "" : "/";
  return (
    <header className="cabecalho nav">
      <div className="miolo flex items-center justify-between gap-3">
        <Link href="/" aria-label="Seu Cookie, início">
          <Image src="/marca/logo-bege.webp" alt="Seu Cookie" width={90} height={72} priority className="logo-cabecalho" />
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-3 font-bold sm:gap-8">
          <a href={`${inicio}#cardapio`}>Cardápio</a>
          {temCombos && <a href={`${inicio}#combos`}>Caixas</a>}
          <a href={`${inicio}#encomendas`}>Encomendas</a>
          <BotaoCarrinho />
        </nav>
      </div>
    </header>
  );
}
