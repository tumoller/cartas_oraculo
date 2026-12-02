import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { OWNER_NAME, whatsappLink } from "@/lib/contact";
import s from "./sobre.module.css";

export const metadata: Metadata = {
  title: "Quem somos",
  description: "Quem criou o Oráculo Cósmico, quem atende pelo WhatsApp e em nome de quem aparece a cobrança.",
};

// Texto escrito só com o que o dono informou. Nome da mãe, fotos e história ficam para ele completar.
export default function Sobre() {
  const wa = whatsappLink();
  return (
    <main className={`ed ${s.page}`}>
      <div className={s.wrap}>
        <header className={s.header}>
          <Link href="/" className={s.brand}><span aria-hidden="true">✦{"︎"}</span> Oráculo Cósmico</Link>
        </header>

        <p className={s.eyebrow}>Quem somos</p>
        <h1 className={s.h1}>Quem está por trás do Oráculo Cósmico</h1>

        <section className={s.block} aria-labelledby="criador">
          <h2 id="criador" className={s.h2}>Quem criou o site</h2>
          <p>
            Eu sou <strong>{OWNER_NAME}</strong> e criei o Oráculo Cósmico. Quando você paga uma leitura, a cobrança é
            feita pela InfinitePay e aparece no <strong>meu nome</strong>: é o mesmo Oráculo Cósmico, não se preocupe.
          </p>
        </section>

        <section className={s.block} aria-labelledby="leitora">
          <h2 id="leitora" className={s.h2}>Quem lê as cartas de verdade</h2>
          <p>
            Minha mãe lê as cartas de verdade. É ela quem atende pelo WhatsApp quando você quer conversar com uma pessoa
            sobre a sua leitura.
          </p>
        </section>

        <section className={s.block} aria-labelledby="como">
          <h2 id="como" className={s.h2}>Como as leituras do site são feitas</h2>
          <p>
            As leituras automáticas do site são escritas por inteligência artificial a partir das cartas que saíram para
            você e da sua pergunta. O mapa astral e a numerologia usam cálculos de verdade (posições dos planetas e
            números do seu nome e da sua data de nascimento), e a interpretação também é escrita por inteligência
            artificial. O atendimento pelo WhatsApp é feito por uma pessoa.
          </p>
        </section>

        {wa && (
          <section className={s.contact} aria-labelledby="contato">
            <h2 id="contato" className={s.h2Light}>Fale com a gente</h2>
            <p>Dúvida sobre um pagamento, uma leitura que não abriu ou vontade de uma leitura ao vivo: chame no WhatsApp.</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className={s.whats}>Chamar no WhatsApp</a>
          </section>
        )}

        <SiteFooter />
      </div>
    </main>
  );
}
