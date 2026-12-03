import { describe, expect, it } from "vitest";
import { formatRupiah } from "@/src/lib/format";
import { isCategoryValue } from "@/src/lib/categories";
import { isOrderStatusValue } from "@/src/lib/orderStatus";
import { isSortValue, sortToOrderBy } from "@/src/lib/sort";

describe("domain helpers", () => {
  it("formats IDR currency without decimals", () => {
    expect(formatRupiah(2450000)).toMatch(/Rp\s*2\.450\.000/);
  });

  it("validates product categories", () => {
    expect(isCategoryValue("kalung")).toBe(true);
    expect(isCategoryValue("cincin")).toBe(true);
    expect(isCategoryValue("anting")).toBe(true);
    expect(isCategoryValue("gelang")).toBe(true);
    expect(isCategoryValue("jam")).toBe(false);
  });

  it("validates order statuses", () => {
    expect(isOrderStatusValue("pending")).toBe(true);
    expect(isOrderStatusValue("paid")).toBe(true);
    expect(isOrderStatusValue("shipped")).toBe(true);
    expect(isOrderStatusValue("completed")).toBe(true);
    expect(isOrderStatusValue("cancelled")).toBe(true);
    expect(isOrderStatusValue("refunded")).toBe(false);
  });

  it("maps sort values to Prisma orderBy", () => {
    expect(isSortValue("terbaru")).toBe(true);
    expect(isSortValue("harga-asc")).toBe(true);
    expect(isSortValue("harga-desc")).toBe(true);
    expect(isSortValue("random")).toBe(false);
    expect(sortToOrderBy("harga-asc")).toEqual({ price: "asc" });
    expect(sortToOrderBy("harga-desc")).toEqual({ price: "desc" });
    expect(sortToOrderBy("terbaru")).toEqual({ createdAt: "desc" });
  });
});
