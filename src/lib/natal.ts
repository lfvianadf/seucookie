export type PrecosNatal = Record<string, number>;

// Os códigos são os mesmos do CRM e dos carrinhos salvos antes da integração.
export const PRECOS_NATAL_FALLBACK: PrecosNatal = {
  "natal-cookietone-P-0": 29.9,
  "natal-cookietone-P-1": 29.9,
  "natal-cookietone-G-0": 59.9,
  "natal-cookietone-G-1": 59.9,
  "natal-caixa": 39.9,
  "natal-cookie-0": 0,
  "natal-cookie-1": 0,
  "natal-cookie-2": 0,
  "natal-cartao-0": 9.9,
  "natal-cartao-1": 9.9,
  "natal-cartao-2": 9.9,
  "natal-pote": 59.9,
};

export function menorPreco(precos: PrecosNatal, prefixo: string) {
  const valores = Object.entries(precos).filter(([codigo]) => codigo.startsWith(prefixo));
  return valores.length ? Math.min(...valores.map(([, preco]) => preco)) : undefined;
}
