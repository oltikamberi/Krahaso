import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { InfoPage, LegalSection } from "@/components/info-page";
import { CONTACT_EMAIL, LEGAL_JURISDICTION, SITE_NAME } from "@/lib/site";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: dict.seo.contactTitle,
    description: dict.seo.contactDescription,
    path: "/kontakt",
  });
}

export default async function ContactPage() {
  const locale = await getLocale();
  const en = locale === "en";
  return (
    <InfoPage
      title={en ? "Contact us" : "Na kontaktoni"}
      intro={
        en
          ? "For questions about the platform, a seller account, privacy or partnerships, write to us. For orders, invoices and returns, contact the store you bought from."
          : "Për pyetje mbi platformën, llogarinë e shitësit, privatësinë ose bashkëpunime, na shkruani. Për porosi, fatura dhe kthime kontaktoni dyqanin ku keni blerë."
      }
    >
      <LegalSection title={en ? "Operator details" : "Të dhënat e operatorit"}>
        <p>
          <strong>{SITE_NAME}</strong>
          <br />
          {en
            ? "Operator of the price comparison platform"
            : "Operator i platformës së krahasimit të çmimeve"}
          <br />
          {en ? "Republic of Kosovo" : LEGAL_JURISDICTION}
          <br />
          Email:{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">
            {CONTACT_EMAIL}
          </a>
        </p>
        <p>
          {en
            ? "We do not have a physical retail shop. This email is for user communication and data-protection requests."
            : "Nuk kemi dyqan fizik të shitjes. Kjo adresë email shërben për komunikim me përdoruesit dhe për kërkesat mbi mbrojtjen e të dhënave."}
        </p>
      </LegalSection>
      <ContactForm kind="contact" />
    </InfoPage>
  );
}
