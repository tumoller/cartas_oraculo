import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { formatBRL, PRICES } from "@/lib/pricing";
import s from "../sobre/sobre.module.css";

export const metadata: Metadata = {
  title: "Como funciona",
  description: "Como funciona a leitura do Baralho Cigano no Oráculo Cósmico: cartas, preços, áudio e pagamento.",
};

export default function ComoFunciona() {
  return (
    <main className={`ed ${s.page}`}>
      <div className={s.wrap}>
        <header className={s.header}>
          <Link href="/" className={s.brand}><span aria-hidden="true">✦{"︎"}</span> Oráculo Cósmico</Link>
        </header>

        <p className={s.eyebrow}>Baralho Cigano</p>
        <h1 className={s.h1}>Como funciona</h1>

        <section className={s.block}>
          <h2 className={s.h2}>As cartas</h2>
          <p>
            Usamos o Baralho Cigano, também chamado Petit Lenormand, com as suas 36 cartas. Você diz o seu nome, escolhe
            o tema (amor, trabalho e dinheiro ou amizades e caminhos) e, se quiser, escreve a sua pergunta. A Cigana
            tira as cartas e você revela cada uma no seu ritmo.
          </p>
        </section>

        <section className={s.block}>
          <h2 className={s.h2}>Tiragens e preços</h2>
          <p>
            Na consulta de cinco cartas, as três primeiras são grátis. A leitura completa custa {formatBRL(PRICES.line5)}.
            O quadro de nove cartas custa {formatBRL(PRICES.box9)} e a mesa completa de 36 cartas custa {formatBRL(PRICES.grand36)};
            nessas duas, o pagamento vem antes e as cartas são tiradas assim que ele é confirmado. Nove e 36 cartas têm
            uma versão básica (linhas e síntese) e uma completa (com as relações entre as cartas).
          </p>
        </section>

        <section className={s.block}>
          <h2 className={s.h2}>Pagamento</h2>
          <p>
            O pagamento é feito por Pix ou cartão na página segura da InfinitePay e aparece em nome de Arthur Moller de
            Brito, criador do site (<Link href="/sobre">saiba quem somos</Link>). Quando ele é confirmado, a leitura
            abre sozinha. Guarde a página aberta até voltar para o site.
          </p>
        </section>

        <section className={s.block}>
          <h2 className={s.h2}>Ouvir ou ler</h2>
          <p>
            Você pode ouvir a voz da Cigana ou acompanhar só o texto. O áudio lê o mesmo texto da consulta. A leitura
            fica guardada neste aparelho por 30 dias.
          </p>
        </section>

        <section className={s.block}>
          <h2 className={s.h2}>O que a leitura é, e o que não é</h2>
          <p>
            A interpretação é escrita por inteligência artificial a partir das cartas que saíram e da sua pergunta. É uma
            leitura simbólica, para reflexão e entretenimento: não é uma verdade absoluta, não determina o futuro e não
            substitui orientação médica, psicológica, jurídica ou financeira. Se preferir uma leitura feita por uma
            pessoa, fale com a gente pelo WhatsApp.
          </p>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
