"use server";

import { prisma } from "@/src/lib/prisma";
import { auth } from "@/src/lib/session";
import {
  calculateShippingCost,
  isShippingMethod,
  type ShippingMethodId,
} from "@/src/lib/shipping";

export interface CreateOrderInput {
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
  provinsi: string;
  kota: string;
  kodePos: string;
  catatan?: string;
  shippingMethod?: ShippingMethodId;
  promoCode?: string;
  items: { productId: string; variant?: string; quantity: number }[];
}

export type CreateOrderResult =
  | { success: true; orderId: string }
  | { success: false; error: string };

export async function createOrder(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const {
    nama,
    email,
    telepon,
    alamat,
    provinsi,
    kota,
    kodePos,
    catatan,
    shippingMethod = "reguler",
    promoCode,
    items,
  } = input;

  if (!nama.trim() || !email.trim() || !telepon.trim() || !alamat.trim()) {
    return { success: false, error: "Mohon lengkapi semua data wajib." };
  }
  if (!provinsi.trim() || !kota.trim() || !kodePos.trim()) {
    return { success: false, error: "Mohon lengkapi alamat pengiriman." };
  }
  if (items.length === 0) {
    return { success: false, error: "Keranjang kosong." };
  }
  if (items.some((item) => item.quantity <= 0)) {
    return { success: false, error: "Jumlah produk tidak valid." };
  }

  const productIds = Array.from(new Set(items.map((item) => item.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  if (products.length !== productIds.length) {
    return {
      success: false,
      error: "Salah satu produk di keranjang sudah tidak tersedia.",
    };
  }

  const productById = new Map(products.map((product) => [product.id, product]));

  // Aggregate total requested quantity per productId (across different variants)
  const quantityByProduct = new Map<string, number>();
  for (const item of items) {
    quantityByProduct.set(
      item.productId,
      (quantityByProduct.get(item.productId) ?? 0) + item.quantity
    );
  }

  for (const [productId, requestedQty] of quantityByProduct.entries()) {
    const product = productById.get(productId)!;
    if (product.stock < requestedQty) {
      return {
        success: false,
        error:
          product.stock <= 0
            ? `Stok ${product.name} sedang habis.`
            : `Stok ${product.name} tersisa ${product.stock}.`,
      };
    }
  }

  const orderItemsData = items.map((item) => {
    const product = productById.get(item.productId)!;
    return {
      productId: item.productId,
      productName: product.name,
      variant: item.variant?.trim() ? item.variant.trim() : null,
      price: product.price,
      quantity: item.quantity,
    };
  });

  const subtotal = orderItemsData.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const method: ShippingMethodId = isShippingMethod(shippingMethod)
    ? shippingMethod
    : "reguler";
  const shippingCost = calculateShippingCost(method, subtotal);

  let discount = 0;
  let appliedPromoCode: string | null = null;
  const normalizedCode = promoCode?.trim().toUpperCase();

  if (normalizedCode) {
    const promo = await prisma.promoCode.findUnique({
      where: { code: normalizedCode },
    });
    if (promo && promo.isActive && subtotal >= promo.minPurchase) {
      const rawDiscount =
        promo.discountType === "percent"
          ? Math.round((subtotal * promo.discountValue) / 100)
          : promo.discountValue;
      discount = Math.min(subtotal, Math.max(0, rawDiscount));
      appliedPromoCode = promo.code;
    }
  }

  const total = Math.max(0, subtotal + shippingCost - discount);

  const session = await auth();
  const userId = session?.user?.id;

  try {
    const order = await prisma.$transaction(async (tx) => {
      for (const [productId, requestedQty] of quantityByProduct.entries()) {
        const product = productById.get(productId)!;
        const updated = await tx.product.updateMany({
          where: {
            id: productId,
            stock: { gte: requestedQty },
          },
          data: {
            stock: { decrement: requestedQty },
          },
        });

        if (updated.count === 0) {
          throw new Error(`OUT_OF_STOCK:${product.name}`);
        }
      }

      return tx.order.create({
        data: {
          nama,
          email,
          telepon,
          alamat,
          provinsi,
          kota,
          kodePos,
          catatan: catatan?.trim() ? catatan.trim() : null,
          subtotal,
          shippingCost,
          discount,
          promoCode: appliedPromoCode,
          total,
          userId,
          items: {
            create: orderItemsData,
          },
        },
      });
    });

    return { success: true, orderId: order.id };
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("OUT_OF_STOCK:")) {
      const name = err.message.replace("OUT_OF_STOCK:", "");
      return {
        success: false,
        error: `Stok ${name} tidak mencukupi. Silakan perbarui keranjang.`,
      };
    }
    return {
      success: false,
      error: "Gagal menyimpan pesanan. Silakan coba lagi.",
    };
  }
}
