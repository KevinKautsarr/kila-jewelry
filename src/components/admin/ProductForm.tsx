"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, X } from "lucide-react";
import { categories } from "@/src/lib/categories";
import { createProduct, updateProduct } from "@/src/lib/actions/manageProduct";
import Button from "@/src/components/ui/Button";

interface ProductFormValues {
  id: string;
  name: string;
  price: string;
  description: string;
  category: string;
  image: string;
  images: string;
  material: string;
  dimensions: string;
  weight: string;
  stock: string;
  variants: string;
}

function isPreviewableImageSrc(raw: string): boolean {
  const src = raw.trim();
  if (src.startsWith("/")) return src.length > 1;
  try {
    const parsed = new URL(src);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function ProductForm({
  mode,
  initialValues,
}: {
  mode: "create" | "edit";
  initialValues?: ProductFormValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>(
    initialValues ?? {
      id: "",
      name: "",
      price: "",
      description: "",
      category: categories[0].value,
      image: "",
      images: "",
      material: "",
      dimensions: "",
      weight: "",
      stock: "10",
      variants: "",
    }
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [failedPreviewSrc, setFailedPreviewSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (field: keyof ProductFormValues, value: string) => {
    if (field === "image") {
      setFailedPreviewSrc(null);
    }
    setValues((current) => ({ ...current, [field]: value }));
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !data.url) {
      throw new Error(data.error || "Gagal mengunggah gambar.");
    }
    return data.url;
  };

  const handleMainImageUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError(null);
    setIsUploading(true);
    try {
      const url = await uploadFile(file);
      if (url) {
        handleChange("image", url);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleGalleryUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    setError(null);
    setIsUploading(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadFile(file);
        if (url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        const existing = values.images
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter(Boolean);
        const merged = Array.from(new Set([...existing, ...uploadedUrls]));
        handleChange("images", merged.join(", "));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
    } finally {
      setIsUploading(false);
    }
  };

  const galleryList = values.images
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);

  const removeGalleryImage = (urlToRemove: string) => {
    const next = galleryList.filter((url) => url !== urlToRemove);
    handleChange("images", next.join(", "));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const input = {
      name: values.name,
      price: Number(values.price),
      description: values.description,
      category: values.category,
      image: values.image,
      images: values.images
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      material: values.material,
      dimensions: values.dimensions,
      weight: values.weight,
      stock: Number(values.stock),
      variants: values.variants
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const result =
      mode === "create"
        ? await createProduct({ id: values.id, ...input })
        : await updateProduct(values.id, input);

    if (!result.success) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    router.push("/admin/produk");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="mt-10 max-w-xl space-y-6">
      {mode === "create" ? (
        <div>
          <label
            htmlFor="id"
            className="text-xs uppercase tracking-widest text-muted"
          >
            ID Produk (slug)
          </label>
          <input
            id="id"
            type="text"
            required
            placeholder="mis. kalung-aurora"
            value={values.id}
            onChange={(event) => handleChange("id", event.target.value)}
            className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
          />
        </div>
      ) : (
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">
            ID Produk
          </p>
          <p className="mt-2 text-sm text-muted">{values.id}</p>
        </div>
      )}

      <div>
        <label
          htmlFor="name"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Nama Produk
        </label>
        <input
          id="name"
          type="text"
          required
          value={values.name}
          onChange={(event) => handleChange("name", event.target.value)}
          className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="price"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Harga (Rp)
          </label>
          <input
            id="price"
            type="number"
            required
            min={1}
            value={values.price}
            onChange={(event) => handleChange("price", event.target.value)}
            className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Kategori
          </label>
          <select
            id="category"
            required
            value={values.category}
            onChange={(event) => handleChange("category", event.target.value)}
            className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
          >
            {categories.map((category) => (
              <option
                key={category.value}
                value={category.value}
                className="bg-background"
              >
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="image"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Gambar Utama
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs text-foreground transition-colors hover:border-white/40">
            <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{isUploading ? "Mengunggah..." : "Upload File"}</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              onChange={handleMainImageUpload}
              disabled={isUploading}
              className="sr-only"
            />
          </label>
        </div>

        <input
          id="image"
          type="text"
          required
          placeholder="/products/kalung-aurora.png"
          value={values.image}
          onChange={(event) => handleChange("image", event.target.value)}
          className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />

        {values.image.trim() && (
          <div className="mt-3">
            {isPreviewableImageSrc(values.image) &&
            failedPreviewSrc !== values.image.trim() ? (
              <div className="aspect-product relative w-28 overflow-hidden border border-control bg-surface">
                <Image
                  src={values.image.trim()}
                  alt="Pratinjau gambar utama"
                  fill
                  unoptimized
                  sizes="112px"
                  className="object-cover object-center"
                  onError={() => setFailedPreviewSrc(values.image.trim())}
                />
              </div>
            ) : (
              <p className="border border-subtle bg-surface px-3 py-2 text-xs text-muted">
                Pratinjau belum tersedia — pastikan path diawali{" "}
                <code className="text-foreground">/</code> atau{" "}
                <code className="text-foreground">https://</code> dan file
                dapat diakses.
              </p>
            )}
          </div>
        )}
      </div>

      <div>
        <div className="flex items-center justify-between gap-4">
          <label
            htmlFor="images"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Galeri Gambar Tambahan (opsional)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5 border border-white/20 px-3 py-1.5 text-xs text-foreground transition-colors hover:border-white/40">
            <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>{isUploading ? "Mengunggah..." : "Tambah Foto"}</span>
            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp,image/avif"
              onChange={handleGalleryUpload}
              disabled={isUploading}
              className="sr-only"
            />
          </label>
        </div>

        <textarea
          id="images"
          rows={2}
          placeholder="/products/kalung-2.png, /products/kalung-3.png"
          value={values.images}
          onChange={(event) => handleChange("images", event.target.value)}
          className="mt-2 w-full resize-none border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />

        {galleryList.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-3">
            {galleryList
              .filter((url) => isPreviewableImageSrc(url))
              .map((url) => (
                <div
                  key={url}
                  className="aspect-product relative w-16 overflow-hidden border border-control bg-surface"
                >
                  <Image
                    src={url}
                    alt="Foto galeri"
                    fill
                    unoptimized
                    sizes="64px"
                    className="object-cover object-center"
                  />
                  <button
                    type="button"
                    onClick={() => removeGalleryImage(url)}
                    aria-label="Hapus foto galeri"
                    className="absolute right-0.5 top-0.5 bg-overlay p-0.5 text-foreground hover:bg-black"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="material"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Material (opsional)
        </label>
        <input
          id="material"
          type="text"
          placeholder="Sterling Silver 925, bebas nikel"
          value={values.material}
          onChange={(event) => handleChange("material", event.target.value)}
          className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label
            htmlFor="dimensions"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Dimensi / Ukuran (opsional)
          </label>
          <input
            id="dimensions"
            type="text"
            placeholder="Panjang rantai 42 cm + 5 cm"
            value={values.dimensions}
            onChange={(event) => handleChange("dimensions", event.target.value)}
            className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
          />
        </div>

        <div>
          <label
            htmlFor="weight"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Berat (opsional)
          </label>
          <input
            id="weight"
            type="text"
            placeholder="4.2 gram"
            value={values.weight}
            onChange={(event) => handleChange("weight", event.target.value)}
            className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
          />
        </div>

        <div>
          <label
            htmlFor="stock"
            className="text-xs uppercase tracking-widest text-muted"
          >
            Stok
          </label>
          <input
            id="stock"
            type="number"
            required
            min={0}
            value={values.stock}
            onChange={(event) => handleChange("stock", event.target.value)}
            className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="variants"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Varian / Ukuran (opsional, pisahkan dengan koma)
        </label>
        <input
          id="variants"
          type="text"
          placeholder="mis. 5, 6, 7, 8, 9 atau 42 cm, 45 cm"
          value={values.variants}
          onChange={(event) => handleChange("variants", event.target.value)}
          className="mt-2 w-full border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      <div>
        <label
          htmlFor="description"
          className="text-xs uppercase tracking-widest text-muted"
        >
          Deskripsi
        </label>
        <textarea
          id="description"
          required
          rows={4}
          value={values.description}
          onChange={(event) => handleChange("description", event.target.value)}
          className="mt-2 w-full resize-none border border-control bg-transparent px-4 py-3 text-sm text-foreground outline-none transition-colors focus:border-strong"
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        loading={isSubmitting}
      >
        {isSubmitting
          ? "Menyimpan..."
          : mode === "create"
            ? "Tambah Produk"
            : "Simpan Perubahan"}
      </Button>
    </form>
  );
}
