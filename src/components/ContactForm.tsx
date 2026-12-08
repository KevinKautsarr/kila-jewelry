"use client";

import { useState, type FormEvent } from "react";
import { submitContactMessage } from "@/src/lib/actions/contactMessage";
import Field from "@/src/components/ui/Field";
import Input from "@/src/components/ui/Input";
import Textarea from "@/src/components/ui/Textarea";
import Button from "@/src/components/ui/Button";

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const result = await submitContactMessage({ name, email, message });

    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    setSubmitted(true);
    setIsSubmitting(false);
  };

  if (submitted) {
    return (
      <div role="status" className="border border-subtle p-8 text-center">
        <p className="font-serif text-lg text-foreground">
          Terima kasih, pesanmu sudah terkirim.
        </p>
        <p className="mt-2 text-sm text-muted">
          Tim kami akan membalas secepatnya melalui email yang kamu berikan.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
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

      <Field label="Pesan" id="message" required>
        <Textarea
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
      </Field>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <Button type="submit" variant="primary" size="lg" loading={isSubmitting}>
        {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
      </Button>
    </form>
  );
}
