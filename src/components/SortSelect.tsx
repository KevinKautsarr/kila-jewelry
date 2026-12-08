"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { sortOptions, type SortValue } from "@/src/lib/sort";
import Select from "@/src/components/ui/Select";
import Button from "@/src/components/ui/Button";
import Dialog from "@/src/components/ui/Dialog";

export default function SortSelect({
  activeSort,
}: {
  activeSort: SortValue;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const handleChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "terbaru") {
      params.delete("sort");
    } else {
      params.set("sort", value);
    }
    params.delete("page");
    const queryString = params.toString();
    router.push(queryString ? `/katalog?${queryString}` : "/katalog");
  };

  return (
    <>
      <div className="hidden sm:block">
        <Select
          value={activeSort}
          onChange={(event) => handleChange(event.target.value)}
          aria-label="Urutkan produk"
          className="h-10 w-auto text-label uppercase"
        >
          {sortOptions.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-background"
            >
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="shrink-0 sm:hidden">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => setOpen(true)}
          className="h-10 px-3"
        >
          <ArrowUpDown aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.5} />
          Urutkan
        </Button>

        <Dialog
          open={open}
          onClose={() => setOpen(false)}
          title="Urutkan Produk"
          side="bottom"
        >
          <div className="divide-y divide-white/10 px-6 py-2">
            {sortOptions.map((option) => {
              const checked = activeSort === option.value;
              return (
                <label
                  key={option.value}
                  className="flex min-h-12 cursor-pointer items-center justify-between py-3 text-sm text-foreground"
                >
                  <span>{option.label}</span>
                  <input
                    type="radio"
                    name="mobile-sort"
                    value={option.value}
                    checked={checked}
                    onChange={() => {
                      handleChange(option.value);
                      setOpen(false);
                    }}
                    className="h-4 w-4 accent-accent"
                  />
                </label>
              );
            })}
          </div>
        </Dialog>
      </div>
    </>
  );
}
