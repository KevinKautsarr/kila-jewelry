export const FREE_SHIPPING_THRESHOLD = 3_000_000;

export const shippingOptions = [
  {
    id: "reguler",
    label: "Reguler (2–4 hari kerja)",
    description: "Gratis untuk belanja minimal Rp 3.000.000",
    baseCost: 25_000,
  },
  {
    id: "express",
    label: "Express / Next Day (1–2 hari)",
    description: "Pengiriman prioritas dengan asuransi penuh",
    baseCost: 55_000,
  },
] as const;

export type ShippingMethodId = (typeof shippingOptions)[number]["id"];

export function isShippingMethod(value: string): value is ShippingMethodId {
  return shippingOptions.some((option) => option.id === value);
}

export function calculateShippingCost(
  method: ShippingMethodId,
  subtotal: number
): number {
  if (method === "reguler" && subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  const option = shippingOptions.find((item) => item.id === method);
  return option ? option.baseCost : 25_000;
}
