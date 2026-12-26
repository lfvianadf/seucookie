"use client";

import { ContadorQuantidade } from "./ContadorQuantidade";
import { IconeCesta } from "./IconeCesta";
import { useCarrinho } from "@/context/CarrinhoContext";
import { chaveProduto, formatarPreco, type Receita } from "@/lib/site";

export function SeletorQuantidadeSabor({ sabor, destaque = false }: { sabor: Receita; destaque?: boolean }) {
  const { itens, adicionarSabor, alterarQuantidade, abrirCarrinho } = useCarrinho();
  const id = chaveProduto(sabor);
  const quantidade = itens.find((item) => item.id === id)?.quantidade ?? 0;
  const limite = sabor.estoque != null && quantidade >= sabor.estoque;
  const adicionar = destaque && !quantidade;
  return (
    <>
      {adicionar && <strong id="destaque-preco">{formatarPreco(sabor.preco)}</strong>}
      <div className={adicionar ? undefined : "passador"}>
        {destaque && (
          <span className="sr-only" role="status">Quantidade de {sabor.nome} no pedido, {quantidade}.</span>
        )}
        {quantidade > 0 && (
          <button type="button" onClick={() => alterarQuantidade(id, -1)} aria-label={`Diminuir ${sabor.nome}`}>−</button>
        )}
        <ContadorQuantidade valor={quantidade} oculto={quantidade === 0} />
        <button type="button" onClick={() => adicionarSabor(sabor)} disabled={sabor.status === "esse acabou :(" || limite}
          aria-describedby={adicionar ? "destaque-preco" : undefined}
          className={adicionar ? "botao-principal" : undefined}
          aria-label={adicionar ? undefined : `${quantidade ? "Aumentar" : "Adicionar"} ${sabor.nome}`}>
          {adicionar ? (
            <><IconeCesta className="size-5" /> Adicionar ao pedido</>
          ) : "+"}
        </button>
      </div>
      {destaque && quantidade > 0 && (
        <button className="botao-principal" type="button" aria-haspopup="dialog" onClick={abrirCarrinho}>
          <IconeCesta className="size-5" /> Ver pedido
        </button>
      )}
    </>
  );
}
