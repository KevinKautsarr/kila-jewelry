"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { changePassword, updateProfile } from "@/src/lib/actions/account";
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Textarea from "@/src/components/ui/Textarea";
import Button from "@/src/components/ui/Button";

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
        className="space-y-6 border border-subtle p-6 sm:p-8"
      >
        <h2 className="font-serif text-xl text-foreground">
          Profil &amp; Alamat Pengiriman Default
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Nama Lengkap" id="account-name" required>
            <Input
              type="text"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>

          <div>
            <p className="text-label uppercase text-muted">Email</p>
            <p className="mt-2 flex h-12 items-center border border-subtle px-4 text-sm text-muted">
              {initial.email}
            </p>
          </div>
        </div>

        <Field label="Nomor Telepon" id="account-telepon">
          <Input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="08..."
            value={telepon}
            onChange={(event) => setTelepon(event.target.value)}
          />
        </Field>

        <Field label="Alamat Lengkap" id="account-alamat">
          <Textarea
            rows={2}
            autoComplete="street-address"
            value={alamat}
            onChange={(event) => setAlamat(event.target.value)}
          />
        </Field>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          <Field label="Provinsi" id="account-provinsi">
            <Input
              type="text"
              value={provinsi}
              onChange={(event) => setProvinsi(event.target.value)}
            />
          </Field>

          <Field label="Kota/Kabupaten" id="account-kota">
            <Input
              type="text"
              value={kota}
              onChange={(event) => setKota(event.target.value)}
            />
          </Field>

          <Field label="Kode Pos" id="account-kodePos">
            <Input
              type="text"
              autoComplete="postal-code"
              inputMode="numeric"
              value={kodePos}
              onChange={(event) => setKodePos(event.target.value)}
            />
          </Field>
        </div>

        {profileError && (
          <p role="alert" className="text-xs text-danger">
            {profileError}
          </p>
        )}
        {profileSaved && (
          <p className="text-xs text-success">Profil berhasil disimpan.</p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={profileSaving}
        >
          {profileSaving ? "Menyimpan..." : "Simpan Profil"}
        </Button>
      </form>

      <form
        onSubmit={handlePasswordSubmit}
        className="space-y-6 border border-subtle p-6 sm:p-8"
      >
        <h2 className="font-serif text-xl text-foreground">Ubah Password</h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Field label="Password Saat Ini" id="current-password" required>
            <Input
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
            />
          </Field>

          <Field
            label="Password Baru (min. 8 karakter)"
            id="new-password"
            required
          >
            <Input
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
            />
          </Field>
        </div>

        {passwordError && (
          <p role="alert" className="text-xs text-danger">
            {passwordError}
          </p>
        )}
        {passwordSaved && (
          <p className="text-xs text-success">Password berhasil diubah.</p>
        )}

        <Button
          type="submit"
          variant="secondary"
          size="lg"
          loading={passwordSaving}
        >
          {passwordSaving ? "Memperbarui..." : "Ubah Password"}
        </Button>
      </form>
    </div>
  );
}
