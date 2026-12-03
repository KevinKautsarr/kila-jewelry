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
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        ...(status === "shipped" ? { shippedAt: new Date() } : {}),
      },
    });
  } catch {
    return { success: false, error: "Gagal memperbarui status pesanan." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/pesanan");
  revalidatePath(`/admin/pesanan/${orderId}`);
  revalidatePath(`/pesanan/${orderId}`);
  revalidatePath("/pesanan-saya");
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
