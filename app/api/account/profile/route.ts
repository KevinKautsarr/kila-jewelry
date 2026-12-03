import { NextResponse } from "next/server";
import { auth } from "@/src/lib/session";
import { prisma } from "@/src/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ profile: null });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      telepon: true,
      alamat: true,
      provinsi: true,
      kota: true,
      kodePos: true,
    },
  });

  return NextResponse.json({ profile: user });
}
