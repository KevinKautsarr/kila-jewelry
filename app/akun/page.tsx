import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/src/lib/session";
import { prisma } from "@/src/lib/prisma";
import AccountForms from "@/src/components/AccountForms";

export const metadata: Metadata = {
  title: "Akun Saya",
  description: "Kelola profil, alamat pengiriman, dan keamanan akun KILA.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login?callbackUrl=/akun");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      telepon: true,
      alamat: true,
      provinsi: true,
      kota: true,
      kodePos: true,
    },
  });

  if (!user) {
    redirect("/login?callbackUrl=/akun");
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-6 py-24 sm:px-10">
      <p className="text-xs uppercase tracking-widest text-accent">
        Pengaturan Akun
      </p>
      <h1 className="mt-3 font-serif text-4xl text-foreground sm:text-5xl">
        Akun Saya
      </h1>
      <p className="mt-4 text-muted">
        Perbarui informasi kontak, alamat pengiriman default, atau kata sandi.
      </p>

      <AccountForms
        initial={{
          name: user.name,
          email: user.email,
          telepon: user.telepon ?? "",
          alamat: user.alamat ?? "",
          provinsi: user.provinsi ?? "",
          kota: user.kota ?? "",
          kodePos: user.kodePos ?? "",
        }}
      />
    </div>
  );
}
