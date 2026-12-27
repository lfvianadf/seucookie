import Image from "next/image";
import { useId } from "react";

// Os recortes acompanham o arquivo original, nunca o número da receita (que pode se repetir).
const fotos: Record<string, { contorno: string; ajuste?: string }> = {
  "dff55b46-20d6-4d06-8867-80789422abc9.jpg": {
    contorno: "M29 395 Q26 381 49 351 Q108 239 194 205 Q225 183 257 192 Q293 177 313 192 Q370 190 401 244 Q421 247 437 282 Q456 293 440 319 Q457 349 452 375 Q475 394 457 402 L454 435 Q474 459 453 467 L444 491 Q434 512 376 536 L359 546 Q320 581 258 586 L182 578 Q111 586 109 550 Q78 529 57 487 L50 452 Q26 442 29 395Z",
    ajuste: "4.5% -4.5%",
  },
  "a0426c19-9563-4f58-abe5-2826b629c45b.png": {
    contorno: "M5 406 Q6 376 40 344 Q24 323 66 279 Q92 248 130 230 Q156 207 194 204 Q262 187 324 211 Q406 226 421 293 L422 311 Q457 330 488 356 L531 392 Q539 423 519 437 Q494 450 461 450 L442 451 L405 441 Q390 471 358 475 Q307 483 253 476 Q236 473 232 449 L224 447 Q212 477 178 463 L164 472 L108 464 Q32 463 15 425 L22 405Z",
    ajuste: "0 3%",
  },
  "6fa87dad-5a5b-4769-a051-6266aab1ad8f.jpeg": {
    contorno: "M23 381 Q25 326 39 305 Q54 249 81 236 Q77 217 109 188 Q139 158 194 155 L270 139 Q312 136 357 155 L370 157 Q426 189 452 221 Q492 260 499 302 Q519 390 496 431 L477 471 Q450 526 407 547 L365 571 Q319 604 243 595 L225 592 L201 596 Q124 580 81 521 Q49 473 34 425Z",
  },
  "cb2422af-729d-474b-8a78-386c4829c72c.jpeg": {
    contorno: "M18 352 Q23 299 49 254 C53 249 62 254 62 246 Q60 239 65 235 L109 196 Q134 160 158 159 Q177 139 214 131 L237 135 Q258 106 264 120 Q269 131 282 131 Q357 140 375 174 Q417 190 446 236 L469 260 Q522 318 520 337 L515 384 Q530 402 505 450 Q484 497 421 522 Q373 553 319 565 Q266 585 226 583 L181 576 Q147 558 114 542 L72 508 L58 483 Q39 454 38 428 Q19 396 18 352Z",
  },
  "187c4c96-dc65-47e8-91e2-55991986b7f5.webp": {
    contorno: "M52 520 Q51 476 77 461 Q71 444 84 431 Q66 417 91 392 L102 387 Q109 357 146 363 Q197 353 220 327 L240 332 Q251 307 305 310 L314 314 Q333 305 370 322 L398 331 Q410 333 415 350 L426 359 L437 379 Q452 399 489 404 Q514 409 512 442 L504 454 Q500 476 466 499 L427 498 L418 506 Q418 522 391 532 Q361 562 327 565 Q245 565 213 523 L191 538 Q191 562 150 554 L130 556 Q117 572 95 565 Q61 578 52 520Z",
    ajuste: "-2% -14%",
  },
};

type FotoProdutoProps = {
  src: string;
  alt: string;
  sizes: string;
  destaque?: boolean;
  onError?: () => void;
};

export function FotoProduto({ src, alt, sizes, destaque, onError }: FotoProdutoProps) {
  const id = useId();
  const arte = fotos[src.split("/").pop() ?? ""];
  const circular = destaque && src.startsWith("https://");
  return (
    <>
      {arte && (
        <svg aria-hidden="true" className="absolute" width="0" height="0">
          <clipPath id={id} clipPathUnits="objectBoundingBox">
            {/* Os contornos usam uma base de 540 × 720 centralizada no quadrado de 540 × 540. */}
            <path transform={`scale(${1 / 540}) translate(0 -90)`} d={arte.contorno} />
          </clipPath>
        </svg>
      )}
      <Image
        src={src} alt={alt} width={540} height={540} priority={destaque} sizes={sizes}
        className={arte || circular ? "size-full object-cover" : "size-full object-contain"}
        style={{
          clipPath: arte ? `url(#${id})` : circular ? "circle(46%)" : undefined,
          translate: arte?.ajuste,
        }}
        onError={onError}
      />
    </>
  );
}
