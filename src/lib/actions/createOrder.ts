"use server";

import { prisma } from "@/src/lib/prisma";
import { auth } from "@/src/lib/session";

export interface CreateOrderInput {
  nama: string;
  email: string;
  telepon: string;
  alamat: string;
  provinsi: string;
  kota: string;
  kodePos: string;
  catatan?: string;
  items: { productId: string; quantity: number }[];
}

export type CreateOrderResult =
  | { success: true; orderId: string }
  | { success: false; error: string };

export async function createOrder(
  input: CreateOrderInput
): Promise<CreateOrderResult> {
  const { nama, email, telepon, alamat, provinsi, kota, kodePos, catatan, items } =
    input;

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

  const productIds = items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
  });

  const productById = new Map(products.map((product) => [product.id, product]));

  if (products.length !== new Set(productIds).size) {
    return {
      success: false,
      error: "Salah satu produk di keranjang sudah tidak tersedia.",
    };
  }

  const orderItemsData = items.map((item) => {
    const product = productById.get(item.productId)!;
    return {
      productId: item.productId,
      productName: product.name,
      price: product.price,
      quantity: item.quantity,
      availableStock: product.stock,
    };
  });

  const outOfStockItem = orderItemsData.find(
    (item) => item.availableStock < item.quantity
  );
  if (outOfStockItem) {
    return {
      success: false,
      error:
        outOfStockItem.availableStock <= 0
          ? `Stok ${outOfStockItem.productName} sedang habis.`
          : `Stok ${outOfStockItem.productName} tersisa ${outOfStockItem.availableStock}.`,
    };
  }

  const total = orderItemsData.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const session = await auth();
  const userId = session?.user?.id;

  try {
    const order = await prisma.$transaction(async (tx) => {
      for (const item of orderItemsData) {
        const updated = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: { gte: item.quantity },
          },
          data: {
            stock: { decrement: item.quantity },
          },
        });

        if (updated.count === 0) {
          throw new Error(`OUT_OF_STOCK:${item.productName}`);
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
          total,
          userId,
          items: {
            create: orderItemsData.map(
              ({ productId, productName, price, quantity }) => ({
                productId,
                productName,
                price,
                quantity,
              })
            ),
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
