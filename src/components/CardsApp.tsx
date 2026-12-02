"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { sceneAssets, sceneLoops } from "@/lib/scene-assets";
import {
  Sparkles,
  Heart,
  Briefcase,
  Users,
  ChevronRight,
  Loader2,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";
import { CosmicBackground } from "@/components/CosmicBackground";
import { ReadingBoard } from "@/components/ReadingBoard";
import { SpreadBoard } from "@/components/SpreadBoard";
import { SPREADS, SpreadId } from "@/lib/spread-config";
import { formatBRL, PRICES, type PricedSpread } from "@/lib/pricing";
import { fetchReady } from "@/lib/fetch-ready";
import { PaymentModal } from "@/components/PaymentModal";
import { useElapsedMessage } from "@/components/useElapsedMessage";
import { setSoundPreference, useSoundPreference } from "@/lib/sound-preference";
import { getReadingFontSize, setReadingFontSize } from "@/lib/reading-font";
import { PersonaType, ThemeType, ReadingSessionPayload } from "@/types";

// Só a Cigana lê as cartas. Leituras antigas de outras personagens continuam abrindo (persona salva na sessão).
const PERSONA: PersonaType = "Cigana Tradicional";


// Visual da mesa da Cigana (vinho e dourado).
const LABEL = "mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#e8d6bc]";
const STEP = "inline-flex h-6 w-6 items-center justify-center rounded-full border border-[#c9a25a]/60 font-serif text-[13px] normal-case tracking-normal text-[#e3c07d]";
const INPUT = "w-full rounded-xl border border-[#4a2a30] bg-[#140b10] px-4 py-3.5 text-base text-[#f8eddc] placeholder-[#7d6b5b] transition-all focus:border-[#d8b46a] focus:outline-hidden focus:ring-1 focus:ring-[#d8b46a]";
const OPTION = "min-h-12 min-w-0 rounded-xl border p-3 text-left transition-colors cursor-pointer";
const OPTION_ON = "border-[#d8b46a] bg-[#3a1f26] text-[#f8eddc] shadow-md shadow-black/30";
const OPTION_OFF = "border-[#4a2a30] bg-[#140b10]/70 text-[#e3d3bd] hover:border-[#7a5040]";

const THEMES: { id: ThemeType; title: string; desc: string; icon: LucideIcon }[] = [
  {
    id: "Amor & Relacionamento",
    title: "Amor & Relacionamento",
    desc: "Relações, sentimentos e possibilidades de conversa.",
    icon: Heart,
  },
  {
    id: "Trabalho & Dinheiro",
    title: "Trabalho & Dinheiro",
    desc: "Trabalho, dinheiro e escolhas possíveis.",
    icon: Briefcase,
  },
  {
    id: "Amizades & Caminhos",
    title: "Amizades & Caminhos",
    desc: "Amizades, convivência e caminhos a considerar.",
    icon: Users,
  },
];

export default function CardsApp() {
  const soundPref = useSoundPreference();
  const [step, setStep] = useState<"form" | "reading">("form");
  const [userName, setUserName] = useState("");
  const [question, setQuestion] = useState("");
  const [spread, setSpread] = useState<SpreadId>("line5");
  const [readingDepth, setReadingDepth] = useState<"basic" | "complete">("basic");
  const [narrationChoice, setNarrationChoice] = useState<boolean | null>(null);
  const [initialNarration, setInitialNarration] = useState<boolean | undefined>();
  const [demoAccess, setDemoAccess] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  // Pix já confirmado desta consulta: uma nova tentativa (ex.: IA falhou) não cobra de novo.
  const [paidPaymentId, setPaidPaymentId] = useState<string | null>(null);
  const [recent, setRecent] = useState<{id:string;label:string}[]>([]);
  const [requestIdentity, setRequestIdentity] = useState<{requestId:string;requestKey:string} | null>(null);
  const inFlight = useRef(false);
  const selectedPersona = PERSONA;
  const [selectedTheme, setSelectedTheme] =
    useState<ThemeType>("Amor & Relacionamento");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState<"opening" | "concentrating" | "awakening">("opening");
  const waitMessage = useElapsedMessage(isLoading, [
    { at: 0, text: "" },
    { at: 10, text: "Embaralhando e lendo as cartas…" },
    { at: 25, text: "Escrevendo a interpretação para a sua pergunta…" },
    { at: 45, text: "As mesas maiores levam mais tempo. Continua em andamento…" },
    { at: 75, text: "Quase lá. Não feche esta página…" },
  ]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<ReadingSessionPayload | null>(
    null
  );
  const activePersona = step === "reading" && sessionData ? sessionData.persona : selectedPersona;
  const sceneTheme = activePersona === "Linha de Umbanda" ? "umbanda" : activePersona === "Cigana Tradicional" ? "cigano" : "cosmico";

  useEffect(() => {
    if (narrationChoice === null && soundPref !== null) {
      // Restore saved sound choice on form hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setNarrationChoice(soundPref);
    }
  }, [narrationChoice, soundPref]);

  useEffect(() => {
    document.documentElement.dataset.oraclePersona = sceneTheme;
    return () => { delete document.documentElement.dataset.oraclePersona; };
  }, [sceneTheme]);

  // Transição de concentração durante o carregamento: olhos abertos -> olhos fechados (concentrando)
  useEffect(() => {
    if (!isLoading) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingPhase("opening");
    const timer = window.setTimeout(() => {
      setLoadingPhase((curr) => (curr === "opening" ? "concentrating" : curr));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isLoading]);

  useEffect(() => {
    setReadingFontSize(getReadingFontSize());
    let active = true;
    queueMicrotask(() => {
    if (!active) return;
    try {
      const saved = JSON.parse(localStorage.getItem("oracle_recent") || "[]");
      if (Array.isArray(saved)) setRecent(saved.filter((item) => typeof item?.id === "string" && typeof item?.label === "string").slice(0, 20));
      const pending = JSON.parse(localStorage.getItem("oracle_pending") || "null");
      if (typeof pending?.identity?.requestId === "string" && typeof pending?.identity?.requestKey === "string" && Object.hasOwn(SPREADS,pending.spread) && pending.persona === PERSONA && THEMES.some((item) => item.id === pending.theme)) {
        setRequestIdentity(pending.identity);
        setUserName(pending.userName || ""); setQuestion(pending.question || "");
        setSelectedTheme(pending.theme);
        setSpread(pending.spread || "line5"); setDemoAccess(Boolean(pending.demoAccess));
        setReadingDepth(pending.readingDepth === "basic" ? "basic" : "complete");
        if (typeof pending.paymentId === "string") setPaidPaymentId(pending.paymentId);
        // Voltou do app do banco com um Pix em andamento: reabre o pagamento, que retoma o status.
        else if (pending.spread !== "line5" && localStorage.getItem(`oracle_payment_${pending.identity.requestId}`)) setPayOpen(true);
      }
    } catch { /* navegador sem armazenamento: a consulta atual continua funcional */ }
    });
    return () => { active = false; };
  }, []);

  const openSaved = async (id: string) => {
    setLoadingSaved(true);
    setIsLoading(true); setErrorMessage(null);
    try {
      const response = await fetchReady(`/api/reading/${id}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível abrir a consulta.");
      setLoadingPhase("awakening");
      await new Promise((resolve) => window.setTimeout(resolve, 450));
      setInitialNarration(narrationChoice ?? soundPref ?? undefined);
      setSessionData(data);
      setStep("reading");
      window.scrollTo({top:0});
    } catch (error) { setErrorMessage(error instanceof Error ? error.message : "Não foi possível abrir a consulta."); }
    finally { setIsLoading(false); }
  };

  // Volta da página da InfinitePay (/?pagamento=id): leitura de 5 cartas reabre com o pagamento na tela.
  // A mesa de 9/36 é retomada pelo oracle_pending acima.
  useEffect(() => {
    const returned = new URLSearchParams(window.location.search).get("pagamento");
    if (!returned) return;
    window.history.replaceState(null, "", window.location.pathname);
    fetch(`/api/payment/${encodeURIComponent(returned)}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((payment) => { if (payment?.kind === "unlock" && typeof payment.readingId === "string") void openSaved(payment.readingId); })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartReading = (e: React.FormEvent) => {
    e.preventDefault();
    void startReading();
  };

  const startReading = async (newPaidId?: string) => {
    if (inFlight.current) return;
    const paidId = newPaidId ?? paidPaymentId ?? undefined;
    if (!userName.trim()) {
      setErrorMessage("Por favor, digite o seu primeiro nome.");
      return;
    }
    const effectiveNarration = narrationChoice ?? soundPref;
    if (effectiveNarration === null) {
      setErrorMessage("Escolha se deseja começar com som ou sem som.");
      return;
    }

    setErrorMessage(null);
    // randomUUID exige contexto seguro; a rede local HTTP usa os mesmos bytes criptográficos.
    const uuid = () => typeof crypto.randomUUID === "function" ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (character) => (Number(character) ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> Number(character) / 4).toString(16));
    const identity = requestIdentity || { requestId: uuid(), requestKey: uuid() };
    setRequestIdentity(identity);
    const depth = spread === "box9" || spread === "grand36" ? readingDepth : "complete";
    try { localStorage.setItem("oracle_pending", JSON.stringify({identity,userName,question,persona:selectedPersona,theme:selectedTheme,spread,readingDepth:depth,demoAccess,paymentId:paidId})); } catch {}
    if (newPaidId) setPaidPaymentId(newPaidId);
    // 9 e 36 cartas: paga antes do sorteio (a IA só roda depois do Pix confirmado).
    if (spread !== "line5" && !demoAccess && !paidId) {
      setPayOpen(true);
      return;
    }

    setLoadingSaved(false);
    setIsLoading(true);
    inFlight.current = true;

    try {
      const response = await fetch("/api/reading/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: userName.trim(),
          persona: selectedPersona,
          theme: selectedTheme,
          question: question.trim(),
          spread, readingDepth: depth, demoAccess, paymentId: paidId, ...identity,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao consultar o oráculo.");
      }

      // Abre os olhos por um breve instante antes de abrir a mesa
      setLoadingPhase("awakening");
      await new Promise((resolve) => window.setTimeout(resolve, 650));

      setInitialNarration(effectiveNarration);
      setSessionData(data);
      const updated = [{id:data.id,label:`${data.userName} · ${SPREADS[data.spread as SpreadId || "line5"].title}`}, ...recent.filter((item) => item.id !== data.id)].slice(0,20);
      setRecent(updated); setRequestIdentity(null); setPaidPaymentId(null);
      try { localStorage.setItem("oracle_recent",JSON.stringify(updated)); localStorage.removeItem("oracle_pending"); localStorage.removeItem(`oracle_payment_${identity.requestId}`); } catch {}
      setStep("reading");
      window.scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      console.error("Falha ao iniciar leitura:", err);
      setErrorMessage(
        err instanceof Error ? err.message : "Erro de conexão com o oráculo. Tente novamente."
      );
    } finally {
      inFlight.current = false;
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSessionData(null);
    setInitialNarration(undefined);
    setStep("form");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const loadingAssets = sceneAssets(selectedPersona);
  const loadingLoop = sceneLoops(selectedPersona).concentrating;

  return (
    <main
      data-oracle-persona={sceneTheme}
      className={`min-h-screen w-full min-w-0 relative flex flex-col ${
        step === "reading"
          ? "items-stretch justify-start p-0"
          : "items-center justify-center p-4 sm:p-6 lg:p-8"
      }`}
    >
      {sceneTheme === "cosmico" && <CosmicBackground />}

      {step === "reading" && sessionData ? (
        sessionData.sections ? (
          <SpreadBoard key={sessionData.id} session={sessionData} onReset={handleReset} initialNarration={initialNarration} />
        ) : (
          <ReadingBoard key={sessionData.id} initialSession={sessionData} onReset={handleReset} initialNarration={initialNarration} />
        )
      ) : (
        /* FORMULÁRIO DE ENTRADA (PASSO 1) */
        <div
          ref={(element) => {
            if (element) element.inert = isLoading;
          }}
          className="w-full min-w-0 max-w-2xl lg:max-w-5xl my-2 lg:my-6"
        >
          <nav className="mb-4 flex items-center justify-between text-sm">
            <Link href="/" className="inline-flex min-h-11 items-center gap-2 font-serif text-[#f3e7d3] hover:text-[#e3c07d]">
              <span className="text-[#e3c07d]" aria-hidden="true">✦</span> Oráculo Cósmico
            </Link>
            <Link href="/como-funciona" className="min-h-11 inline-flex items-center text-[#c9b49a] underline underline-offset-4 hover:text-[#f3e7d3]">
              Como funciona
            </Link>
          </nav>

          <div className="overflow-hidden rounded-3xl border border-[#4a2a30] bg-[#1d1117]/92 shadow-2xl shadow-black/50 backdrop-blur-md">
            {/* Apresentação da Cigana */}
            <header className="relative isolate overflow-hidden border-b border-[#4a2a30]">
              <Image
                src={sceneAssets(PERSONA).scene}
                alt=""
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="-z-10 object-cover object-[50%_22%] opacity-75"
              />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#1d1117] via-[#1d1117]/70 to-[#1d1117]/10" />
              <div className="px-5 pb-6 pt-40 sm:px-8 sm:pt-56 lg:px-10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#e3c07d]">Baralho Cigano · Lenormand</p>
                <h1 className="mt-2 font-serif text-3xl leading-tight text-[#f8eddc] sm:text-4xl lg:text-5xl">
                  Sente-se à mesa da Cigana
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#d9c8b2] sm:text-base">
                  Conte o que está no seu coração. Ela embaralha, tira as cartas e lê cada uma para a sua pergunta.
                </p>
              </div>
            </header>

            <form onSubmit={handleStartReading} className="w-full min-w-0 space-y-7 p-5 sm:p-8 lg:p-10">
              {recent.length > 0 && (
                <details className="rounded-2xl border border-[#4a2a30] bg-[#140b10]/70 p-4 text-sm">
                  <summary className="cursor-pointer font-medium text-[#e3c07d]">
                    Minhas leituras neste aparelho ({recent.length})
                  </summary>
                  <p className="mt-1.5 text-xs text-[#a8957f]">
                    Você pode reabrir estas leituras por até 30 dias neste mesmo navegador.
                  </p>
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {recent.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        disabled={isLoading}
                        onClick={() => openSaved(item.id)}
                        className="min-h-11 truncate rounded-xl border border-[#4a2a30] bg-[#1d1117] px-3 py-2 text-left text-xs text-[#f3e7d3] transition-colors hover:border-[#c9a25a] cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </details>
              )}

              {requestIdentity && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#c9a25a]/40 bg-[#3a2418]/40 p-4 text-sm text-[#f3e7d3]">
                  <span>{paidPaymentId
                    ? "Pagamento confirmado. Toque em “Concluir a mesma consulta” para abrir a sua mesa."
                    : spread !== "line5" && !demoAccess
                    ? "Sua consulta está guardada. Conclua o pagamento para abrir a mesa."
                    : "Sua leitura ainda está sendo preparada. Se tentar novamente, as mesmas cartas serão usadas."}</span>
                  {!paidPaymentId && <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setRequestIdentity(null);
                      try {
                        localStorage.removeItem("oracle_pending");
                      } catch {}
                    }}
                    className="shrink-0 text-xs underline disabled:opacity-40"
                  >
                    Começar outra leitura
                  </button>}
                </div>
              )}

              <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
                <fieldset disabled={Boolean(requestIdentity)} className="min-w-0 space-y-7 disabled:opacity-70 lg:col-span-7">
                  <div>
                    <label htmlFor="userName" className={LABEL}>
                      <span className={STEP}>1</span> Como você se chama?
                    </label>
                    <input
                      id="userName"
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      placeholder="Seu primeiro nome"
                      maxLength={40}
                      required
                      autoComplete="given-name"
                      className={INPUT}
                    />
                  </div>

                  <fieldset className="min-w-0">
                    <legend className={LABEL}>
                      <span className={STEP}>2</span> Sobre o que você quer perguntar?
                    </legend>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {THEMES.map((item) => {
                        const Icon = item.icon;
                        const isSelected = selectedTheme === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedTheme(item.id)}
                            aria-pressed={isSelected}
                            className={`${OPTION} ${isSelected ? OPTION_ON : OPTION_OFF}`}
                          >
                            <span className="flex items-center gap-2 text-sm font-semibold">
                              <Icon className={`h-4 w-4 shrink-0 ${isSelected ? "text-[#e3c07d]" : "text-[#a8957f]"}`} />
                              {item.title}
                            </span>
                            <span className="mt-1 block text-xs leading-snug text-[#bba98f]">{item.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div>
                    <label htmlFor="question" className={LABEL}>
                      <span className={STEP}>3</span> Sua pergunta <span className="font-normal normal-case tracking-normal text-[#a8957f]">(opcional)</span>
                    </label>
                    <textarea
                      id="question"
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      maxLength={500}
                      rows={3}
                      placeholder="Ex.: Ele ainda pensa em mim? Devo aceitar a proposta?"
                      className={INPUT}
                    />
                  </div>
                </fieldset>

                <div className="min-w-0 space-y-6 lg:col-span-5 lg:rounded-2xl lg:border lg:border-[#4a2a30] lg:bg-[#140b10]/60 lg:p-6">
                  <fieldset className="min-w-0">
                    <legend className={LABEL}>
                      <span className={STEP}>4</span> Quantas cartas abrir?
                    </legend>
                    <div className="grid grid-cols-2 gap-2.5">
                      {Object.entries(SPREADS).filter(([id]) => id in PRICES).map(([id, item]) => (
                        <button
                          key={id}
                          type="button"
                          disabled={Boolean(requestIdentity)}
                          aria-pressed={spread === id}
                          onClick={() => {
                            setSpread(id as SpreadId);
                            setDemoAccess(false);
                          }}
                          className={`${OPTION} ${spread === id ? OPTION_ON : OPTION_OFF}`}
                        >
                          <span className="block text-sm font-semibold">{item.title}</span>
                          <span className="mt-0.5 block text-xs text-[#e3c07d]">
                            {id === "line5" ? `3 grátis · completa ${formatBRL(PRICES.line5)}` : formatBRL(PRICES[id as PricedSpread])}
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {spread === "box9" || spread === "grand36" ? (
                    <fieldset disabled={Boolean(requestIdentity)} className="min-w-0 disabled:opacity-70">
                      <legend className={LABEL}>Profundidade da leitura</legend>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <button
                          type="button"
                          aria-pressed={readingDepth === "basic"}
                          onClick={() => setReadingDepth("basic")}
                          className={`${OPTION} ${readingDepth === "basic" ? OPTION_ON : OPTION_OFF}`}
                        >
                          <strong className="block text-sm">Básico</strong>
                          <span className="text-xs text-[#bba98f]">Leitura das linhas e síntese geral.</span>
                        </button>
                        <button
                          type="button"
                          aria-pressed={readingDepth === "complete"}
                          onClick={() => setReadingDepth("complete")}
                          className={`${OPTION} ${readingDepth === "complete" ? OPTION_ON : OPTION_OFF}`}
                        >
                          <strong className="block text-sm">Completo</strong>
                          <span className="text-xs text-[#bba98f]">
                            {spread === "box9"
                              ? "Linhas, colunas, centro, diagonais e síntese."
                              : "Linhas, vizinhança do tema, quatro cantos e síntese."}
                          </span>
                        </button>
                      </div>
                    </fieldset>
                  ) : null}

                  <p className="rounded-xl border border-[#c9a25a]/30 bg-[#3a2418]/35 p-3.5 text-sm leading-relaxed text-[#ead9c0]">
                    {spread === "line5"
                      ? `As 3 primeiras cartas são grátis. Se quiser a leitura completa, ela custa ${formatBRL(PRICES.line5)} no Pix ou cartão.`
                      : `Esta mesa custa ${formatBRL(PRICES[spread as PricedSpread])} no Pix ou cartão. As cartas são tiradas assim que o pagamento é confirmado.`}
                  </p>

                  <fieldset className="min-w-0">
                    <legend className={LABEL}>Quer ouvir a voz da Cigana?</legend>
                    <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Som da consulta">
                      <button
                        type="button"
                        aria-pressed={(narrationChoice ?? soundPref) === true}
                        onClick={() => {
                          setNarrationChoice(true);
                          setSoundPreference(true);
                        }}
                        className={`${OPTION} text-sm font-medium ${(narrationChoice ?? soundPref) === true ? OPTION_ON : OPTION_OFF}`}
                      >
                        Sim, com som
                      </button>
                      <button
                        type="button"
                        aria-pressed={(narrationChoice ?? soundPref) === false}
                        onClick={() => {
                          setNarrationChoice(false);
                          setSoundPreference(false);
                        }}
                        className={`${OPTION} text-sm font-medium ${(narrationChoice ?? soundPref) === false ? OPTION_ON : OPTION_OFF}`}
                      >
                        Só o texto
                      </button>
                    </div>
                  </fieldset>

                  {errorMessage && (
                    <div className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/70 p-3 text-xs text-rose-200">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-b from-[#ecd08f] to-[#c9a25a] px-6 text-base font-bold text-[#24131a] shadow-lg shadow-black/40 transition hover:brightness-105 disabled:opacity-50 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Preparando sua consulta…</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-5 w-5" />
                        <span>
                          {requestIdentity
                            ? "Concluir a mesma consulta"
                            : `Tirar ${SPREADS[spread].count} cartas`}
                        </span>
                        <ChevronRight className="h-4 w-4" />
                      </>
                    )}
                  </button>

                  <p className="text-xs leading-relaxed text-[#a8957f]">
                    Leitura simbólica do Baralho Cigano (Petit Lenormand), escrita por inteligência artificial a partir das
                    cartas tiradas. Não determina o futuro nem substitui orientação médica, psicológica, jurídica ou financeira.
                  </p>
                </div>
              </div>
            </form>
          </div>

          <nav aria-label="Outras leituras" className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/mapa-astral" className="min-h-12 rounded-2xl border border-[#4a2a30] bg-[#1d1117]/80 px-4 py-3 text-sm text-[#f3e7d3] hover:border-[#c9a25a]">
              <span className="block font-semibold">Mapa Astral</span>
              <span className="block text-xs text-[#a8957f]">Seu mapa grátis</span>
            </Link>
            <Link href="/numerologia" className="min-h-12 rounded-2xl border border-[#4a2a30] bg-[#1d1117]/80 px-4 py-3 text-sm text-[#f3e7d3] hover:border-[#c9a25a]">
              <span className="block font-semibold">Numerologia</span>
              <span className="block text-xs text-[#a8957f]">Seus números pessoais</span>
            </Link>
          </nav>
        </div>
      )}

      {/* TELA CENTRAL DE CONCENTRAÇÃO / CARREGAMENTO (Olhos abertos -> Olhos fechados concentrando -> Abre os olhos ao concluir) */}
      {requestIdentity && spread !== "line5" && (
        <PaymentModal
          isOpen={payOpen}
          onClose={() => setPayOpen(false)}
          persona={selectedPersona}
          kind="prepaid"
          readingId={requestIdentity.requestId}
          spread={spread as PricedSpread}
          onPaid={(payment) => { setPayOpen(false); void startReading(payment.id); }}
        />
      )}

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 sm:p-6 backdrop-blur-md"
        >
          <div className="flex w-full max-w-lg flex-col items-center text-center">
            <div
              className="consultation-preparing-portrait relative h-[min(64dvh,470px)] w-full overflow-hidden rounded-3xl border border-amber-300/45 bg-slate-950 shadow-[0_0_50px_rgba(230,189,120,0.22)]"
              style={{
                backgroundImage: `radial-gradient(ellipse at 50% 30%, ${loadingAssets.accent}40, #120b16 78%)`,
              }}
            >
              {/* Cena base (olhos abertos) */}
              <Image
                src={loadingAssets.scene}
                alt=""
                fill
                sizes="(max-width: 640px) 92vw, 512px"
                className="object-cover object-top"
                priority
              />
              {/* Cena concentrando (olhos fechados) durante a preparação */}
              <Image
                src={loadingAssets.sceneConcentrating}
                alt=""
                fill
                sizes="(max-width: 640px) 92vw, 512px"
                className={`object-cover object-top transition-opacity duration-500 ${
                  loadingPhase === "concentrating" ? "opacity-100" : "opacity-0"
                }`}
                priority
              />
              {loadingLoop && (
                <video
                  src={loadingLoop}
                  muted
                  loop
                  playsInline
                  autoPlay
                  className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ${
                    loadingPhase === "concentrating" ? "opacity-100" : "opacity-0"
                  }`}
                />
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-slate-950 via-slate-950/60 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-amber-200">
                <span>✦ {selectedPersona}</span>
                <span>
                  {loadingPhase === "opening"
                    ? "A mesa se abre"
                    : loadingPhase === "concentrating"
                    ? "Concentrando…"
                    : "Mesa pronta"}
                </span>
              </div>
            </div>

            <h2 className="mt-5 font-serif text-2xl sm:text-3xl text-amber-100">
              {loadingSaved
                ? "Abrindo sua leitura"
                : loadingPhase === "opening"
                ? "A mesa se abre…"
                : loadingPhase === "concentrating"
                ? "Concentrando na sua leitura…"
                : "Sua mesa está pronta"}
            </h2>
            <p className="mt-2.5 max-w-md text-sm sm:text-base leading-relaxed text-slate-200">
              {loadingSaved
                ? "Buscando a leitura que você já começou."
                : loadingPhase === "awakening"
                ? "As cartas foram dispostas na mesa. Entrando na sua consulta…"
                : "Sua leitura está sendo preparada com atenção. Em instantes, os olhos se abrem e você poderá revelar as cartas no seu ritmo."}
            </p>
            {loadingPhase === "concentrating" && waitMessage && (
              <p aria-live="polite" className="mt-2 max-w-md text-sm leading-relaxed text-slate-300/80">{waitMessage}</p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
