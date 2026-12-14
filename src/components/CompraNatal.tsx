"use client";

import { useState, type ReactNode } from "react";
import { useCarrinho } from "@/context/CarrinhoContext";
import { IconeCesta } from "@/components/IconeCesta";
import { formatarPreco } from "@/lib/site";

import { PRECO_CAIXA_NATAL, PRECO_CARTAO_NATAL, PRECO_POTE_NATAL, TAMANHOS_COOKIETONE as TAMANHOS } from "@/lib/natal";
const SABORES_COOKIETONE = ["Ninho com Nutella", "Kinder"];
const SABORES_CAIXA = ["Nutella", "Kinder", "Red Galak"];
const LIMITE_CAIXA = 6;
const CAIXA = { numero: "natal-caixa", nome: "Caixa natalina", ingredientes: "", preco: PRECO_CAIXA_NATAL };
const CARTAO = { numero: "natal-cartao", nome: "Cartão natalino", ingredientes: "", peso: "1 cookie de 50 g; dedicatória a combinar", preco: PRECO_CARTAO_NATAL };

function AdicionarNatal({ preco, disabled, onClick }: { preco: number; disabled: boolean; onClick: () => void }) {
  return (
    <button type="button" className="natal-adicionar" disabled={disabled} onClick={onClick}>
      <IconeCesta />
      <span>Adicionar ao carrinho</span>
      <strong>{formatarPreco(preco)}</strong>
    </button>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <fieldset className="natal-escolha"><legend>{titulo}</legend><div className="natal-opcoes">{children}</div></fieldset>;
}

export function ComprarCookietone() {
  const [tamanho, setTamanho] = useState<keyof typeof TAMANHOS>("P");
  const [sabor, setSabor] = useState("");
  const { adicionarSabor, abrirCarrinho, carregado } = useCarrinho();
  const preco = TAMANHOS[tamanho];

  function adicionar() {
    if (!carregado || !sabor) return;
    adicionarSabor({
      numero: `natal-cookietone-${tamanho}-${SABORES_COOKIETONE.indexOf(sabor)}`,
      nome: `Cookietone ${tamanho} · ${sabor}`,
      ingredientes: "",
      preco,
    });
    abrirCarrinho();
  }

  return (
    <div className="natal-compra">
      <Grupo titulo="Tamanho">
        {(Object.keys(TAMANHOS) as (keyof typeof TAMANHOS)[]).map((opcao) => (
          <label key={opcao}>
            <input type="radio" name="cookietone-tamanho" checked={tamanho === opcao} onChange={() => setTamanho(opcao)} />
            <span>{opcao} · {formatarPreco(TAMANHOS[opcao])}</span>
          </label>
        ))}
      </Grupo>
      <Grupo titulo="Sabor">
        {SABORES_COOKIETONE.map((opcao) => (
          <label key={opcao}>
            <input type="radio" name="cookietone-sabor" checked={sabor === opcao} onChange={() => setSabor(opcao)} />
            <span>{opcao}</span>
          </label>
        ))}
      </Grupo>
      {!sabor && <p className="natal-ajuda">Escolha o sabor para adicionar.</p>}
      <AdicionarNatal preco={preco} disabled={!carregado || !sabor} onClick={adicionar} />
    </div>
  );
}

export function ComprarCaixaNatal() {
  const [quantidades, setQuantidades] = useState([0, 0, 0]);
  const { adicionarCaixa, abrirCarrinho, carregado } = useCarrinho();
  const total = quantidades.reduce((soma, num) => soma + num, 0);

  function alterar(indice: number, delta: number) {
    setQuantidades((atual) => {
      const novaQtd = atual[indice] + delta;
      const novoTotal = atual.reduce((soma, num) => soma + num, 0) + delta;
      return novaQtd < 0 || novoTotal > LIMITE_CAIXA
        ? atual
        : atual.map((qtd, i) => i === indice ? novaQtd : qtd);
    });
  }

  function adicionar() {
    if (!carregado || total !== LIMITE_CAIXA) return;
    const composicao = SABORES_CAIXA.map((nome, i) => ({
      numero: `natal-cookie-${i}`,
      nome,
      quantidade: quantidades[i],
      produtoId: "",
    })).filter(({ quantidade }) => quantidade > 0);
    adicionarCaixa(CAIXA, composicao, CAIXA.preco);
    setQuantidades([0, 0, 0]);
    abrirCarrinho();
  }

  return (
    <div className="natal-compra">
      <fieldset className="natal-escolha">
        <legend>Monte sua caixa</legend>
        <ul className="natal-sabores">
          {SABORES_CAIXA.map((sabor, i) => (
            <li key={sabor}>
              <span>{sabor}</span>
              <div className="passador">
                <button type="button" aria-label={`Tirar um cookie de ${sabor}`} disabled={!quantidades[i]} onClick={() => alterar(i, -1)}>−</button>
                <span>{quantidades[i]}</span>
                <button type="button" aria-label={`Adicionar um cookie de ${sabor}`} disabled={total >= LIMITE_CAIXA} onClick={() => alterar(i, 1)}>+</button>
              </div>
            </li>
          ))}
        </ul>
        <p className="natal-ajuda" role="status">{total} de {LIMITE_CAIXA} cookies escolhidos</p>
      </fieldset>
      <AdicionarNatal preco={CAIXA.preco} disabled={!carregado || total !== LIMITE_CAIXA} onClick={adicionar} />
    </div>
  );
}

export function ComprarCartaoNatal() {
  const [sabor, setSabor] = useState("");
  const { adicionarSabor, abrirCarrinho, carregado } = useCarrinho();

  function adicionar() {
    if (!carregado || !sabor) return;
    adicionarSabor({
      ...CARTAO,
      numero: `${CARTAO.numero}-${SABORES_CAIXA.indexOf(sabor)}`,
      nome: `${CARTAO.nome} · ${sabor}`,
    });
    abrirCarrinho();
  }

  return (
    <div className="natal-compra">
      <Grupo titulo="Sabor do cookie do cartão">
        {SABORES_CAIXA.map((opcao) => (
          <label key={opcao}>
            <input type="radio" name="cartao-sabor" checked={opcao === sabor} onChange={() => setSabor(opcao)} />
            <span>{opcao}</span>
          </label>
        ))}
      </Grupo>
      {!sabor && <p className="natal-ajuda">Escolha o sabor para adicionar.</p>}
      <AdicionarNatal preco={CARTAO.preco} disabled={!carregado || !sabor} onClick={adicionar} />
    </div>
  );
}

export function ComprarPoteNatal() {
  const { adicionarSabor, abrirCarrinho, carregado } = useCarrinho();
  const preco = PRECO_POTE_NATAL;
  return (
    <AdicionarNatal preco={preco} disabled={!carregado} onClick={() => {
      if (!carregado) return;
      adicionarSabor({ numero: "natal-pote", nome: "Pote natalino", ingredientes: "", peso: "35 mini cookies · pote de vidro personalizado", preco });
      abrirCarrinho();
    }} />
  );
}
