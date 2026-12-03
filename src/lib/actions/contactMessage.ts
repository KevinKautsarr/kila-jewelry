"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/src/lib/prisma";
import { requireAdmin } from "@/src/lib/requireAdmin";

export type ContactActionResult =
  | { success: true }
  | { success: false; error: string };

export async function submitContactMessage(input: {
  name: string;
  email: string;
  message: string;
}): Promise<ContactActionResult> {
  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  if (!name || !email || !message) {
    return { success: false, error: "Mohon lengkapi semua kolom." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { success: false, error: "Format email tidak valid." };
  }
  if (message.length > 2000) {
    return { success: false, error: "Pesan maksimal 2000 karakter." };
  }

  try {
    await prisma.contactMessage.create({
      data: { name, email, message },
    });
  } catch {
    return {
      success: false,
      error: "Gagal mengirim pesan. Silakan coba lagi.",
    };
  }

  revalidatePath("/admin/pesan");
  return { success: true };
}

export async function toggleContactMessageRead(
  id: string,
  isRead: boolean
): Promise<ContactActionResult> {
  await requireAdmin();

  try {
    await prisma.contactMessage.update({
      where: { id },
      data: { isRead },
    });
  } catch {
    return { success: false, error: "Gagal memperbarui status pesan." };
  }

  revalidatePath("/admin/pesan");
  return { success: true };
}

export async function deleteContactMessage(
  id: string
): Promise<ContactActionResult> {
  await requireAdmin();

  try {
    await prisma.contactMessage.delete({ where: { id } });
  } catch {
    return { success: false, error: "Gagal menghapus pesan." };
  }

  revalidatePath("/admin/pesan");
  return { success: true };
}
