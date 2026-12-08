// Contoh testimoni untuk keperluan portofolio (bukan ulasan pelanggan nyata).
export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  city: string;
}

export const testimonials: Testimonial[] = [
  {
    id: "nadia-jakarta",
    quote:
      "Desainnya tenang dan ringan dipakai seharian. Lapisan rhodium-nya tetap berkilau meski sering terkena udara lembap.",
    author: "Nadia",
    city: "Jakarta",
  },
  {
    id: "raka-bandung",
    quote:
      "Kemasan kotak beludrunya rapi sekali untuk hadiah. Proses checkout jelas dan resi pengiriman langsung terpantau.",
    author: "Raka",
    city: "Bandung",
  },
  {
    id: "clara-surabaya",
    quote:
      "Kulit saya sensitif terhadap logam campuran, tapi cincin perak 925 KILA nyaman tanpa iritasi sama sekali.",
    author: "Clara",
    city: "Surabaya",
  },
];
