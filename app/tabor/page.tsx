import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CAMP } from "@/lib/config";
import { YouTube } from "@/components/ui/YouTube";
import { Reveal } from "@/components/ui/Reveal";
import { AccordionItem } from "@/components/ui/Accordion";
import CampGallery from "@/components/CampGallery";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: `Leap Camp ${CAMP.year}: tábor pro děti ${CAMP.ageRange}`,
  description:
    "Tábor, ze kterého si děti neodvezou jen zážitky. Odvezou si dovednosti, kamarády a větší důvěru v sebe.",
  path: "/tabor",
  image: "/images/camp-fotky/camp-01.webp",
  imageAlt: `Leap Camp ${CAMP.year} - letní parkourový tábor pro děti`,
});

const ctaButton =
  "inline-flex items-center justify-center rounded-full bg-brand px-7 py-3.5 font-semibold text-white shadow-lg shadow-brand/30 transition-[background-color,transform] duration-200 hover:bg-brand-dark active:scale-[0.98]";

const eyebrow = "text-sm font-semibold uppercase tracking-[0.18em] text-brand";
const sectionTitle = "mt-3 text-3xl font-extrabold leading-tight md:text-5xl";
const chip = "rounded-full px-3 py-1.5 text-sm font-semibold";

const HERO_FACTS = [
  ["Termín", CAMP.dates],
  ["Místo", CAMP.venue],
  ["Věk", CAMP.ageRange],
  ["Cena", CAMP.price],
] as const;

const CAMP_STATS = [
  ["10+ let", "budování parkourové komunity"],
  ["stovky", "dětí prošly našimi tréninky"],
  ["15 členů", "týmu na posledním ročníku"],
  ["7 dní", "pohybu a dobrodružství"],
] as const;

const GROWTH_STEPS = [
  ["1", "„Tohle nedám.“", "Na začátku může dítě stát před překážkou a nevěřit si."],
  ["2", "Zkusí to. A znovu.", "Nepovede se to. Učí se nevzdávat a postupovat krok za krokem."],
  ["3", "„Já jsem to fakt zvládl!“", "Právě tyhle okamžiky chceme dětem vytvářet."],
] as const;

const ACTIVITY_ITEMS = [
  "bojové sporty",
  "lukostřelba",
  "frisbee",
  "míčové hry",
  "natáčení videí",
  "týmové výzvy",
  "NERF",
  "a další",
];

const EQUIPMENT_ITEMS = [
  "velký AirTrack",
  "trampolíny",
  "bedny",
  "lešení",
  "žíněnky",
  "dopadové plochy",
  "překážky",
];

const SAFETY_STEPS = [
  "Nejdříve základní pohyb.",
  "Potom jednodušší varianta.",
  "A teprve když je dítě připravené, postupuje dál.",
];

const PRICE_INCLUDES = [
  "ubytování na celý pobyt",
  "celodenní strava a pitný režim",
  "kompletní program",
  "parkourové tréninky",
  "využití parkourového vybavení",
  "další sportovní aktivity",
  "celotáborová hra",
  "zdravotník",
  "fotografie z tábora",
  "závěrečné táborové video",
];

const VALUES = [
  "Nevzdávat se",
  "Překonávat strach",
  "Podporovat jeden druhého",
  "Pracovat na sobě",
];

const FAQ_ITEMS: { question: string; answer: string }[] = [
  {
    question: "Moje dítě nikoho nezná?",
    answer:
      "To vůbec nevadí. Tábor je prostředí, kde se děti velmi rychle seznamují prostřednictvím týmů, her a společných tréninků.",
  },
  {
    question: "Nikdy nedělalo parkour?",
    answer:
      "Nevadí. Leap Camp je určený začátečníkům i pokročilým a dítě trénuje podle své úrovně.",
  },
  {
    question: "Neumí salto?",
    answer: "Nemusí. Salta nejsou podmínkou účasti.",
  },
  {
    question: "Bojí se některého triku?",
    answer:
      "Do žádného triku dítě nenutíme. Postupuje vlastním tempem a trenér mu pomůže přes jednodušší varianty.",
  },
  {
    question: "Je naopak hodně pokročilé?",
    answer:
      "I zkušenější děti dostávají odpovídající výzvy a mohou pracovat na náročnějších dovednostech.",
  },
  {
    question: "Co si dítě z tábora odveze?",
    answer:
      "Nové pohybové dovednosti, kamarády, zážitky, táborové fotografie a video a zkušenost s překonáváním vlastních hranic.",
  },
];

const GALLERY = Array.from({ length: 41 }, (_, index) => {
  const number = String(index + 1).padStart(2, "0");
  return {
    src: `/images/camp-fotky/camp-${number}.webp`,
    alt: `Fotka z Leap Campu ${CAMP.year} - moment ${index + 1}`,
  };
});

const REVIEWS = [
  {
    name: "had rychly",
    text: "Kreativní pohyb a spousta zábavy",
    avatar: "/images/camp-fotky/camp-14.webp",
  },
  {
    name: "Jitka Klofáčová",
    text: "Příjemní vedoucí, skvělý program, spousta pohybu. Doporučuji všem, kdo se neradi nudí.",
    avatar: "/images/camp-fotky/camp-10.webp",
  },
  {
    name: "Danielpk8",
    text: "Úžasný trenéři, děti je milují, díky za ně",
    avatar: "/images/camp-fotky/camp-17.webp",
  },
  {
    name: "Magdalena Klofáčová",
    text: "Skvělí vedoucí, parádní program a každý den plný pohybu, her a zábavy. Každý rok si odvezeš nové dovednosti, kamarády a spoustu nezapomenutelných zážitků.",
    avatar: "/images/camp-fotky/camp-21.webp",
  },
  {
    name: "Daniel Pospíchal",
    text: "Nejlepší parkourový tým na Vysočině. Vše dělají srdcem a vedou nové generace k pohybu a lásce ke sportu obecně.",
    avatar: "/images/camp-fotky/camp-31.webp",
  },
];

const PAST_VIDEOS = [
  { id: "4JbXQMijJqk", title: "LeapCamp — video z minulého ročníku" },
  { id: "O3EM_bFs9fQ", title: "LeapCamp — video z předchozího ročníku" },
  { id: "e62WhbJx5YA", title: "LeapCamp — video ze staršího ročníku" },
];

function Stars() {
  return (
    <div className="flex gap-0.5 text-amber-400" aria-label="5 z 5 hvězdiček">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
          <path d="M12 2l2.94 6.26 6.56 1.01-4.75 4.38L17.9 20 12 16.6 6.1 20l1.15-6.35L2.5 9.27l6.56-1.01L12 2z" />
        </svg>
      ))}
    </div>
  );
}

export default function TaborPage() {
  return (
    <div>
      {/* 1. Úvod: slib, fakta, tlačítko */}
      <section className="relative isolate flex min-h-[78svh] items-end overflow-hidden bg-navy">
        <Image
          src="/images/camp-fotky/camp-40.webp"
          alt="Parta na Leap Campu vyhazuje kamaráda do vzduchu"
          fill
          priority
          className="-z-20 object-cover object-[62%_35%]"
          sizes="100vw"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/35 to-transparent" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/75 via-navy/25 to-transparent" />
        <div className="container-site pb-8 pt-24 md:pb-12 md:pt-32">
          <div>
            <p className="inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white backdrop-blur">
              {CAMP.edition} · parkourový tábor pro děti {CAMP.ageRange}
            </p>
            <h1 className="mt-5 text-5xl font-black leading-[1.02] text-white md:text-7xl">
              Leap Camp {CAMP.year}
            </h1>
            <p className="mt-5 max-w-2xl text-xl font-semibold leading-snug text-white md:text-2xl">
              Tábor, ze kterého si děti neodvezou jen zážitky. Odvezou si
              dovednosti, kamarády a větší důvěru v sebe.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/tabor/prihlaska" className={ctaButton}>
                Chci jet na Leap Camp
              </Link>
              <a
                href="#video"
                className="inline-flex items-center justify-center rounded-full border border-white/40 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Podívat se na video
              </a>
            </div>
            <p className="mt-4 text-sm font-medium text-white/85">
              <span className="text-amber-300">★★★★★</span> 5,0 na Google (5 hodnocení) ·
              počet míst je omezený
            </p>
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/20 backdrop-blur lg:grid-cols-4">
            {HERO_FACTS.map(([label, value]) => (
              <div key={label} className="bg-navy/70 px-4 py-3 md:px-5 md:py-4">
                <dt className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                  {label}
                </dt>
                <dd className="mt-1 text-sm font-semibold leading-snug text-white md:text-base">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 2. Důkaz */}
      <section className="border-b border-slate-100 py-8">
        <dl className="container-site grid grid-cols-2 gap-6 lg:grid-cols-4">
          {CAMP_STATS.map(([value, label]) => (
            <div key={label} className="text-center">
              <dt className="sr-only">{label}</dt>
              <dd className="text-3xl font-black text-navy md:text-4xl">{value}</dd>
              <p className="mt-1 text-sm text-steel/80">{label}</p>
            </div>
          ))}
        </dl>
      </section>

      {/* 3. Proč */}
      <section className="py-16 md:py-24">
        <div className="container-site">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className={eyebrow}>Proč Leap Camp</p>
              <h2 className={sectionTitle}>
                Neučíme děti jen salta. Učíme je překonávat sebe samé.
              </h2>
            </div>
          </Reveal>
          <ol className="mt-12 grid gap-5 md:grid-cols-3">
            {GROWTH_STEPS.map(([number, title, text], i) => (
              <li key={number}>
                <Reveal delay={i * 0.08} className="h-full">
                  <div className="h-full rounded-3xl bg-slate-50 p-7">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-brand font-bold text-white">
                      {number}
                    </span>
                    <h3 className="mt-5 text-xl font-bold">{title}</h3>
                    <p className="mt-2 leading-relaxed text-steel">{text}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Program */}
      <section className="bg-slate-50 py-16 md:py-24">
        <div className="container-site">
          <Reveal>
            <div className="max-w-3xl">
              <p className={eyebrow}>Program</p>
              <h2 className={sectionTitle}>
                50 % parkour. 50 % program, který pomáhají vybírat samotné děti.
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-5 lg:grid-cols-6">
            <Reveal className="lg:col-span-3">
              <article className="h-full overflow-hidden rounded-3xl bg-white shadow-sm">
                <div className="relative aspect-[16/10]">
                  <Image
                    src="/images/leapcamp-selected/leapcamp-first-jump.webp"
                    alt="Dítě skáče přes parkourovou překážku na Leap Campu"
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                </div>
                <div className="p-7">
                  <h3 className="text-2xl font-bold">Parkour podle úrovně dítěte</h3>
                  <p className="mt-3 leading-relaxed">
                    Někdo se během týdne naučí svůj první bezpečný parkourový skok,
                    jiný pracuje na saltu vzad. Nesrovnáváme děti mezi sebou.
                  </p>
                </div>
              </article>
            </Reveal>
            <Reveal delay={0.06} className="lg:col-span-3">
              <article className="h-full overflow-hidden rounded-3xl bg-white shadow-sm">
                <div className="relative aspect-[16/10]">
                  <Image
                    src="/images/camp-fotky/camp-16.webp"
                    alt="Děti při NERF bitvě na Leap Campu"
                    fill
                    className="object-cover"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                  />
                </div>
                <div className="p-7">
                  <h3 className="text-2xl font-bold">Zbytek si vybírají děti</h3>
                  <p className="mt-3 leading-relaxed">
                    Už před táborem nám v dotazníku řeknou, co chtějí zažít.
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {ACTIVITY_ITEMS.map((item) => (
                      <li key={item} className={`${chip} bg-slate-100 text-navy`}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            </Reveal>

            <Reveal className="lg:col-span-6">
              <article className="relative isolate overflow-hidden rounded-3xl bg-navy p-7 md:p-12">
                <Image
                  src="/images/camp-fotky/camp-33.webp"
                  alt=""
                  fill
                  className="-z-20 object-cover"
                  sizes="(min-width: 1024px) 1120px, 100vw"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/85 to-navy/35" />
                <div className="max-w-2xl">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">
                    Téma {CAMP.year}
                  </p>
                  <h3 className="mt-2 text-4xl font-black uppercase tracking-wide text-white md:text-5xl">
                    Star Wars
                  </h3>
                  <p className="mt-4 leading-relaxed text-slate-100">
                    Byla objevena tajemná Hvězdná brána. Děti se stanou průzkumnou
                    jednotkou, každý den cestují do nového světa, plní mise v
                    týmech a postupně odhalují příběh. Ve vesmíru se probouzí síla,
                    kterou zastaví jen společně.
                  </p>
                </div>
              </article>
            </Reveal>

            <Reveal className="lg:col-span-3">
              <article className="h-full rounded-3xl bg-white p-7 shadow-sm">
                <h3 className="text-2xl font-bold">Parkourové hřiště si vezeme s sebou</h3>
                <p className="mt-3 leading-relaxed">
                  Trenéři připravují zázemí celý den ještě před příjezdem dětí.
                </p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {EQUIPMENT_ITEMS.map((item) => (
                    <li key={item} className={`${chip} bg-brand/10 text-navy`}>
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
            <Reveal delay={0.06} className="lg:col-span-3">
              <article className="h-full rounded-3xl bg-white p-7 shadow-sm">
                <h3 className="text-2xl font-bold">A možná to nejdůležitější: parta</h3>
                <p className="mt-3 leading-relaxed">
                  Salto se může dítě naučit i jinde. Ale vzpomínka na partu lidí,
                  se kterými ho poprvé zvládlo, může zůstat celý život. Děti si
                  fandí a zkušenější pomáhají začátečníkům.
                </p>
              </article>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. Obavy rodičů */}
      <section className="py-16 md:py-24">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className={eyebrow}>Pro rodiče</p>
            <h2 className={sectionTitle}>„Ale moje dítě parkour neumí…“</h2>
            <p className="mt-5 text-lg leading-relaxed">
              To vůbec nevadí. Nemusí umět salto ani přemet a nemusí před táborem
              chodit na kroužek. Jezdí k nám začátečníci i pokročilí.
            </p>
            <h3 className="mt-8 text-xl font-bold">Bezpečný progres před riskováním</h3>
            <ol className="mt-4 space-y-3">
              {SAFETY_STEPS.map((step, i) => (
                <li key={step} className="flex items-center gap-4 rounded-2xl bg-slate-50 px-4 py-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <span className="font-medium text-navy">{step}</span>
                </li>
              ))}
            </ol>
            <p className="mt-4 leading-relaxed">
              Do žádného triku dítě netlačíme. Na táboře je zkušený tým vedoucích a
              zdravotník.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-xl">
              <Image
                src="/images/camp-fotky/camp-10.webp"
                alt="Dítě jede po laně na Leap Campu"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Video a fotky */}
      <section id="video" className="scroll-mt-20 bg-navy py-16 md:py-24">
        <div className="container-site">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-200">
                Atmosféra
              </p>
              <h2 className={`${sectionTitle} text-white`}>
                Podívejte se, jak to opravdu vypadá
              </h2>
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <div className="mx-auto mt-10 max-w-4xl">
              <YouTube id={PAST_VIDEOS[0].id} title={PAST_VIDEOS[0].title} />
            </div>
            <div className="mx-auto mt-5 grid max-w-4xl gap-5 sm:grid-cols-2">
              {PAST_VIDEOS.slice(1).map((video) => (
                <YouTube key={video.id} id={video.id} title={video.title} />
              ))}
            </div>
          </Reveal>
        </div>
        <div className="mx-auto w-full max-w-[1800px] px-5 lg:px-8">
          <CampGallery photos={GALLERY} />
        </div>
      </section>

      {/* 7. Recenze */}
      <section className="py-16 md:py-24">
        <div className="container-site">
          <Reveal>
            <div className="text-center">
              <h2 className="text-3xl font-extrabold md:text-5xl">Co říkají rodiče a děti</h2>
              <div className="mt-4 flex items-center justify-center gap-3">
                <Stars />
                <p className="text-sm text-steel">5,0 · 5 hodnocení na Google</p>
              </div>
            </div>
          </Reveal>
          <div className="review-carousel-mask mt-10 overflow-hidden">
            <div className="review-carousel-track flex w-max gap-6">
              {[...REVIEWS, ...REVIEWS].map((review, i) => (
                <figure
                  key={`${review.name}-${i}`}
                  className="flex w-[82vw] max-w-[360px] shrink-0 flex-col rounded-3xl bg-slate-50 p-6 sm:w-[340px]"
                >
                  <Stars />
                  <blockquote className="mt-4 flex-1 leading-relaxed text-navy">
                    {review.text}
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-slate-200">
                      <Image
                        src={review.avatar}
                        alt=""
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                    <span className="text-sm font-semibold text-navy">{review.name}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Cena */}
      <section id="cena" className="scroll-mt-20 bg-slate-50 py-16 md:py-24">
        <div className="container-site">
          <Reveal>
            <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-navy/10 lg:grid-cols-[0.9fr_1.1fr]">
              <div className="bg-navy p-8 md:p-12">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-200">
                  Cena Leap Campu {CAMP.year}
                </p>
                <p className="mt-3 text-6xl font-black text-white">{CAMP.price}</p>
                <p className="mt-3 text-slate-200">
                  {CAMP.dates} · {CAMP.ageRange}
                </p>
                <p className="mt-1 text-slate-200">{CAMP.venue}</p>
                <Link href="/tabor/prihlaska" className={`${ctaButton} mt-8 w-full sm:w-auto`}>
                  Přihlásit dítě
                </Link>
                <p className="mt-4 text-sm text-slate-300">
                  Počet míst je omezený kapacitou tábora.
                </p>
                <Link
                  href="/tabor/informace"
                  className="mt-2 inline-block text-sm font-semibold text-white underline underline-offset-4"
                >
                  Další informace a podmínky
                </Link>
              </div>
              <div className="p-8 md:p-12">
                <h2 className="text-2xl font-bold md:text-3xl">V ceně je všechno</h2>
                <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {PRICE_INCLUDES.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-navy">
                      <span aria-hidden className="font-bold text-brand">✓</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-8 rounded-2xl bg-slate-50 px-5 py-4 text-lg font-bold text-navy">
                  A hlavně: pocit, že dítě dokáže víc, než si předtím myslelo.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. Kdo jsme */}
      <section className="py-16 md:py-24">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl shadow-lg">
              <Image
                src="/images/camp-fotky/camp-02.webp"
                alt="Parta trenérů Leap Campu"
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <p className={eyebrow}>Kdo jsme</p>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight md:text-4xl">
              Jednou za rok se naše původní parta znovu sejde.
            </h2>
            <p className="mt-5 leading-relaxed">
              V roce 2014 jsme byli obyčejní kluci a holky ze základní školy, které
              spojovala vášeň pro parkour. Dnes chceme další generaci předat to,
              co dal parkour nám.
            </p>
            <p className="mt-4 leading-relaxed">
              Děti vidí, že umíme salta, ale i to, že jsme je neuměli odjakživa.
              Jsme pro ně vzory, které udělají chybu a dokážou se jí zasmát.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {VALUES.map((item) => (
                <li key={item} className={`${chip} bg-slate-100 text-navy`}>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 10. Otázky */}
      <section className="bg-slate-50 py-16 md:py-24">
        <div className="container-site">
          <Reveal>
            <h2 className="text-center text-3xl font-extrabold md:text-5xl">Co když…</h2>
            <div className="mx-auto mt-10 max-w-3xl space-y-3 [&>div]:bg-white">
              {FAQ_ITEMS.map((item) => (
                <AccordionItem key={item.question} title={item.question}>
                  <p>{item.answer}</p>
                </AccordionItem>
              ))}
            </div>
            <p className="mt-8 text-center leading-relaxed">
              Máte jinou otázku? Napište nám na{" "}
              <a
                className="font-semibold text-brand underline-offset-4 hover:underline"
                href="mailto:leapparkour@seznam.cz"
              >
                leapparkour@seznam.cz
              </a>
            </p>
          </Reveal>
        </div>
      </section>

      {/* 11. Poslední výzva */}
      <section className="relative isolate overflow-hidden bg-navy py-20 text-center md:py-28">
        <Image
          src="/images/leapcamp-selected/leapcamp-hero-game.webp"
          alt=""
          fill
          className="-z-20 object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 -z-10 bg-navy/75" />
        <div className="container-site">
          <Reveal>
            <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight text-white md:text-5xl">
              Týden, na který se nezapomíná
            </h2>
            <p className="mt-4 text-slate-100">
              {CAMP.dates} · {CAMP.venue}
            </p>
            <Link href="/tabor/prihlaska" className={`${ctaButton} mt-8`}>
              Chci přihlásit dítě na Leap Camp
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Na mobilu je přihlášení pořád po ruce */}
      <div className="sticky bottom-0 z-30 flex items-center justify-between gap-3 border-t border-slate-200 bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
        <div>
          <p className="text-lg font-extrabold leading-none text-navy">{CAMP.price}</p>
          <p className="mt-1 text-xs text-steel/80">{CAMP.dates}</p>
        </div>
        <Link href="/tabor/prihlaska" className={`${ctaButton} !px-6 !py-2.5`}>
          Přihlásit
        </Link>
      </div>
    </div>
  );
}
