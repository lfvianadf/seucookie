import Image from "next/image";
import Link from "next/link";
import { BotaoCarrinho } from "./BotaoCarrinho";

export function Header({ natal = false }: { natal?: boolean }) {
  return (
    <header className={natal ? "cabecalho cabecalho-natal" : "cabecalho"}>
      <div className="miolo flex items-center justify-between gap-3">
        <Link href="/" aria-label="Seu Cookie, início">
          {natal ? (
            <Image src="/natal/logo-natalino.png" alt="Seu Cookie de Natal" width={239} height={151} priority className="logo-cabecalho logo-cabecalho-natal" />
          ) : (
            <Image src="/marca/logo-bege.webp" alt="Seu Cookie" width={90} height={72} priority className="logo-cabecalho" />
          )}
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-3 font-bold sm:gap-8">
          <Link href="/#cardapio">Cardápio</Link>
          <Link href="/#combos">Combos</Link>
          <Link href={natal ? "/#natal" : "/#encomendas"}>{natal ? "Natal" : "Encomendas"}</Link>
          <BotaoCarrinho />
        </nav>
      </div>
    </header>
  );
}
