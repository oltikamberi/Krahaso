import { NextResponse } from "next/server";
import { SITE_NAME } from "@/lib/site";

const MIN_EUR = 1;
const MAX_EUR = 2000;

/** Public one-time links. Typing one of these amounts skips creating a new Whop price. */
const PRESET_CHECKOUT: Record<number, string | undefined> = {
  5: process.env.NEXT_PUBLIC_WHOP_CHECKOUT_5?.trim(),
  10: process.env.NEXT_PUBLIC_WHOP_CHECKOUT_10?.trim(),
  15: process.env.NEXT_PUBLIC_WHOP_CHECKOUT_15?.trim(),
  20: process.env.NEXT_PUBLIC_WHOP_CHECKOUT_20?.trim(),
};

type WhopCheckoutResponse = {
  purchase_url?: string;
  error?: { message?: string };
  message?: string;
};

/**
 * Creates a one-time Whop checkout for a custom EUR tip amount.
 * Requires WHOP_API_KEY in server env (never NEXT_PUBLIC_).
 * Optional: WHOP_COMPANY_ID, WHOP_PRODUCT_ID, WHOP_API_BASE.
 */
export async function POST(request: Request) {
  const apiKey = process.env.WHOP_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        message:
          "Whop nuk është konfiguruar. Vendos WHOP_API_KEY në .env.local.",
      },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Kërkesë e pavlefshme" }, { status: 400 });
  }

  const raw =
    typeof body === "object" && body !== null && "amountEur" in body
      ? (body as { amountEur: unknown }).amountEur
      : undefined;
  const amountEur =
    typeof raw === "number"
      ? raw
      : typeof raw === "string"
        ? Number(raw.replace(",", "."))
        : NaN;

  if (!Number.isFinite(amountEur) || amountEur < MIN_EUR || amountEur > MAX_EUR) {
    return NextResponse.json(
      { message: `Shuma duhet të jetë midis €${MIN_EUR} dhe €${MAX_EUR}` },
      { status: 400 },
    );
  }

  // Whop expects major currency units with at most 2 decimals
  const price = Math.round(amountEur * 100) / 100;
  const presetUrl = PRESET_CHECKOUT[price];
  if (presetUrl) {
    return NextResponse.json({ url: presetUrl });
  }

  const apiBase =
    process.env.WHOP_API_BASE?.trim().replace(/\/$/, "") ||
    "https://api.whop.com/api/v1";

  // Current Whop API expects inline `variant` (not legacy `plan`).
  const variant: Record<string, unknown> = {
    title: `Mbështet ${SITE_NAME}`,
    billing_type: "one_time",
    initial_price: price,
    currency: "eur",
  };

  const companyId = process.env.WHOP_COMPANY_ID?.trim();
  const productId = process.env.WHOP_PRODUCT_ID?.trim();
  if (productId) variant.product_id = productId;
  if (companyId) variant.account_id = companyId;

  const payload: Record<string, unknown> = {
    mode: "payment",
    variant,
  };
  if (companyId) payload.account_id = companyId;

  const res = await fetch(`${apiBase}/checkout_configurations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const data = (await res.json().catch(() => ({}))) as WhopCheckoutResponse & {
    error?: { message?: string; type?: string };
  };

  if (!res.ok) {
    const whopMessage = data.error?.message || data.message || "";
    if (res.status === 401 || res.status === 403) {
      console.error("[support/checkout] Whop refused a custom amount:", whopMessage);
      return NextResponse.json(
        {
          message:
            "Kjo shumë s’mund të hapet tani. Zgjidh €5, €10, €15 ose €20.",
        },
        { status: 400 },
      );
    }
    const message = whopMessage || "Nuk u krijua pagesa në Whop. Provo përsëri.";
    return NextResponse.json({ message }, { status: res.status >= 500 ? 502 : 400 });
  }

  const url = data.purchase_url?.trim();
  if (!url) {
    return NextResponse.json(
      { message: "Whop nuk ktheu link pagese" },
      { status: 502 },
    );
  }

  return NextResponse.json({ url });
}
