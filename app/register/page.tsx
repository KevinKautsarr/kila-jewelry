"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { registerUser } from "@/src/lib/actions/registerUser";
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Button from "@/src/components/ui/Button";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await registerUser({ name, email, password });

    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    const signInResult = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (signInResult?.error) {
      router.push("/login");
      return;
    }

    router.push("/");
    router.refresh();
  };

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-24 sm:px-10">
      <h1 className="font-serif text-3xl text-foreground sm:text-4xl">
        Buat Akun
      </h1>
      <p className="mt-3 text-muted">
        Daftar untuk menyimpan riwayat pesananmu.
      </p>

      <form onSubmit={handleSubmit} className="mt-10 space-y-6">
        <Field label="Nama" id="name" required>
          <Input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        <Field label="Email" id="email" required>
          <Input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </Field>

        <Field
          label="Kata Sandi"
          id="password"
          hint="Minimal 8 karakter."
          required
        >
          <Input
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={isSubmitting}
        >
          {isSubmitting ? "Memproses..." : "Daftar"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-foreground underline hover:text-accent">
          Masuk
        </Link>
      </p>
    </div>
  );
}
