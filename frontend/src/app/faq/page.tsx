import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { InfoPage } from "@/components/info-page";
import { JsonLd } from "@/components/json-ld";
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site";
import { getDictionary, withLocale } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { buildPageMetadata, faqJsonLd } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: dict.seo.faqTitle,
    description: dict.seo.faqDescription,
    path: "/faq",
  });
}

export default async function FaqPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const registerHref = withLocale(locale, "/regjistrohu");

  const items: { q: string; a: string; node?: ReactNode }[] =
    locale === "en"
      ? [
          {
            q: "How do I find the cheapest price in Kosovo?",
            a: `Search the product on ${SITE_NAME}, compare prices for the same model at stores that have it in stock, and open the lowest offer. You buy from the store, not from us.`,
          },
          {
            q: `Does ${SITE_NAME} sell products?`,
            a: "No. We are a comparison platform. You buy from the store you choose.",
          },
          {
            q: "Are prices always accurate?",
            a: "We update them whenever new data arrives from stores, but the final price is what the seller shows at checkout. If you spot an error, tell us via Report an error.",
          },
          {
            q: "Why are some products missing?",
            a: "The public catalog shows in-stock products compared across at least two stores. Cheap accessories may be hidden so the list stays clear.",
          },
          {
            q: "Do I pay to use it?",
            a: "No. Comparison is free for visitors. You can support us voluntarily via Support.",
          },
          {
            q: "How does a store register?",
            a: "Open Sign up and create a seller account. Full feed/API integrations are limited during Beta.",
          },
          {
            q: "Where do I complain about an order?",
            a: "To the store you paid. We do not process orders, payments or returns. For platform errors, write to us.",
          },
          {
            q: "Which stores do you compare?",
            a: "The catalog includes online stores that operate in Kosovo, including Gjirafa50, Neptun, Aztech, Buton, 75mall, Foleja and Startech24. The list can grow.",
          },
          {
            q: "Do products ship to Albania?",
            a: `${SITE_NAME} shows prices from stores in Kosovo. If a store ships to Albania, you will see that on the seller’s site — not here.`,
          },
          {
            q: "What currency are prices in?",
            a: "Prices are shown in euro (EUR), as published by the stores.",
          },
        ]
      : [
          {
            q: "Si e gjej çmimin më të lirë në Kosovë?",
            a: `Kërko produktin në ${SITE_NAME}, krahaso çmimet e të njëjtit model te dyqanet që e kanë në stok, dhe hap ofertën më të ulët. Blerja bëhet te dyqani, jo te ne.`,
          },
          {
            q: `A shet ${SITE_NAME} produkte?`,
            a: "Jo. Ne jemi platformë krahasimi. Blerja bëhet te dyqani që zgjidhni.",
          },
          {
            q: "A janë çmimet gjithmonë të sakta?",
            a: "I përditësojmë sa herë na vijnë të dhëna të reja nga dyqanet, por çmimi përfundimtar është ai që shfaq shitësi në momentin e blerjes. Nëse shihni një gabim, na e tregoni te «Raportoni gabim».",
          },
          {
            q: "Pse disa produkte nuk shfaqen?",
            a: "Katalogu publik tregon produkte që janë në stok dhe që krahasohen nga të paktën dy dyqane. Pjesët e vogla dhe aksesorët e lirë mund të fshihen që lista të mbetet e qartë.",
          },
          {
            q: "A paguaj për ta përdorur?",
            a: "Jo. Krahasimi për vizitorët është falas. Mund të na përkrahni vullnetarisht përmes «Përkrah».",
          },
          {
            q: "Si regjistrohet një dyqan?",
            a: "Hapni Regjistrohu dhe krijoni llogarinë e shitësit. Integrimet e plota (feed URL / API) janë të kufizuara gjatë fazës Beta.",
          },
          {
            q: "Ku e dërgoj një ankesë për një porosi?",
            a: "Te dyqani ku keni paguar. Ne nuk përpunojmë porositë, pagesat e mallrave, as kthimet. Për gabime në platformë na shkruani neve.",
          },
          {
            q: "Cilët dyqane krahasoni?",
            a: "Në katalog janë dyqane online që operojnë në Kosovë, përfshirë Gjirafa50, Neptun, Aztech, Buton, 75mall, Foleja dhe Startech24. Lista mund të rritet.",
          },
          {
            q: "A dërgohen produktet në Shqipëri?",
            a: `${SITE_NAME} tregon çmime nga dyqane në Kosovë. Nëse një dyqan dërgon në Shqipëri, këtë e shihni te kushtet e atij dyqani — jo te ne.`,
          },
          {
            q: "Në cilën monedhë janë çmimet?",
            a: "Çmimet shfaqen në euro (EUR), siç i publikojnë dyqanet.",
          },
        ];

  items[5].node = (
    <>
      {locale === "en" ? "Open " : "Hapni "}
      <Link href={registerHref} className="font-semibold underline">
        {locale === "en" ? "Sign up" : "Regjistrohu"}
      </Link>
      {locale === "en"
        ? " and create a seller account. Full feed/API integrations are limited during Beta."
        : " dhe krijoni llogarinë e shitësit. Integrimet e plota (feed URL / API) janë të kufizuara gjatë fazës Beta."}
    </>
  );

  return (
    <>
      <JsonLd data={faqJsonLd(items.map(({ q, a }) => ({ q, a })))} />
      <InfoPage
        title={locale === "en" ? "Frequently asked questions" : "Pyetje të shpeshta"}
        intro={
          locale === "en"
            ? "How to compare prices and find the cheapest offer in Kosovo, plus short answers on how the platform works."
            : "Si të krahasosh çmimet dhe të gjesh çmimin më të lirë në Kosovë, plus përgjigje të shkurtra për platformën."
        }
      >
        <dl className="space-y-6">
          {items.map((item) => (
            <div key={item.q}>
              <dt className="text-base font-bold" style={{ color: "var(--heading)" }}>
                {item.q}
              </dt>
              <dd className="mt-1.5" style={{ color: "var(--foreground)" }}>
                {item.node ?? item.a}
              </dd>
            </div>
          ))}
        </dl>
        <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
          {locale === "en" ? "Contact: " : "Kontakt: "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">
            {CONTACT_EMAIL}
          </a>
        </p>
      </InfoPage>
    </>
  );
}
