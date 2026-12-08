import { NextResponse } from "next/server";
import { auth } from "@/src/lib/session";
import { prisma } from "@/src/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ productIds: [] });
  }

  const items = await prisma.wishlistItem.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    select: { productId: true },
  });

  return NextResponse.json({
    productIds: items.map((item) => item.productId),
  });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;
  const body = (await request.json().catch(() => null)) as {
    productId?: unknown;
    mergeIds?: unknown;
  } | null;

  if (Array.isArray(body?.mergeIds)) {
    const candidateIds = body.mergeIds.filter(
      (id): id is string => typeof id === "string" && id.trim().length > 0
    );

    if (candidateIds.length > 0) {
      const validProducts = await prisma.product.findMany({
        where: { id: { in: candidateIds } },
        select: { id: true },
      });

      if (validProducts.length > 0) {
        await prisma.wishlistItem.createMany({
          data: validProducts.map((p) => ({ userId, productId: p.id })),
          skipDuplicates: true,
        });
      }
    }

    const updated = await prisma.wishlistItem.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: { productId: true },
    });

    return NextResponse.json({
      productIds: updated.map((item) => item.productId),
    });
  }

  if (typeof body?.productId !== "string" || !body.productId.trim()) {
    return NextResponse.json(
      { error: "productId wajib diisi." },
      { status: 400 }
    );
  }

  const productId = body.productId.trim();
  const existing = await prisma.wishlistItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  let saved = false;
  if (existing) {
    await prisma.wishlistItem.delete({ where: { id: existing.id } });
    saved = false;
  } else {
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }
    await prisma.wishlistItem.create({
      data: { userId, productId },
    });
    saved = true;
  }

  const updated = await prisma.wishlistItem.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: { productId: true },
  });

  return NextResponse.json({
    saved,
    productIds: updated.map((item) => item.productId),
  });
}
