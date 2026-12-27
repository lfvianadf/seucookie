import Image from "next/image";
import { CONTATO, linkWhatsapp } from "@/lib/site";
import { MetricasSite } from "./MetricasSite";
import { TornEdge } from "./TornEdge";

type FooterProps = {
  corAnterior?: string;
};

export function Footer({ corAnterior = "var(--massa)" }: FooterProps) {
  return (
    <footer className="relative mt-auto bg-berinjela py-12 text-massa sm:py-14">
      <TornEdge cor={corAnterior} />

      <div className="miolo flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Image
            src="/marca/logo-bege.webp"
            alt="Seu Cookie"
            width={96}
            height={79}
            sizes="(min-width: 640px) 96px, 80px"
            className="h-auto w-20 shrink-0 sm:w-24"
          />
          <p className="max-w-xs font-corpo text-sm text-massa/80">
            feito à mão, em {CONTATO.cidade}, desde 2026.
          </p>
        </div>

        <div className="flex flex-col font-corpo text-sm sm:items-end">
          <a
            href={linkWhatsapp("Oi! Vim pelo site do seu cookie")}
            className="inline-flex min-h-11 items-center underline decoration-massa/60 underline-offset-4 hover:decoration-massa"
          >
            WhatsApp
          </a>
          <a
            href={`https://instagram.com/${CONTATO.instagram}`}
            className="inline-flex min-h-11 items-center underline decoration-massa/60 underline-offset-4 hover:decoration-massa"
          >
            @{CONTATO.instagram}
          </a>
          <MetricasSite />
          <span className="mt-2 text-massa/90">{CONTATO.cidade}, RN</span>
        </div>
      </div>
    </footer>
  );
}
