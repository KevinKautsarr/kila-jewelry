"use server";

import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";

export type ValidatePromoResult =
  | {
      valid: true;
      code: string;
      discount: number;
      label: string;
    }
  | { valid: false; error: string };

export async function validatePromoCode(
  rawCode: string,
  subtotal: number
): Promise<ValidatePromoResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, error: "Masukkan kode promo terlebih dahulu." };
  }

  const promo = await prisma.promoCode.findUnique({ where: { code } });
  if (!promo || !promo.isActive) {
    return { valid: false, error: "Kode promo tidak ditemukan atau sudah berakhir." };
  }

  if (subtotal < promo.minPurchase) {
    return {
      valid: false,
      error: `Minimal belanja ${formatRupiah(promo.minPurchase)} untuk kode ${promo.code}.`,
    };
  }

  const rawDiscount =
    promo.discountType === "percent"
      ? Math.round((subtotal * promo.discountValue) / 100)
      : promo.discountValue;

  const discount = Math.min(subtotal, Math.max(0, rawDiscount));
  const label =
    promo.discountType === "percent"
      ? `Diskon ${promo.discountValue}%`
      : `Potongan ${formatRupiah(promo.discountValue)}`;

  return {
    valid: true,
    code: promo.code,
    discount,
    label,
  };
}
