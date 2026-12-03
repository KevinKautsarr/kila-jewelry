"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { changePassword, updateProfile } from "@/src/lib/actions/account";

interface AccountProfileInitial {
  name: string;
  email: string;
  telepon: string;
  alamat: string;
  provinsi: string;
  kota: string;
  kodePos: string;
}

export default function AccountForms({
  initial,
}: {
  initial: AccountProfileInitial;
}) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [telepon, setTelepon] = useState(initial.telepon);
  const [alamat, setAlamat] = useState(initial.alamat);
  const [provinsi, setProvinsi] = useState(initial.provinsi);
  const [kota, setKota] = useState(initial.kota);
  const [kodePos, setKodePos] = useState(initial.kodePos);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError(null);
    setProfileSaved(false);
    setProfileSaving(true);

    const result = await updateProfile({
      name,
      telepon,
      alamat,
      provinsi,
      kota,
      kodePos,
    });

    setProfileSaving(false);
    if (!result.success) {
      setProfileError(result.error);
      return;
    }
    setProfileSaved(true);
    router.refresh();
  };

  const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordSaved(false);
    setPasswordSaving(true);

    const result = await changePassword({ currentPassword, newPassword });
    setPasswordSaving(false);

    if (!result.success) {
      setPasswordError(result.error);
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setPasswordSaved(true);
  };

  return (
    <div className="mt-12 space-y-12">
      <form
        onSubmit={handleProfileSubmit}
        className="space-y-6 border border-white/10 p-6 sm:p-8"
      >
        <h2 className="font-serif text-xl text-foreground">
          Profil &amp; Alamat Pengiriman Default
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="account-name"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Nama Lengkap
            </label>
            <input
              id="account-name"
              type="text"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-muted">
              Email
            </p>
            <p className="mt-2 border border-white/10 px-4 py-3 text-sm text-muted">
              {initial.email}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="account-telepon"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Nomor Telepon
          </label>
          <input
            id="account-telepon"
            type="tel"
            placeholder="08..."
            value={telepon}
            onChange={(event) => setTelepon(event.target.value)}
            className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
          />
        </div>

        <div>
          <label
            htmlFor="account-alamat"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Alamat Lengkap
          </label>
          <textarea
            id="account-alamat"
            rows={2}
            value={alamat}
            onChange={(event) => setAlamat(event.target.value)}
            className="mt-2 w-full resize-none border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <label
              htmlFor="account-provinsi"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Provinsi
            </label>
            <input
              id="account-provinsi"
              type="text"
              value={provinsi}
              onChange={(event) => setProvinsi(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <label
              htmlFor="account-kota"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Kota/Kabupaten
            </label>
            <input
              id="account-kota"
              type="text"
              value={kota}
              onChange={(event) => setKota(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <label
              htmlFor="account-kodePos"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Kode Pos
            </label>
            <input
              id="account-kodePos"
              type="text"
              value={kodePos}
              onChange={(event) => setKodePos(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>
        </div>

        {profileError && (
          <p role="alert" className="text-xs text-red-400">
            {profileError}
          </p>
        )}
        {profileSaved && (
          <p className="text-xs text-foreground">Profil berhasil disimpan.</p>
        )}

        <button
          type="submit"
          disabled={profileSaving}
          className="inline-flex items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black disabled:opacity-50"
        >
          {profileSaving ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-6 border border-white/10 p-6 sm:p-8"
      >
        <h2 className="font-serif text-xl text-foreground">Ubah Password</h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label
              htmlFor="current-password"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Password Saat Ini
            </label>
            <input
              id="current-password"
              type="password"
              required
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="text-xs uppercase tracking-widest text-muted"
            >
              Password Baru (min. 8 karakter)
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className="mt-2 w-full border border-white/15 bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-white/40"
            />
          </div>
        </div>

        {passwordError && (
          <p role="alert" className="text-xs text-red-400">
            {passwordError}
          </p>
        )}
        {passwordSaved && (
          <p className="text-xs text-foreground">Password berhasil diubah.</p>
        )}

        <button
          type="submit"
          disabled={passwordSaving}
          className="inline-flex items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black disabled:opacity-50"
        >
          {passwordSaving ? "Memperbarui..." : "Ubah Password"}
        </button>
      </form>
    </div>
  );
}
