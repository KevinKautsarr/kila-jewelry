"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/requireAdmin";
import { isOrderStatusValue } from "@/src/lib/orderStatus";

export type UpdateOrderStatusResult =
  | { success: true }
  | { success: false; error: string };

export async function updateOrderStatus(
  orderId: string,
  status: string
): Promise<UpdateOrderStatusResult> {
  await requireAdmin();

  if (!isOrderStatusValue(status)) {
    return { success: false, error: "Status tidak valid." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true },
      });

      if (!existing) {
        throw new Error("NOT_FOUND");
      }

      if (existing.status !== "cancelled" && status === "cancelled") {
        for (const item of existing.items) {
          await tx.product.updateMany({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      } else if (existing.status === "cancelled" && status !== "cancelled") {
        for (const item of existing.items) {
          const updated = await tx.product.updateMany({
            where: {
              id: item.productId,
              stock: { gte: item.quantity },
            },
            data: { stock: { decrement: item.quantity } },
          });
          if (updated.count === 0) {
            throw new Error(`INSUFFICIENT_STOCK:${item.productName}`);
          }
        }
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          status,
          ...(status === "shipped" && !existing.shippedAt
            ? { shippedAt: new Date() }
            : {}),
        },
      });
    });
  } catch (err) {
    if (err instanceof Error && err.message === "NOT_FOUND") {
      return { success: false, error: "Pesanan tidak ditemukan." };
    }
    if (err instanceof Error && err.message.startsWith("INSUFFICIENT_STOCK:")) {
      const productName = err.message.replace("INSUFFICIENT_STOCK:", "");
      return {
        success: false,
        error: `Stok ${productName} tidak mencukupi untuk mengaktifkan kembali pesanan.`,
      };
    }
    return { success: false, error: "Gagal memperbarui status pesanan." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/produk");
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/pesanan/${orderId}`);
  revalidatePath("/pesanan-saya");
  revalidatePath("/katalog");
  revalidatePath("/");
  return { success: true };
}

export async function updateOrderTracking(
  orderId: string,
  input: { courier: string; trackingNumber: string }
): Promise<UpdateOrderStatusResult> {
  await requireAdmin();

  const courier = input.courier.trim();
  const trackingNumber = input.trackingNumber.trim();

  if (trackingNumber && !courier) {
    return { success: false, error: "Pilih atau isi nama kurir." };
  }

  try {
    const existing = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true, shippedAt: true },
    });

    if (!existing) {
      return { success: false, error: "Pesanan tidak ditemukan." };
    }

    const shouldMarkShipped =
      Boolean(trackingNumber) &&
      (existing.status === "pending" || existing.status === "paid");

    await prisma.order.update({
      where: { id: orderId },
      data: {
        courier: courier || null,
        trackingNumber: trackingNumber || null,
        ...(shouldMarkShipped ? { status: "shipped" } : {}),
        ...(trackingNumber && !existing.shippedAt
          ? { shippedAt: new Date() }
          : {}),
      },
    });
  } catch {
    return { success: false, error: "Gagal menyimpan informasi pengiriman." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/pesanan/${orderId}`);
  revalidatePath("/pesanan-saya");
  return { success: true };
}
