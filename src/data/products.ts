const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;

export type Product = {
  id: string;
  name: string;
  color: string;
  swatch: string;
  image: string;
  price: number;
  category: string;
  sizes: string[];
  inStock: boolean;
  note: string;
};

export const products: Product[] = [
  {
    id: "raven-tee-obsidian",
    name: "The Raven Emblem Tee",
    color: "Obsidian",
    swatch: "#171719",
    image: assetUrl("assets/black.jpg"),
    price: 98,
    category: "T-Shirts",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    inStock: true,
    note: "Midnight cotton · gold & rose stitch",
  },
  {
    id: "raven-tee-pearl",
    name: "The Raven Emblem Tee",
    color: "Pearl",
    swatch: "#e8e5df",
    image: assetUrl("assets/white.jpg"),
    price: 98,
    category: "T-Shirts",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    inStock: true,
    note: "Soft white cotton · gold & rose stitch",
  },
  {
    id: "raven-tee-oat",
    name: "The Raven Emblem Tee",
    color: "Oat",
    swatch: "#d7cdbb",
    image: assetUrl("assets/warm.jpg"),
    price: 98,
    category: "T-Shirts",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    inStock: true,
    note: "Warm stone cotton · gold & rose stitch",
  },
  {
    id: "raven-tee-oxblood",
    name: "The Raven Emblem Tee",
    color: "Oxblood",
    swatch: "#721326",
    image: assetUrl("assets/red.jpg"),
    price: 98,
    category: "T-Shirts",
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    inStock: true,
    note: "Deep wine cotton · gold & rose stitch",
  },
  {
    id: "raven-hoodie-noir",
    name: "The Nightwatch Hoodie",
    color: "Noir",
    swatch: "#201e20",
    image: assetUrl("assets/black-hoodie.webp"),
    price: 178,
    category: "Hoodies",
    sizes: ["S", "M", "L", "XL", "XXL"],
    inStock: true,
    note: "A quiet layer · crimson and gold stitch",
  },
  {
    id: "raven-crewneck-wine",
    name: "The Oxblood Crewneck",
    color: "Wine",
    swatch: "#4b1421",
    image: assetUrl("assets/red-sweater.webp"),
    price: 168,
    category: "Sweatshirts",
    sizes: ["XS", "S", "M", "L", "XL"],
    inStock: true,
    note: "Deep wine tone · signature chest emblem",
  },
  {
    id: "raven-long-sleeve-slate",
    name: "The Afterdark Long Sleeve",
    color: "Slate",
    swatch: "#5b5755",
    image: assetUrl("assets/black-sweater.webp"),
    price: 128,
    category: "Long Sleeves",
    sizes: ["XS", "S", "M", "L", "XL"],
    inStock: true,
    note: "An easy silhouette · rose and gold stitch",
  },
  {
    id: "raven-overshirt-onyx",
    name: "The Atelier Overshirt",
    color: "Onyx",
    swatch: "#2b2928",
    image: assetUrl("assets/black-jacket.webp"),
    price: 228,
    category: "Overshirts",
    sizes: ["S", "M", "L", "XL", "XXL"],
    inStock: true,
    note: "A considered outer layer · embroidered mark",
  },
];
