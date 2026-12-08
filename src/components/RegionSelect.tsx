"use client";

import { useEffect, useState } from "react";
import { fetchProvinces, fetchRegencies, type Province, type Regency } from "@/src/lib/region";
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Select from "@/src/components/ui/Select";

interface RegionSelectProps {
  provinsi: string;
  kota: string;
  onProvinsiChange: (value: string) => void;
  onKotaChange: (value: string) => void;
}

export default function RegionSelect({
  provinsi,
  kota,
  onProvinsiChange,
  onKotaChange,
}: RegionSelectProps) {
  const [provinces, setProvinces] = useState<Province[]>([]);
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [provincesStatus, setProvincesStatus] = useState<
    "loading" | "ready" | "error"
  >("loading");
  const [regenciesStatus, setRegenciesStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchProvinces()
      .then((data) => {
        if (cancelled) return;
        setProvinces(data);
        setProvincesStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setProvincesStatus("error");
        setManualMode(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedProvince =
    provinsi && !manualMode
      ? provinces.find((province) => province.name === provinsi)
      : undefined;

  const visibleRegencies = selectedProvince ? regencies : [];
  const effectiveRegenciesStatus = selectedProvince ? regenciesStatus : "idle";

  useEffect(() => {
    if (!selectedProvince) return;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setRegenciesStatus("loading");
    });

    fetchRegencies(selectedProvince.id)
      .then((data) => {
        if (cancelled) return;
        setRegencies(data);
        setRegenciesStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setRegenciesStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [selectedProvince]);

  const handleProvinsiSelect = (value: string) => {
    onProvinsiChange(value);
    onKotaChange("");
  };

  if (manualMode) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="Provinsi" id="provinsi" required>
          <Input
            type="text"
            value={provinsi}
            onChange={(event) => onProvinsiChange(event.target.value)}
            placeholder="Ketik nama provinsi"
          />
        </Field>
        <Field label="Kota/Kabupaten" id="kota" required>
          <Input
            type="text"
            value={kota}
            onChange={(event) => onKotaChange(event.target.value)}
            placeholder="Ketik nama kota/kabupaten"
          />
        </Field>
        {provincesStatus === "error" && (
          <p className="text-xs text-muted sm:col-span-2">
            Data wilayah otomatis sedang tidak tersedia — silakan isi manual.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <Field label="Provinsi" id="provinsi" required>
        <Select
          value={provinsi}
          onChange={(event) => handleProvinsiSelect(event.target.value)}
          disabled={provincesStatus === "loading"}
        >
          <option value="" className="bg-background">
            {provincesStatus === "loading" ? "Memuat provinsi..." : "Pilih provinsi"}
          </option>
          {provinces.map((province) => (
            <option key={province.id} value={province.name} className="bg-background">
              {province.name}
            </option>
          ))}
        </Select>
      </Field>

      <div>
        <Field label="Kota/Kabupaten" id="kota" required>
          <Select
            value={kota}
            onChange={(event) => onKotaChange(event.target.value)}
            disabled={!provinsi || effectiveRegenciesStatus === "loading"}
          >
            <option value="" className="bg-background">
              {effectiveRegenciesStatus === "loading" ? "Memuat kota..." : "Pilih kota/kabupaten"}
            </option>
            {visibleRegencies.map((regency) => (
              <option key={regency.id} value={regency.name} className="bg-background">
                {regency.name}
              </option>
            ))}
          </Select>
        </Field>
        {effectiveRegenciesStatus === "error" && (
          <p className="mt-2 text-xs text-muted">
            Gagal memuat daftar kota.{" "}
            <button
              type="button"
              onClick={() => setManualMode(true)}
              className="underline hover:text-foreground"
            >
              Isi manual saja
            </button>
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => setManualMode(true)}
        className="text-left text-xs text-muted underline hover:text-foreground sm:col-span-2"
      >
        Provinsi/kota tidak ditemukan? Isi manual
      </button>
    </div>
  );
}
