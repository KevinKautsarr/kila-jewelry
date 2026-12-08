"use client";

import { useState, type FormEvent } from "react";
import { submitContactMessage } from "@/src/lib/actions/contactMessage";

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
      <div>
        <label
          htmlFor="name"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Nama
        </label>
        <input
          id="name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      <div>
        <label
          htmlFor="message"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Pesan
        </label>
        <textarea
          id="message"
          required
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="mt-2 w-full resize-none border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center border border-white/30 px-8 py-3 text-sm tracking-wide text-foreground transition-colors duration-300 hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
      </button>
    </form>
  );
}
