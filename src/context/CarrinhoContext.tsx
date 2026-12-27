"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { medir } from "@/lib/metricas";
import { chaveProduto, type ComposicaoCaixa, type ItemCarrinho, type Receita } from "@/lib/site";

const CHAVE_STORAGE = "seucookie:carrinho";

type CarrinhoContextValor = {
  itens: ItemCarrinho[];
  aberto: boolean;
  carregado: boolean;
  abrirCarrinho: () => void;
  fecharCarrinho: () => void;
  adicionarSabor: (receita: Receita) => void;
  adicionarCaixa: (
    caixa: Receita,
    composicao: ComposicaoCaixa[],
    precoFinal: number,
  ) => void;
  removerItem: (id: string) => void;
  alterarQuantidade: (id: string, delta: number) => void;
  limparCarrinho: () => void;
  quantidadeTotal: number;
  total: number;
};

const CarrinhoContext = createContext<CarrinhoContextValor | null>(null);

function idDaCaixa(idCaixa: string, composicao: ComposicaoCaixa[]) {
  const assinatura = composicao
    .map((c) => `${chaveProduto(c)}x${c.quantidade}`)
    .sort()
    .join(",");
  return `${idCaixa}:${assinatura}`;
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemCarrinho[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    try {
      const salvo = window.localStorage.getItem(CHAVE_STORAGE);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- carrega o carrinho persistido uma única vez, no mount
      if (salvo) setItens((JSON.parse(salvo) as ItemCarrinho[])
        .filter((item) => !item.numero.startsWith("natal-"))
        .map((item) => ({
          ...item,
          id: item.composicao ? idDaCaixa(chaveProduto(item), item.composicao) : chaveProduto(item),
        })));
    } catch {
      // localStorage indisponível — segue com carrinho vazio
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try {
      window.localStorage.setItem(CHAVE_STORAGE, JSON.stringify(itens));
    } catch {
      // Alguns navegadores bloqueiam a gravação. O carrinho ainda funciona em memória.
    }
  }, [itens, carregado]);

  function adicionarSabor(receita: Receita) {
    const id = chaveProduto(receita);
    medir({ tipo: "adicao", produto: id });
    setItens((atual) => {
      const existente = atual.find((item) => item.id === id);
      if (existente) {
        return atual.map((item) =>
          item.id === id
            ? { ...item, quantidade: item.quantidade + 1 }
            : item,
        );
      }
      return [
        ...atual,
        {
          id,
          numero: receita.numero,
          nome: receita.nome,
          peso: receita.peso,
          preco: receita.preco,
          quantidade: 1,
          produtoId: receita.produtoId,
        },
      ];
    });
  }

  function adicionarCaixa(
    caixa: Receita,
    composicao: ComposicaoCaixa[],
    precoFinal: number,
  ) {
    const produto = chaveProduto(caixa);
    const id = idDaCaixa(produto, composicao);
    medir({ tipo: "adicao", produto });
    setItens((atual) => {
      const existente = atual.find((item) => item.id === id);
      if (existente) {
        return atual.map((item) =>
          item.id === id ? { ...item, quantidade: item.quantidade + 1 } : item,
        );
      }
      return [
        ...atual,
        {
          id,
          numero: caixa.numero,
          nome: caixa.nome,
          peso: caixa.peso,
          preco: precoFinal,
          quantidade: 1,
          composicao,
          produtoId: caixa.produtoId,
        },
      ];
    });
  }

  function removerItem(id: string) {
    setItens((atual) => atual.filter((item) => item.id !== id));
  }

  function alterarQuantidade(id: string, delta: number) {
    const item = itens.find((item) => item.id === id);
    if (delta > 0 && item) medir({ tipo: "adicao", produto: chaveProduto(item) });
    setItens((atual) =>
      atual
        .map((item) =>
          item.id === id
            ? { ...item, quantidade: item.quantidade + delta }
            : item,
        )
        .filter((item) => item.quantidade > 0),
    );
  }

  function limparCarrinho() {
    setItens([]);
  }

  const { quantidadeTotal, total } = useMemo(() => {
    return itens.reduce(
      (acc, item) => ({
        quantidadeTotal: acc.quantidadeTotal + item.quantidade,
        total: acc.total + item.preco * item.quantidade,
      }),
      { quantidadeTotal: 0, total: 0 },
    );
  }, [itens]);

  return (
    <CarrinhoContext.Provider
      value={{
        itens,
        aberto,
        carregado,
        abrirCarrinho: () => setAberto(true),
        fecharCarrinho: () => setAberto(false),
        adicionarSabor,
        adicionarCaixa,
        removerItem,
        alterarQuantidade,
        limparCarrinho,
        quantidadeTotal,
        total,
      }}
    >
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext);
  if (!contexto) {
    throw new Error("useCarrinho precisa estar dentro de CarrinhoProvider");
  }
  return contexto;
}
