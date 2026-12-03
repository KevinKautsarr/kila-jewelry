"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth } from "@/src/lib/session";
import { prisma } from "@/src/lib/prisma";

export type AccountActionResult =
  | { success: true }
  | { success: false; error: string };

export async function updateProfile(input: {
  name: string;
  telepon?: string;
  alamat?: string;
  provinsi?: string;
  kota?: string;
  kodePos?: string;
}): Promise<AccountActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Silakan masuk terlebih dahulu." };
  }

  const name = input.name.trim();
  if (!name) {
    return { success: false, error: "Nama wajib diisi." };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        telepon: input.telepon?.trim() || null,
        alamat: input.alamat?.trim() || null,
        provinsi: input.provinsi?.trim() || null,
        kota: input.kota?.trim() || null,
        kodePos: input.kodePos?.trim() || null,
      },
    });
  } catch {
    return { success: false, error: "Gagal memperbarui profil." };
  }

  revalidatePath("/akun");
  revalidatePath("/checkout");
  return { success: true };
}

export async function changePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<AccountActionResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Silakan masuk terlebih dahulu." };
  }

  if (!input.currentPassword || !input.newPassword) {
    return { success: false, error: "Lengkapi password saat ini dan password baru." };
  }
  if (input.newPassword.length < 8) {
    return { success: false, error: "Password baru minimal 8 karakter." };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });
  if (!user) {
    return { success: false, error: "Akun tidak ditemukan." };
  }

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    return { success: false, error: "Password saat ini salah." };
  }

  const passwordHash = await bcrypt.hash(input.newPassword, 10);

  try {
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });
  } catch {
    return { success: false, error: "Gagal mengubah password." };
  }

  return { success: true };
}
