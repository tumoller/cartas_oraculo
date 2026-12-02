import Link from "next/link";
import { OWNER_NAME, whatsappLink } from "@/lib/contact";
import s from "./SiteFooter.module.css";

/** Rodapé das páginas editoriais: links, contato e de quem é a cobrança. */
export default function SiteFooter() {
  const wa = whatsappLink("Olá! Vim pelo site Oráculo Cósmico e preciso de ajuda.");
  return (
    <footer className={s.footer}>
      <nav className={s.links} aria-label="Rodapé">
        <Link href="/baralho-cigano">Baralho Cigano</Link>
        <Link href="/mapa-astral">Mapa Astral</Link>
        <Link href="/numerologia">Numerologia</Link>
        <Link href="/como-funciona">Como funciona</Link>
        <Link href="/sobre">Quem somos</Link>
        {wa && <a href={wa} target="_blank" rel="noopener noreferrer">Atendimento no WhatsApp</a>}
      </nav>
      <p>Os pagamentos são processados pela InfinitePay e aparecem em nome de {OWNER_NAME}, criador do Oráculo Cósmico.</p>
      <p>Leituras para autoconhecimento e entretenimento. Não substituem orientação médica, psicológica, jurídica ou financeira.</p>
      <p>© {new Date().getFullYear()} Oráculo Cósmico</p>
    </footer>
  );
}
