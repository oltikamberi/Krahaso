import { SITE_NAME } from "@/lib/site";

export type Locale = "sq" | "en";

export const DEFAULT_LOCALE: Locale = "sq";
export const LOCALES: Locale[] = ["sq", "en"];

export function isLocale(value: string | null | undefined): value is Locale {
  return value === "sq" || value === "en";
}

export function localeFromPathname(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "sq";
}

export function stripLocalePrefix(pathname: string): string {
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) {
    const stripped = pathname.slice(3);
    return stripped.startsWith("/") ? stripped : `/${stripped}`;
  }
  return pathname || "/";
}

export function withLocale(locale: Locale, href: string): string {
  if (
    href.startsWith("http://") ||
    href.startsWith("https://") ||
    href.startsWith("mailto:") ||
    href.startsWith("tel:") ||
    href.startsWith("#")
  ) {
    return href;
  }

  const [rawPath, queryAndHash] = href.split(/(?=[?#])/);
  const path = (rawPath || "/").startsWith("/") ? rawPath || "/" : `/${rawPath}`;
  const suffix = queryAndHash ?? "";
  const unprefixed = stripLocalePrefix(path);

  if (locale === "en") {
    const prefixed = unprefixed === "/" ? "/en" : `/en${unprefixed}`;
    return `${prefixed}${suffix}`;
  }
  return `${unprefixed}${suffix}`;
}

export type CategorySeo = {
  name: string;
  title: string;
  description: string;
  intro: string;
};

type Dictionary = {
  htmlLang: string;
  ogLocale: string;
  seo: {
    homeTitle: string;
    homeDescription: string;
    keywords: string[];
    searchTitle: string;
    searchDescription: string;
    howTitle: string;
    howDescription: string;
    faqTitle: string;
    faqDescription: string;
    contactTitle: string;
    contactDescription: string;
    reportTitle: string;
    reportDescription: string;
    privacyTitle: string;
    privacyDescription: string;
    termsTitle: string;
    termsDescription: string;
    cookiesTitle: string;
    cookiesDescription: string;
    loginTitle: string;
    loginDescription: string;
    registerTitle: string;
    registerDescription: string;
    notFoundTitle: string;
    notFoundDescription: string;
    compareTitle: string;
    compareDescription: string;
    productFallbackTitle: string;
    categoryFallbackTitle: string;
  };
  brandTagline: string;
  header: {
    pricesUpdated: string;
    verifiedStores: string;
    delivery: string;
    supportAria: string;
    supportTitle: string;
    support: string;
    lightTheme: string;
    darkTheme: string;
    login: string;
    register: string;
  };
  footer: {
    blurb: string;
    copyright: string;
    madeIn: string;
    language: string;
    columns: Array<{ title: string; links: Array<{ label: string; href: string }> }>;
  };
  nav: {
    categories: string;
    all: string;
  };
  hero: {
    badge: string;
    titleBefore: string;
    titleHighlight: string;
    titleAfter: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    search: string;
    bullets: string[];
  };
  stats: {
    aria: string;
    badge: string;
    headingBefore: string;
    headingHighlight: string;
    headingAfter: string;
    steps: string[];
  };
  home: {
    listTitle: string;
    listSubtitle: string;
    emptyTitle: string;
    emptyBody: string;
  };
  search: {
    title: string;
    emptyQuery: string;
    emptyTitle: string;
    emptyBody: string;
  };
  category: {
    emptyTitle: string;
    emptyBody: string;
  };
  filters: {
    title: string;
    price: string;
    from: string;
    to: string;
    inStock: string;
    sort: string;
    best: string;
    priceAsc: string;
    priceDesc: string;
    name: string;
    apply: string;
  };
  product: {
    home: string;
    fromStores: (count: number) => string;
    oneStore: string;
    saveUpTo: string;
    tinyDiff: string;
    samePrice: string;
    inStock: string;
    outOfStock: string;
    goTo: (store: string) => string;
    specs: string;
    specsSoon: string;
    comparePrices: string;
    summary: (name: string, price: string, store: string, count: number) => string;
  };
  language: {
    sq: string;
    en: string;
    switchTo: string;
  };
  updatedOn: string;
  categories: Record<string, CategorySeo>;
};

const SQ: Dictionary = {
  htmlLang: "sq-XK",
  ogLocale: "sq_XK",
  seo: {
    homeTitle: `${SITE_NAME} — Krahaso çmimet në Kosovë | Telefona, laptopë, TV`,
    homeDescription:
      "Krahaso çmimet e telefonëve, laptopëve, televizorëve dhe pajisjeve shtëpiake nga dyqanet online në Kosovë. Gjej sa kushton para se të blish.",
    keywords: [
      "krahaso çmimet Kosovë",
      "çmimi më i lirë",
      "sa kushton",
      "telefona Kosovë",
      "laptopë Kosovë",
      "televizorë Kosovë",
      "krahasimi i çmimeve",
    ],
    searchTitle: `Kërko produkte | ${SITE_NAME}`,
    searchDescription: `Kërko dhe krahaso çmimet e produkteve në ${SITE_NAME}.`,
    howTitle: `Si funksionon — krahasimi i çmimeve | ${SITE_NAME}`,
    howDescription:
      `Si i krahason ${SITE_NAME} çmimet nga dyqanet online në Kosovë dhe si të gjesh ofertën më të lirë para blerjes.`,
    faqTitle: `Pyetje të shpeshta | ${SITE_NAME}`,
    faqDescription: `Përgjigje për krahasimin e çmimeve në Kosovë, stokun, dyqanet dhe llogaritë e shitësve në ${SITE_NAME}.`,
    contactTitle: `Na kontaktoni | ${SITE_NAME}`,
    contactDescription: `Shkruani ekipit të ${SITE_NAME} për platformën, privatësinë ose bashkëpunime. Për porosi kontaktoni dyqanin.`,
    reportTitle: `Raportoni gabim | ${SITE_NAME}`,
    reportDescription: `Raportoni një çmim, foto ose produkt të gabuar në ${SITE_NAME} që ta ndreqim.`,
    privacyTitle: `Politika e privatësisë | ${SITE_NAME}`,
    privacyDescription: `Si i përpunon ${SITE_NAME} të dhënat personale, sipas Ligjit 06/L-082 të Republikës së Kosovës.`,
    termsTitle: `Kushtet e përdorimit | ${SITE_NAME}`,
    termsDescription: `Kushtet e përdorimit të platformës së krahasimit të çmimeve ${SITE_NAME} në Kosovë.`,
    cookiesTitle: `Politika e cookies | ${SITE_NAME}`,
    cookiesDescription: `Si i përdor ${SITE_NAME} cookies dhe ruajtjen lokale, në përputhje me ligjin e Kosovës.`,
    loginTitle: `Hyrje për shitës | ${SITE_NAME}`,
    loginDescription: `Hyni në panelin e shitësit në ${SITE_NAME}.`,
    registerTitle: `Regjistro dyqanin | ${SITE_NAME}`,
    registerDescription: `Regjistro dyqanin tënd dhe listo produktet në ${SITE_NAME}.`,
    notFoundTitle: `Faqja nuk u gjet | ${SITE_NAME}`,
    notFoundDescription: "Kjo faqe nuk ekziston ose është zhvendosur.",
    compareTitle: `Krahaso produkte | ${SITE_NAME}`,
    compareDescription: "Krahasoni deri në katër produkte anembanë, me çmimet nga dyqanet në Kosovë.",
    productFallbackTitle: `Produkt | ${SITE_NAME}`,
    categoryFallbackTitle: `Kategori | ${SITE_NAME}`,
  },
  brandTagline: "Krahaso çmimet në Kosovë",
  header: {
    pricesUpdated: "Çmime të përditësuara çdo ditë",
    verifiedStores: "Dyqane të verifikuara",
    delivery: "Dorëzim në Kosovë",
    supportAria: `Përkrah ${SITE_NAME} — ndihmo që platforma të mbetet falas`,
    supportTitle: `Përkrah ${SITE_NAME}`,
    support: "Përkrah",
    lightTheme: "Tema e çelët",
    darkTheme: "Tema e errët",
    login: "Kyçu",
    register: "Regjistrohu",
  },
  footer: {
    blurb:
      "Krahasim çmimesh nga dyqanet online në Kosovë. Disa dyqane dërgojnë edhe në Shqipëri.",
    copyright: `© 2026 ${SITE_NAME}. Të gjitha të drejtat e rezervuara.`,
    madeIn: "Bërë me krenari në Kosovë",
    language: "Gjuha",
    columns: [
      {
        title: "Platformë",
        links: [{ label: "Si funksionon", href: "/si-funksionon" }],
      },
      {
        title: "Mbështetje",
        links: [
          { label: "FAQ", href: "/faq" },
          { label: "Na kontaktoni", href: "/kontakt" },
          { label: "Raportoni gabim", href: "/raporto" },
        ],
      },
      {
        title: "Ligjore",
        links: [
          { label: "Privatësia", href: "/privatesia" },
          { label: "Kushtet e përdorimit", href: "/kushtet" },
          { label: "Cookies", href: "/cookies" },
        ],
      },
    ],
  },
  nav: { categories: "Kategoritë", all: "Të gjitha" },
  hero: {
    badge: "Çmime të përditësuara sot",
    titleBefore: "Krahaso",
    titleHighlight: "çmimet",
    titleAfter: "në Kosovë",
    subtitle:
      "Shih sa kushton i njëjti telefon, laptop ose TV te Gjirafa50, Neptun, Foleja, Startech24 dhe dyqane të tjera në Kosovë — para se të blish.",
    searchPlaceholder: "Kërko iPhone, laptop, televizor…",
    searchAria: "Kërko produkte",
    search: "Kërko",
    bullets: ["Falas, pa regjistrim", "Vetëm produkte në stok", "Dyqane të verifikuara"],
  },
  stats: {
    aria: "Si funksionon",
    badge: "Nr. 1 në Kosovë",
    headingBefore: "Platforma",
    headingHighlight: "numër 1",
    headingAfter: "për krahasimin e çmimeve në Kosovë",
    steps: ["Shiko", "Krahaso", "Kurse", "Përfito"],
  },
  home: {
    listTitle: "Krahaso produktet",
    listSubtitle: "Çmimet më të mira nga dyqanet në Kosovë, renditur sipas kursimit.",
    emptyTitle: "Nuk u gjet asnjë produkt",
    emptyBody: "Nis backend-in ose provo përsëri më vonë.",
  },
  search: {
    title: "Rezultatet e kërkimit",
    emptyQuery: "Shkruaj diçka për të kërkuar",
    emptyTitle: "Nuk u gjet asnjë produkt",
    emptyBody: "Provo me fjalë kyçe të tjera.",
  },
  category: {
    emptyTitle: "Nuk u gjet asnjë produkt",
    emptyBody: "Nuk u gjet asnjë produkt me këto filtra.",
  },
  filters: {
    title: "Filtrat",
    price: "Çmimi (€)",
    from: "Nga",
    to: "Deri",
    inStock: "Vetëm në stok",
    sort: "Rendit sipas",
    best: "Më të krahasueshmet",
    priceAsc: "Çmimi: nga më i ulëti",
    priceDesc: "Çmimi: nga më i larti",
    name: "Emri A–ZH",
    apply: "Apliko filtrat",
  },
  product: {
    home: "Kryefaqja",
    fromStores: (count) => `Nga ${count} dyqane · më i liri`,
    oneStore: "1 dyqan",
    saveUpTo: "Kurseni deri",
    tinyDiff: "Diferencë shumë e vogël",
    samePrice: "Çmime të njejta",
    inStock: "Në stok",
    outOfStock: "Ky produkt nuk është aktualisht në stok te asnjë dyqan.",
    goTo: (store) => `Shko te ${store}`,
    specs: "Specifikat",
    specsSoon: "Specifikat do të shtohen së shpejti.",
    comparePrices: "Krahaso çmimet",
    summary: (name, price, store, count) =>
      `Krahasoni «${name}» nga ${count} dyqane në Kosovë. Çmimi më i ulët është ${price} te ${store}.`,
  },
  language: {
    sq: "Shqip",
    en: "English",
    switchTo: "Gjuha",
  },
  updatedOn: "Përditësuar më",
  categories: {
    telefona: {
      name: "Telefona",
      title: `Telefona më të lirë në Kosovë — krahaso çmimet | ${SITE_NAME}`,
      description:
        "Krahasoni çmimet e iPhone, Samsung, Xiaomi dhe telefonëve të tjerë në Kosovë. Shihni ku kushton më lirë te Gjirafa50, Neptun, Foleja, Startech24 dhe dyqane të tjera.",
      intro:
        "Lista e telefonëve të mençur në stok, të krahasuar nga dyqanet online në Kosovë. Hapni produktin për të parë çmimin e çdo shitësi para se të blini.",
    },
    laptope: {
      name: "Laptopë",
      title: `Laptopë më të lirë në Kosovë — krahaso çmimet | ${SITE_NAME}`,
      description:
        "Krahasoni çmimet e laptopëve në Kosovë: Lenovo, HP, Dell, ASUS, MacBook dhe më shumë. Gjej konfigurimin e duhur me çmimin më të ulët.",
      intro:
        "Laptopë për punë, shkollë dhe shtëpi, me RAM, procesor dhe disk të krahasuar. Çmimet vijnë nga dyqanet lokale në Kosovë.",
    },
    gaming: {
      name: "Gaming",
      title: `Produkte gaming në Kosovë — laptopë, monitorë, karrige | ${SITE_NAME}`,
      description:
        "Krahasoni çmimet e laptopëve gaming, kompjuterëve, monitorëve, karrigeve dhe konsolave në Kosovë. Gjej ofertën më të lirë para blerjes.",
      intro:
        "Pajisje gaming në stok nga dyqanet në Kosovë. Krahasoni laptopë, PC, monitorë dhe aksesorë para se të paguani.",
    },
    televizore: {
      name: "Televizorë",
      title: `Televizorë më të lirë në Kosovë — 4K, Smart TV | ${SITE_NAME}`,
      description:
        "Krahasoni çmimet e televizorëve Samsung, LG, Sony dhe të tjerë në Kosovë. Smart TV, 4K dhe QLED nga disa dyqane në një vend.",
      intro:
        "Televizorë smart në stok, të krahasuar sipas madhësisë dhe çmimit nga dyqanet online në Kosovë.",
    },
    "pajisje-shtepiake": {
      name: "Pajisje Shtëpiake",
      title: `Pajisje shtëpiake në Kosovë — krahaso çmimet | ${SITE_NAME}`,
      description:
        "Krahasoni çmimet e pajisjeve shtëpiake në Kosovë: fshesa, aparate kafeje, furrë dhe kuzhinë. Gjej ku kushton më lirë.",
      intro:
        "Pajisje për shtëpi dhe kuzhinë nga dyqanet në Kosovë. Krahasoni çmimin e të njëjtit model te disa shitës.",
    },
  },
};

const EN: Dictionary = {
  htmlLang: "en",
  ogLocale: "en_US",
  seo: {
    homeTitle: `${SITE_NAME} — Compare prices in Kosovo | Phones, laptops, TVs`,
    homeDescription:
      "Compare prices for phones, laptops, TVs and home appliances from online stores in Kosovo. Find the cheapest offer before you buy.",
    keywords: [
      "compare prices Kosovo",
      "cheap phones Kosovo",
      "laptops Kosovo",
      "price comparison Kosovo",
      "TVs Kosovo",
    ],
    searchTitle: `Search products | ${SITE_NAME}`,
    searchDescription: `Search and compare product prices on ${SITE_NAME}.`,
    howTitle: `How it works — price comparison | ${SITE_NAME}`,
    howDescription:
      `How ${SITE_NAME} compares prices from online stores in Kosovo and how to find the cheapest offer before you buy.`,
    faqTitle: `Frequently asked questions | ${SITE_NAME}`,
    faqDescription: `Answers about price comparison in Kosovo, stock, stores and seller accounts on ${SITE_NAME}.`,
    contactTitle: `Contact us | ${SITE_NAME}`,
    contactDescription: `Contact the ${SITE_NAME} team about the platform, privacy or partnerships. For orders, contact the store.`,
    reportTitle: `Report an error | ${SITE_NAME}`,
    reportDescription: `Report a wrong price, photo or product on ${SITE_NAME} so we can fix it.`,
    privacyTitle: `Privacy policy | ${SITE_NAME}`,
    privacyDescription: `${SITE_NAME} privacy policy under Kosovo Law No. 06/L-082 on Personal Data Protection.`,
    termsTitle: `Terms of use | ${SITE_NAME}`,
    termsDescription: `Terms of use for the ${SITE_NAME} price comparison platform in Kosovo.`,
    cookiesTitle: `Cookie policy | ${SITE_NAME}`,
    cookiesDescription: `How ${SITE_NAME} uses cookies and local storage, in line with Kosovo law.`,
    loginTitle: `Seller login | ${SITE_NAME}`,
    loginDescription: `Sign in to the seller dashboard on ${SITE_NAME}.`,
    registerTitle: `Register your store | ${SITE_NAME}`,
    registerDescription: `Register your shop and list products on ${SITE_NAME}.`,
    notFoundTitle: `Page not found | ${SITE_NAME}`,
    notFoundDescription: "This page does not exist or has been moved.",
    compareTitle: `Compare products | ${SITE_NAME}`,
    compareDescription: "Compare up to four products side by side, with prices from stores in Kosovo.",
    productFallbackTitle: `Product | ${SITE_NAME}`,
    categoryFallbackTitle: `Category | ${SITE_NAME}`,
  },
  brandTagline: "Compare prices in Kosovo",
  header: {
    pricesUpdated: "Prices updated every day",
    verifiedStores: "Verified stores",
    delivery: "Delivery in Kosovo",
    supportAria: `Support ${SITE_NAME} — help keep the platform free`,
    supportTitle: `Support ${SITE_NAME}`,
    support: "Support",
    lightTheme: "Light theme",
    darkTheme: "Dark theme",
    login: "Log in",
    register: "Sign up",
  },
  footer: {
    blurb:
      "Price comparison from online stores in Kosovo. Some shops also ship to Albania.",
    copyright: `© 2026 ${SITE_NAME}. All rights reserved.`,
    madeIn: "Made with pride in Kosovo",
    language: "Language",
    columns: [
      {
        title: "Platform",
        links: [{ label: "How it works", href: "/si-funksionon" }],
      },
      {
        title: "Support",
        links: [
          { label: "FAQ", href: "/faq" },
          { label: "Contact", href: "/kontakt" },
          { label: "Report an error", href: "/raporto" },
        ],
      },
      {
        title: "Legal",
        links: [
          { label: "Privacy", href: "/privatesia" },
          { label: "Terms", href: "/kushtet" },
          { label: "Cookies", href: "/cookies" },
        ],
      },
    ],
  },
  nav: { categories: "Categories", all: "All" },
  hero: {
    badge: "Prices updated today",
    titleBefore: "Compare",
    titleHighlight: "prices",
    titleAfter: "in Kosovo",
    subtitle:
      "See what the same phone, laptop or TV costs at Gjirafa50, Neptun, Foleja, Startech24 and other stores in Kosovo — before you buy.",
    searchPlaceholder: "Search iPhone, laptop, TV…",
    searchAria: "Search products",
    search: "Search",
    bullets: ["Free, no account needed", "In-stock products only", "Verified stores"],
  },
  stats: {
    aria: "How it works",
    badge: "No. 1 in Kosovo",
    headingBefore: "The",
    headingHighlight: "number 1",
    headingAfter: "price comparison platform in Kosovo",
    steps: ["Look", "Compare", "Save", "Benefit"],
  },
  home: {
    listTitle: "Compare products",
    listSubtitle: "Best prices from stores in Kosovo, ranked by how much you save.",
    emptyTitle: "No products found",
    emptyBody: "Start the backend or try again later.",
  },
  search: {
    title: "Search results",
    emptyQuery: "Type something to search",
    emptyTitle: "No products found",
    emptyBody: "Try different keywords.",
  },
  category: {
    emptyTitle: "No products found",
    emptyBody: "No products match these filters.",
  },
  filters: {
    title: "Filters",
    price: "Price (€)",
    from: "From",
    to: "To",
    inStock: "In stock only",
    sort: "Sort by",
    best: "Best matches",
    priceAsc: "Price: low to high",
    priceDesc: "Price: high to low",
    name: "Name A–Z",
    apply: "Apply filters",
  },
  product: {
    home: "Home",
    fromStores: (count) => `From ${count} stores · cheapest`,
    oneStore: "1 store",
    saveUpTo: "Save up to",
    tinyDiff: "Very small difference",
    samePrice: "Same prices",
    inStock: "In stock",
    outOfStock: "This product is currently out of stock at every store.",
    goTo: (store) => `Go to ${store}`,
    specs: "Specifications",
    specsSoon: "Specifications will be added soon.",
    comparePrices: "Compare prices",
    summary: (name, price, store, count) =>
      `Compare ${name} across ${count} stores in Kosovo. The lowest price is ${price} at ${store}.`,
  },
  language: {
    sq: "Shqip",
    en: "English",
    switchTo: "Language",
  },
  updatedOn: "Updated",
  categories: {
    telefona: {
      name: "Phones",
      title: `Cheap phones in Kosovo — compare prices | ${SITE_NAME}`,
      description:
        "Compare iPhone, Samsung, Xiaomi and other smartphone prices in Kosovo. See the cheapest offer at Gjirafa50, Neptun, Foleja, Startech24 and more.",
      intro:
        "In-stock smartphones compared across online stores in Kosovo. Open a product to see each retailer’s price before you buy.",
    },
    laptope: {
      name: "Laptops",
      title: `Cheap laptops in Kosovo — compare prices | ${SITE_NAME}`,
      description:
        "Compare laptop prices in Kosovo: Lenovo, HP, Dell, ASUS, MacBook and more. Find the right specs at the lowest price.",
      intro:
        "Laptops for work, school and home, with RAM, CPU and storage compared. Prices come from local stores in Kosovo.",
    },
    gaming: {
      name: "Gaming",
      title: `Gaming gear in Kosovo — laptops, monitors, chairs | ${SITE_NAME}`,
      description:
        "Compare gaming laptops, PCs, monitors, chairs and consoles in Kosovo. Find the cheapest offer before you buy.",
      intro:
        "In-stock gaming gear from stores in Kosovo. Compare laptops, PCs, monitors and accessories before you pay.",
    },
    televizore: {
      name: "TVs",
      title: `Cheap TVs in Kosovo — 4K, Smart TV | ${SITE_NAME}`,
      description:
        "Compare Samsung, LG, Sony and other TV prices in Kosovo. Smart TV, 4K and QLED from several stores in one place.",
      intro:
        "In-stock smart TVs compared by size and price from online stores in Kosovo.",
    },
    "pajisje-shtepiake": {
      name: "Home appliances",
      title: `Home appliances in Kosovo — compare prices | ${SITE_NAME}`,
      description:
        "Compare home appliance prices in Kosovo: vacuums, coffee machines, ovens and kitchen gear. See where it costs less.",
      intro:
        "Home and kitchen appliances from stores in Kosovo. Compare the same model across several retailers.",
    },
  },
};

const DICTIONARIES: Record<Locale, Dictionary> = { sq: SQ, en: EN };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export function categorySeo(locale: Locale, slug: string): CategorySeo | null {
  return getDictionary(locale).categories[slug] ?? null;
}
