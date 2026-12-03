import { prisma } from "@/src/lib/prisma";
import { products } from "@/src/data/products";

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: product,
      create: product,
    });
  }

  const promoCodes = [
    {
      code: "KILA10",
      discountType: "percent",
      discountValue: 10,
      minPurchase: 1000000,
      isActive: true,
    },
    {
      code: "WELCOME150",
      discountType: "fixed",
      discountValue: 150000,
      minPurchase: 2000000,
      isActive: true,
    },
  ];

  for (const promo of promoCodes) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: promo,
      create: promo,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
