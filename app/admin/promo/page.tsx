import { prisma } from "@/src/lib/prisma";
import { formatRupiah } from "@/src/lib/format";
import PromoForm from "@/src/components/admin/PromoForm";
import PromoActions from "@/src/components/admin/PromoActions";

export default async function AdminPromoPage() {
  const promos = await prisma.promoCode.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="font-serif text-2xl text-foreground">Kode Promo</h1>
      <p className="mt-2 text-sm text-muted">
        Kelola voucher diskon yang dapat digunakan pelanggan saat checkout.
      </p>

      <PromoForm />

      {promos.length === 0 ? (
        <p className="mt-10 border border-white/10 p-8 text-center text-sm text-muted">
          Belum ada kode promo.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase tracking-widest text-muted">
                <th className="py-3 pr-4 font-normal">Kode</th>
                <th className="py-3 pr-4 font-normal">Diskon</th>
                <th className="py-3 pr-4 font-normal">Min. Belanja</th>
                <th className="py-3 pr-4 font-normal">Status</th>
                <th className="py-3 pr-4 font-normal" />
              </tr>
            </thead>
            <tbody>
              {promos.map((promo) => (
                <tr key={promo.id} className="border-b border-white/10">
                  <td className="py-4 pr-4 font-mono text-foreground">
                    {promo.code}
                  </td>
                  <td className="py-4 pr-4 text-foreground">
                    {promo.discountType === "percent"
                      ? `${promo.discountValue}%`
                      : formatRupiah(promo.discountValue)}
                  </td>
                  <td className="py-4 pr-4 text-muted">
                    {promo.minPurchase > 0
                      ? formatRupiah(promo.minPurchase)
                      : "Tanpa minimal"}
                  </td>
                  <td className="py-4 pr-4">
                    <span
                      className={`text-xs uppercase tracking-widest ${
                        promo.isActive ? "text-foreground" : "text-muted/60"
                      }`}
                    >
                      {promo.isActive ? "Aktif" : "Nonaktif"}
                    </span>
                  </td>
                  <td className="py-4 pr-4">
                    <PromoActions id={promo.id} isActive={promo.isActive} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
