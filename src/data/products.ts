export type ProductCategory = "kalung" | "cincin" | "anting" | "gelang";

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  category: ProductCategory;
  image: string;
  images?: string[];
  material?: string;
  dimensions?: string;
  weight?: string;
  stock?: number;
  variants?: string[];
}

export const products: Product[] = [
  {
    id: "kalung-lumen",
    name: "Lumen Necklace",
    price: 2450000,
    description: "Kalung rantai perak dengan liontin bulat halus, memantulkan cahaya lembut.",
    category: "kalung",
    image: "/products/kalung-1.png",
    images: ["/products/kalung-1.png", "/products/kalung-2.png"],
    material: "Sterling Silver 925, bebas nikel & hipoalergenik",
    dimensions: "Panjang rantai 42 cm + 5 cm extender, diameter liontin 10 mm",
    weight: "4.2 gram",
    variants: ["42 cm", "45 cm", "50 cm"],
  },
  {
    id: "kalung-aria",
    name: "Aria Pendant",
    price: 3150000,
    description: "Liontin minimalis berlapis rhodium dengan aksen batu zirkon tunggal.",
    category: "kalung",
    image: "/products/kalung-2.png",
    images: ["/products/kalung-2.png", "/products/kalung-1.png"],
    material: "Sterling Silver 925 berlapis Rhodium, Cubic Zirconia AAAAA",
    dimensions: "Panjang rantai 45 cm, ukuran liontin 8 × 6 mm",
    weight: "3.8 gram",
    variants: ["42 cm", "45 cm", "50 cm"],
  },
  {
    id: "cincin-solstice",
    name: "Solstice Ring",
    price: 1890000,
    description: "Cincin perak sterling dengan lekuk asimetris terinspirasi cahaya bulan.",
    category: "cincin",
    image: "/products/cincin-1.png",
    images: ["/products/cincin-1.png", "/products/cincin-2.png"],
    material: "Sterling Silver 925 dengan finishing high-polish",
    dimensions: "Lebar band 3.2 mm (tersedia ukuran 5–9)",
    weight: "3.5 gram",
    variants: ["5", "6", "7", "8", "9"],
  },
  {
    id: "cincin-vera",
    name: "Vera Band",
    price: 2200000,
    description: "Cincin polos bertekstur satin, dirancang untuk dipakai sehari-hari.",
    category: "cincin",
    image: "/products/cincin-2.png",
    images: ["/products/cincin-2.png", "/products/cincin-1.png"],
    material: "Sterling Silver 925 dengan finishing satin-matte",
    dimensions: "Lebar band 2.5 mm, ketebalan 1.6 mm (tersedia ukuran 5–9)",
    weight: "3.1 gram",
    variants: ["5", "6", "7", "8", "9"],
  },
  {
    id: "anting-nova",
    name: "Nova Studs",
    price: 1650000,
    description: "Anting stud kecil dengan kilau berlian sintetis, ringan dan versatile.",
    category: "anting",
    image: "/products/anting-1.png",
    images: ["/products/anting-1.png", "/products/anting-2.png"],
    material: "Sterling Silver 925 berlapis Rhodium, Cubic Zirconia",
    dimensions: "Diameter stud 5 mm, pengait push-back ergonomis",
    weight: "1.8 gram (sepasang)",
  },
  {
    id: "anting-selene",
    name: "Selene Drops",
    price: 2750000,
    description: "Anting gantung berbentuk bulan sabit dengan finishing silver matte.",
    category: "anting",
    image: "/products/anting-2.png",
    images: ["/products/anting-2.png", "/products/anting-1.png"],
    material: "Sterling Silver 925 dengan finishing brushed matte",
    dimensions: "Panjang total 28 mm, lebar bulan sabit 12 mm",
    weight: "3.4 gram (sepasang)",
  },
  {
    id: "gelang-lumina",
    name: "Lumina Bracelet",
    price: 2980000,
    description: "Gelang rantai halus dengan bandul kecil, elegan untuk tampilan berlapis.",
    category: "gelang",
    image: "/products/gelang-1.png",
    images: ["/products/gelang-1.png", "/products/gelang-2.png"],
    material: "Sterling Silver 925 dengan pengait lobster clasp",
    dimensions: "Lingkar 16 cm + 3 cm rantai penyesuai",
    weight: "4.0 gram",
    variants: ["S (15 cm)", "M (16 cm)", "L (18 cm)"],
  },
  {
    id: "gelang-orin",
    name: "Orin Cuff",
    price: 3400000,
    description: "Gelang cuff terbuka dengan permukaan mengkilap, statement piece minimalis.",
    category: "gelang",
    image: "/products/gelang-2.png",
    images: ["/products/gelang-2.png", "/products/gelang-1.png"],
    material: "Solid Sterling Silver 925 dengan lapisan anti-tarnish",
    dimensions: "Diameter dalam 58 mm (open-cuff fleksibel), lebar 5 mm",
    weight: "11.5 gram",
  },
];
