"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/requireAdmin";

export type PromoActionResult =
  | { success: true }
  | { success: false; error: string };

export async function createPromoCode(input: {
  code: string;
  discountType: string;
  discountValue: number;
  minPurchase: number;
}): Promise<PromoActionResult> {
  await requireAdmin();

  const code = input.code.trim().toUpperCase();
  if (!code || !/^[A-Z0-9_-]{3,24}$/.test(code)) {
    return {
      success: false,
      error: "Kode promo harus 3–24 karakter (huruf kapital, angka, - atau _).",
    };
  }

  if (input.discountType !== "percent" && input.discountType !== "fixed") {
    return { success: false, error: "Tipe diskon tidak valid." };
  }

  if (!Number.isFinite(input.discountValue) || input.discountValue <= 0) {
    return { success: false, error: "Nilai diskon harus lebih besar dari 0." };
  }

  if (input.discountType === "percent" && input.discountValue > 100) {
    return { success: false, error: "Diskon persentase maksimal 100%." };
  }

  if (!Number.isFinite(input.minPurchase) || input.minPurchase < 0) {
    return { success: false, error: "Minimal belanja tidak valid." };
  }

  const existing = await prisma.promoCode.findUnique({ where: { code } });
  if (existing) {
    return { success: false, error: "Kode promo sudah terdaftar." };
  }

  try {
    await prisma.promoCode.create({
      data: {
        code,
        discountType: input.discountType,
        discountValue: Math.round(input.discountValue),
        minPurchase: Math.round(input.minPurchase),
        isActive: true,
      },
    });
  } catch {
    return { success: false, error: "Gagal menyimpan kode promo." };
  }

  revalidatePath("/admin/promo");
  return { success: true };
}

export async function togglePromoCode(
  id: string,
  isActive: boolean
): Promise<PromoActionResult> {
  await requireAdmin();

  try {
    await prisma.promoCode.update({
      where: { id },
      data: { isActive },
    });
  } catch {
    return { success: false, error: "Gagal memperbarui status promo." };
  }

  revalidatePath("/admin/promo");
  return { success: true };
}

export async function deletePromoCode(id: string): Promise<PromoActionResult> {
  await requireAdmin();

  try {
    await prisma.promoCode.delete({ where: { id } });
  } catch {
    return { success: false, error: "Gagal menghapus kode promo." };
  }

  revalidatePath("/admin/promo");
  return { success: true };
}
