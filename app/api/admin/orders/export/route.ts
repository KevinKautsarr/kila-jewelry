import { NextResponse } from "next/server";
import { auth } from "@/src/lib/session";
import { prisma } from "@/src/lib/prisma";
import { isOrderStatusValue, statusLabels } from "@/src/lib/orderStatus";

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") ?? "";
  const query = (searchParams.get("q") ?? "").trim();
  const activeStatus = isOrderStatusValue(status) ? status : "";

  const orders = await prisma.order.findMany({
    where: {
      ...(activeStatus ? { status: activeStatus } : {}),
      ...(query
        ? {
            OR: [
              { id: { contains: query, mode: "insensitive" } },
              { nama: { contains: query, mode: "insensitive" } },
              { email: { contains: query, mode: "insensitive" } },
              { trackingNumber: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const headers = [
    "ID Pesanan",
    "Tanggal",
    "Nama",
    "Email",
    "Telepon",
    "Kota",
    "Provinsi",
    "Kode Pos",
    "Status",
    "Kurir",
    "Resi",
    "Subtotal",
    "Ongkir",
    "Diskon",
    "Kode Promo",
    "Total",
  ];

  const rows = orders.map((order) =>
    [
      order.id,
      order.createdAt.toISOString(),
      order.nama,
      order.email,
      order.telepon,
      order.kota,
      order.provinsi,
      order.kodePos,
      statusLabels[order.status] ?? order.status,
      order.courier,
      order.trackingNumber,
      order.subtotal,
      order.shippingCost,
      order.discount,
      order.promoCode,
      order.total,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  const csv = "\uFEFF" + [headers.map(escapeCsvCell).join(","), ...rows].join("\r\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="pesanan-kila.csv"',
    },
  });
}
