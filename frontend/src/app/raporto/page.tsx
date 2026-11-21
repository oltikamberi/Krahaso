import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { InfoPage, LegalSection } from "@/components/info-page";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: dict.seo.reportTitle,
    description: dict.seo.reportDescription,
    path: "/raporto",
  });
}

export default async function ReportPage() {
  const locale = await getLocale();
  const en = locale === "en";
  return (
    <InfoPage
      title={en ? "Report an error" : "Raportoni gabim"}
      intro={
        en
          ? "If you see a wrong price, a mismatched product, a wrong photo or another issue on the site, tell us. We review it and fix it as soon as we can."
          : "Nëse shihni një çmim të gabuar, një produkt që nuk përputhet, një foto të gabuar ose një problem tjetër në faqe, na e tregoni. E shqyrtojmë dhe e ndreqim sa më shpejt."
      }
    >
      <LegalSection title={en ? "What to include" : "Çfarë të përfshini"}>
        <p>
          {en
            ? "The product link, the price you see, the store, and what should be correct. Do not send passwords, card numbers or other sensitive data."
            : "Lidhjen e produktit, çmimin që shihni, dyqanin dhe atë që duhet të jetë e saktë. Mos dërgoni fjalëkalime, numra kartash ose të dhëna të tjera të ndjeshme."}
        </p>
      </LegalSection>
      <ContactForm kind="report" />
    </InfoPage>
  );
}
