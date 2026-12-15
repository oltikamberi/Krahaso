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
    banner: string;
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
    coverage: string;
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
    emptyTitle: string;
    emptyBody: string;
    loadMore: string;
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
    homeTitle: `${SITE_NAME} | Gjej çmimet më të lira në Kosovë`,
    homeDescription:
      "Gjej çmimin më të lirë për telefona, laptopë, TV dhe pajisje shtëpiake. Krahaso çmimet e të njëjtit produkt te dyqanet online në Kosovë, para se të blish.",
    keywords: [
      "krahaso çmimet",
      "krahaso çmimet Kosovë",
      "krahaso cmimet",
      "gjej çmimin më të lirë",
      "gjej cmimin me te lire",
      "çmimi më i lirë Kosovë",
      "cmimi me i lire kosove",
      "sa kushton në Kosovë",
      "telefona më të lirë Kosovë",
      "laptopë më të lirë Kosovë",
      "televizor më i lirë Kosovë",
      "krahasimi i çmimeve",
      "MaiLiri",
    ],
    searchTitle: `Kërko dhe krahaso çmimet | ${SITE_NAME}`,
    searchDescription: `Kërko një produkt dhe gjej çmimin më të lirë nga dyqanet online në Kosovë.`,
    howTitle: `Si të krahasosh çmimet në Kosovë | ${SITE_NAME}`,
    howDescription:
      `Si funksionon ${SITE_NAME}: krahaso çmimet e të njëjtit produkt dhe gjej çmimin më të lirë para se të blish.`,
    faqTitle: `Si të gjej çmimin më të lirë në Kosovë | ${SITE_NAME}`,
    faqDescription: `Si të krahasosh çmimet dhe të gjesh çmimin më të lirë në Kosovë me ${SITE_NAME}. Përgjigje për stokun, dyqanet dhe blerjen.`,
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
  brandTagline: "Krahaso çmimet. Gjej çmimin më të lirë.",
  header: {
    banner: "Mos blej produktin tënd pa e shikuar tek MaiLiri.com.",
    supportAria: "Mbaje MaiLiri falas — ndihmo që platforma të mbetet falas",
    supportTitle: "Mbaje MaiLiri falas",
    support: "Mbaje MaiLiri falas",
    lightTheme: "Tema e çelët",
    darkTheme: "Tema e errët",
    login: "Kyçu",
    register: "Regjistrohu",
  },
  footer: {
    blurb:
      "Krahaso çmimet dhe gjej çmimin më të lirë nga dyqanet online në Kosovë. Disa dyqane dërgojnë edhe në Shqipëri.",
    coverage:
      "Krahasojmë çmimet e telefonave, laptopëve, televizorëve, pajisjeve shtëpiake dhe produkteve gaming nga Foleja, Gjirafa50, Neptun, Startech24, Aztech, Buton dhe 75Mall.",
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
    titleBefore: "Shiko",
    titleHighlight: "çmimet më të lira",
    titleAfter: "në Kosovë",
    subtitle:
      "Kërko produktin tënd, shiko ofertat dhe merre me çmimin më të ulët.",
    searchPlaceholder: "Kërko produkte",
    searchAria: "Kërko produkte",
    search: "Kërko",
    bullets: ["Falas, pa regjistrim", "Vetëm produkte në stok", "Dyqane të verifikuara"],
  },
  stats: {
    aria: "Si funksionon",
    badge: "MaiLiri ta gjan ma lire",
    headingBefore: "Platforma",
    headingHighlight: "nr1",
    headingAfter: "në Kosovë për gjetjen e çmimeve më të lira në produkte.",
    steps: ["Shiko", "Krahaso", "Kurse", "Përfito"],
  },
  home: {
    emptyTitle: "Nuk u gjet asnjë produkt",
    emptyBody: "Nis backend-in ose provo përsëri më vonë.",
    loadMore: "Shfaq më shumë produkte",
  },
  search: {
    title: "Rezultatet e kërkimit",
    emptyQuery: "Shkruaj diçka për të kërkuar",
    emptyTitle: "Nuk u gjet asnjë produkt",
    emptyBody: "Tregojmë vetëm produkte që shiten në të paktën dy dyqane, që t'i krahasosh. Provo me fjalë të tjera.",
  },
  category: {
    emptyTitle: "Nuk u gjet asnjë produkt",
    emptyBody: "Nuk u gjet asnjë produkt me këto filtra.",
  },
  filters: {
    title: "Filtrat",
    price: "Çmimi",
    from: "Nga",
    to: "Deri",
    sort: "Rendit sipas",
    best: "Kursimi më i madh",
    priceAsc: "Çmimi më i ulëti",
    priceDesc: "Çmimi më i larti",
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
      `Shiko çmimin më të lirë për ${name} nga ${count} dyqane në Kosovë. Krahaso çmimet: më i ulëti është ${price} te ${store}.`,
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
        "Krahaso çmimet e iPhone, Samsung, Xiaomi dhe telefonëve të tjerë në Kosovë. Gjej çmimin më të lirë te Gjirafa50, Neptun, Foleja, Startech24 dhe dyqane të tjera.",
      intro:
        "Lista e telefonëve të mençur në stok, të krahasuar nga dyqanet online në Kosovë. Hapni produktin për të parë çmimin e çdo shitësi para se të blini.",
    },
    laptope: {
      name: "Laptopë",
      title: `Laptopë më të lirë në Kosovë — krahaso çmimet | ${SITE_NAME}`,
      description:
        "Krahaso çmimet e laptopëve në Kosovë: Lenovo, HP, Dell, ASUS, MacBook dhe më shumë. Gjej çmimin më të lirë për konfigurimin që të duhet.",
      intro:
        "Laptopë për punë, shkollë dhe shtëpi, me RAM, procesor dhe disk të krahasuar. Çmimet vijnë nga dyqanet lokale në Kosovë.",
    },
    gaming: {
      name: "Gaming",
      title: `Produkte gaming në Kosovë — laptopë, monitorë, karrige | ${SITE_NAME}`,
      description:
        "Krahaso çmimet e laptopëve gaming, kompjuterëve, monitorëve, karrigeve dhe konsolave në Kosovë. Gjej çmimin më të lirë para blerjes.",
      intro:
        "Pajisje gaming në stok nga dyqanet në Kosovë. Krahasoni laptopë, PC, monitorë dhe aksesorë para se të paguani.",
    },
    televizore: {
      name: "Televizorë",
      title: `Televizorë më të lirë në Kosovë — 4K, Smart TV | ${SITE_NAME}`,
      description:
        "Krahaso çmimet e televizorëve Samsung, LG, Sony dhe të tjerë në Kosovë. Gjej çmimin më të lirë për Smart TV, 4K dhe QLED.",
      intro:
        "Televizorë smart në stok, të krahasuar sipas madhësisë dhe çmimit nga dyqanet online në Kosovë.",
    },
    "pajisje-shtepiake": {
      name: "Pajisje Shtëpiake",
      title: `Pajisje shtëpiake në Kosovë — krahaso çmimet | ${SITE_NAME}`,
      description:
        "Krahaso çmimet e pajisjeve shtëpiake në Kosovë: fshesa, aparate kafeje, furrë dhe kuzhinë. Gjej çmimin më të lirë te disa dyqane.",
      intro:
        "Pajisje për shtëpi dhe kuzhinë nga dyqanet në Kosovë. Krahasoni çmimin e të njëjtit model te disa shitës.",
    },
  },
};

const EN: Dictionary = {
  htmlLang: "en",
  ogLocale: "en_US",
  seo: {
    homeTitle: `${SITE_NAME} | Find the cheapest prices in Kosovo`,
    homeDescription:
      "Find the cheapest price for phones, laptops, TVs and home appliances. Compare prices for the same product across online stores in Kosovo before you buy.",
    keywords: [
      "compare prices Kosovo",
      "find the cheapest price Kosovo",
      "cheapest price in Kosovo",
      "price comparison Kosovo",
      "cheap phones Kosovo",
      "cheap laptops Kosovo",
      "cheap TVs Kosovo",
      "MaiLiri",
    ],
    searchTitle: `Search and compare prices | ${SITE_NAME}`,
    searchDescription: `Search a product and find the cheapest price from online stores in Kosovo.`,
    howTitle: `How to compare prices in Kosovo | ${SITE_NAME}`,
    howDescription:
      `How ${SITE_NAME} works: compare prices for the same product and find the cheapest price before you buy.`,
    faqTitle: `How to find the cheapest price in Kosovo | ${SITE_NAME}`,
    faqDescription: `How to compare prices and find the cheapest offer in Kosovo with ${SITE_NAME}. Answers on stock, stores and buying.`,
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
  brandTagline: "Compare prices. Find the cheapest price.",
  header: {
    banner: "Compare prices. Find the cheapest price in Kosovo.",
    supportAria: "Support MaiLiri — help keep the platform free",
    supportTitle: "Support MaiLiri",
    support: "Support MaiLiri",
    lightTheme: "Light theme",
    darkTheme: "Dark theme",
    login: "Log in",
    register: "Sign up",
  },
  footer: {
    blurb:
      "Compare prices and find the cheapest offer from online stores in Kosovo. Some shops also ship to Albania.",
    coverage:
      "We compare prices on phones, laptops, TVs, home appliances and gaming gear from Foleja, Gjirafa50, Neptun, Startech24, Aztech, Buton and 75Mall.",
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
    titleBefore: "Find",
    titleHighlight: "the cheapest prices",
    titleAfter: "in Kosovo",
    subtitle:
      "Search for your product, see the offers, and get it at the lowest price.",
    searchPlaceholder: "Search iPhone, laptop, TV…",
    searchAria: "Search products",
    search: "Search",
    bullets: ["Free, no account needed", "In-stock products only", "Verified stores"],
  },
  stats: {
    aria: "How it works",
    badge: "MaiLiri finds it cheaper",
    headingBefore: "The",
    headingHighlight: "#1",
    headingAfter: "platform in Kosovo for finding the cheapest prices on products.",
    steps: ["Look", "Compare", "Save", "Benefit"],
  },
  home: {
    emptyTitle: "No products found",
    emptyBody: "Start the backend or try again later.",
    loadMore: "Show more products",
  },
  search: {
    title: "Search results",
    emptyQuery: "Type something to search",
    emptyTitle: "No products found",
    emptyBody: "We only show products sold by at least two stores, so you can compare them. Try different words.",
  },
  category: {
    emptyTitle: "No products found",
    emptyBody: "No products match these filters.",
  },
  filters: {
    title: "Filters",
    price: "Price",
    from: "From",
    to: "To",
    sort: "Sort by",
    best: "Biggest saving",
    priceAsc: "Lowest price",
    priceDesc: "Highest price",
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
      `Find the cheapest price for ${name} across ${count} stores in Kosovo. Compare prices: the lowest is ${price} at ${store}.`,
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
