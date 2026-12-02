import Image from "next/image";
import Link from "next/link";
import ChartWheel from "@/components/ChartWheel";
import SiteFooter from "@/components/SiteFooter";
import { natalChart } from "@/lib/natal";
import { formatBRL, PRICES } from "@/lib/pricing";
import { whatsappLink } from "@/lib/contact";
import s from "./Home.module.css";

const STEPS = [
  { title: "Conte o que te preocupa", text: "Seu nome, o tema e, se quiser, a sua pergunta." },
  { title: "A Cigana tira as cartas", text: "Você revela as cartas uma a uma e lê o que elas dizem, sem pagar nada." },
  { title: "Abra a leitura completa", text: `Se quiser ir até o fim, a leitura completa sai por ${formatBRL(PRICES.line5)} no Pix ou cartão.` },
];

const CARDS = [
  { src: "/cards/cigano/card-24.jpg", name: "O Coração" },
  { src: "/cards/cigano/card-22.jpg", name: "Os Caminhos" },
  { src: "/cards/cigano/card-25.jpg", name: "O Anel" },
];

export default function Home() {
  const chart = natalChart({
    date: { year: 2000, month: 1, day: 1 },
    time: { hour: 12, minute: 0 },
    place: { lat: -23.5329, lon: -46.6395, timeZone: "America/Sao_Paulo" },
  });
  const wa = whatsappLink();

  return (
    <main className={`ed ${s.page}`}>
      {/* Abertura: a mesa da Cigana */}
      <section className={s.hero} aria-labelledby="hero-title">
        <Image src="/scenes/cigana-mesa-base-v1.webp" alt="" fill priority sizes="100vw" className={s.heroImg} />
        <div className={s.heroShade} />
        <div className={s.heroInner}>
          <header className={s.header}>
            <span className={s.mark} aria-hidden="true">✦{"︎"}</span>
            <span className={s.wordmark}>Oráculo Cósmico</span>
            <Link href="/sobre" className={s.headerLink}>Quem somos</Link>
          </header>
          <div className={s.heroText}>
            <p className={s.eyebrow}>Baralho Cigano · Lenormand</p>
            <h1 id="hero-title" className={s.h1}>A Cigana tira as cartas para a sua pergunta</h1>
            <p className={s.lead}>Amor, trabalho ou caminhos: as três primeiras cartas são grátis, na hora, no seu celular.</p>
            <div className={s.heroActions}>
              <Link href="/baralho-cigano" className={s.primary}>Tirar as cartas grátis</Link>
              <a href="#leituras" className={s.ghost}>Ver todas as leituras</a>
            </div>
          </div>
        </div>
      </section>

      <div className={s.wrap}>
        {/* Cartas em destaque */}
        <section className={s.deck} aria-labelledby="deck-title">
          <div className={s.deckText}>
            <h2 id="deck-title" className={s.h2}>36 cartas, uma leitura só sua</h2>
            <p className={s.body}>
              O Baralho Cigano fala por combinações: o Coração ao lado dos Caminhos não diz o mesmo que o Coração ao lado do
              Anel. Cada leitura junta as cartas que saíram para você com a pergunta que você fez.
            </p>
          </div>
          <ul className={s.fan} aria-label="Exemplos de cartas">
            {CARDS.map((card) => (
              <li key={card.src} className={s.fanItem}>
                <Image src={card.src} alt={card.name} width={768} height={1376} sizes="(max-width: 900px) 30vw, 180px" className={s.fanImg} />
              </li>
            ))}
          </ul>
        </section>

        {/* Como funciona */}
        <section className={s.how} aria-labelledby="how-title">
          <h2 id="how-title" className={s.h2}>Como funciona</h2>
          <ol className={s.steps}>
            {STEPS.map((step, i) => (
              <li key={step.title} className={s.step}>
                <span className={s.stepNum} aria-hidden="true">{i + 1}</span>
                <div>
                  <h3 className={s.stepTitle}>{step.title}</h3>
                  <p className={s.stepText}>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/baralho-cigano" className={s.primaryDark}>Começar minha leitura</Link>
        </section>

        {/* Atendimento humano */}
        {wa && (
          <section className={s.human} aria-labelledby="human-title">
            <p className={s.eyebrowGold}>Atendimento com uma cartomante</p>
            <h2 id="human-title" className={s.h2Light}>Prefere conversar com uma pessoa?</h2>
            <p className={s.humanText}>
              As leituras do site são escritas por inteligência artificial. Se você quiser uma leitura feita por uma
              cartomante de verdade, fale com a gente pelo WhatsApp e veja a disponibilidade.
            </p>
            <div className={s.humanActions}>
              <a href={wa} target="_blank" rel="noopener noreferrer" className={s.whats}>Chamar no WhatsApp</a>
              <Link href="/sobre" className={s.ghostLight}>Quem atende</Link>
            </div>
          </section>
        )}

        {/* Outras leituras */}
        <section id="leituras" className={s.products} aria-labelledby="products-title">
          <h2 id="products-title" className={s.h2}>Outras leituras</h2>
          <div className={s.grid}>
            <article className={s.card}>
              <div className={s.art}>
                <span className={s.badge}>Grátis</span>
                <div className={s.wheel} aria-hidden="true"><ChartWheel chart={chart} /></div>
              </div>
              <h3 className={s.h3}>Mapa Astral</h3>
              <p className={s.desc}>Sol, Lua, Ascendente, casas e aspectos calculados para a data, a hora e a cidade em que você nasceu.</p>
              <p className={s.price}>Mapa grátis · leitura completa {formatBRL(PRICES["mapa-completo"])}</p>
              <Link href="/mapa-astral" className={s.cta}>Calcular meu mapa</Link>
            </article>

            <article className={s.card}>
              <div className={s.art}>
                <div className={s.numbers} aria-hidden="true">
                  <span className={s.ring} />
                  <span className={s.line} />
                  <span className={`${s.num} ${s.n1}`}>1</span>
                  <span className={`${s.num} ${s.n7}`}>7</span>
                  <span className={`${s.num} ${s.n22}`}>22</span>
                </div>
              </div>
              <h3 className={s.h3}>Numerologia</h3>
              <p className={s.desc}>Os números do seu nome e da sua data de nascimento: Caminho de Vida, Expressão, Motivação e o seu Ano Pessoal.</p>
              <p className={s.price}>Prévia grátis · leitura completa {formatBRL(PRICES.numerologia)}</p>
              <Link href="/numerologia" className={s.cta}>Descobrir meus números</Link>
            </article>
          </div>
        </section>

        <SiteFooter />
      </div>
    </main>
  );
}
