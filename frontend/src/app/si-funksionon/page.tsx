import type { Metadata } from "next";
import { InfoPage, LegalSection } from "@/components/info-page";
import { SITE_NAME } from "@/lib/site";
import { getDictionary } from "@/lib/i18n";
import { getLocale } from "@/lib/i18n-server";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return buildPageMetadata({
    locale,
    title: dict.seo.howTitle,
    description: dict.seo.howDescription,
    path: "/si-funksionon",
  });
}

export default async function HowItWorksPage() {
  const locale = await getLocale();
  const en = locale === "en";

  return (
    <InfoPage
      title={en ? "How it works" : "Si funksionon"}
      intro={
        en
          ? `${SITE_NAME} shows the same product from several online stores in Kosovo, so you can compare prices and find the cheapest one before you buy.`
          : `${SITE_NAME} të lejon të krahasosh çmimet e të njëjtit produkt nga disa dyqane online në Kosovë dhe të gjesh çmimin më të lirë para se të blish.`
      }
    >
      <LegalSection title={en ? "1. Search or browse" : "1. Kërkoni ose shfletoni"}>
        <p>
          {en
            ? "Type the product name, or open a category (phones, laptops, TVs, gaming, home appliances). The list shows in-stock products compared across more than one store."
            : "Shkruani emrin e produktit në kërkim, ose hapni një kategori (telefona, laptopë, televizorë, gaming, pajisje shtëpiake). Lista tregon produktet që janë në stok te më shumë se një dyqan."}
        </p>
      </LegalSection>
      <LegalSection title={en ? "2. Compare prices" : "2. Krahasoni çmimet"}>
        <p>
          {en
            ? "For each product you see every store’s price, the saving versus the highest price, and the cheapest offer. We do not sell the product — we send you to the store."
            : "Për çdo produkt shihni çmimin e çdo dyqani, kursimin ndaj çmimit më të lartë, dhe ofertën më të lirë. Ne nuk shesim produktin — ju ridrejtojmë te dyqani."}
        </p>
      </LegalSection>
      <LegalSection title={en ? "3. Open the store" : "3. Hapni dyqanin"}>
        <p>
          {en
            ? `When you tap “View product” or “Go to store”, you leave ${SITE_NAME} and enter the seller’s site. Purchase, payment, delivery and returns follow that store’s terms.`
            : `Kur shtypni «Shiko produktin» ose «Shko te dyqani», dilni nga ${SITE_NAME} dhe hyni në faqen e shitësit. Blerja, pagesa, dorëzimi dhe kthimi bëhen sipas kushteve të atij dyqani.`}
        </p>
      </LegalSection>
      <LegalSection title={en ? "What we show" : "Çfarë tregojmë"}>
        <p>
          {en
            ? "The public catalog shows in-stock offers only. Prices come from stores (via feeds they send us or sources we use for comparison) and can change without notice. Always check the final price with the seller before paying."
            : "Në katalogun publik shfaqen vetëm oferta në stok. Çmimet merren nga dyqanet (përmes listave që na dërgojnë ose burimeve që përdorim për krahasim) dhe mund të ndryshojnë pa njoftim. Verifikoni gjithmonë çmimin përfundimtar te shitësi para pagesës."}
        </p>
      </LegalSection>
    </InfoPage>
  );
}
