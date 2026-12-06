export type ProductCategory = 'coffee' | 'cocoa' | 'spices' | 'herbal' | 'essential-oil';

export type ProductStockStatus = 'in-stock' | 'low-stock' | 'out-of-stock' | 'pre-order';

export type ProductBadge = 'new' | 'best-seller' | 'featured' | 'limited' | 'pre-order';

export type ListingType = 'b2b-bulk' | 'b2c-retail';

export interface TieredPricing {
  minKg: number;
  maxKg: number | null;
  pricePerKg: number;
}

export interface ProductOrigin {
  region: string;
  province: string;
  island: string;
}

export interface ProductSpec {
  variety?: string;
  process?: string;
  moisture?: string;
  defectRate?: string;
  altitude?: string;
  cuppingScore?: number;
  certifications?: string[];
  flavorNotes?: string[];
}

export interface ProductRating {
  score: number;
  count: number;
}

/** Packaging option for B2C retail products */
export interface PackagingVariant {
  id: string;
  size: number;               // numeric value, e.g. 200
  unit: 'g' | 'kg' | 'pcs'; // unit of measurement
  price: number;              // IDR per unit
  stock: number;              // units available
  sku?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  category: ProductCategory;
  listingType: ListingType;   // 'b2b-bulk' | 'b2c-retail'
  origin: ProductOrigin;
  thumbnail: string;           // use placeholder: /images/products/{slug}.jpg
  price: number;               // IDR, price per kg at minimum order (B2B) OR lowest variant price (B2C)
  originalPrice?: number;      // if on discount
  stock: ProductStockStatus;
  stockKg: number;             // available stock in kg (B2B), or total units (B2C uses variants.stock)
  minOrderKg: number;          // minimum order in kg (B2B); set to 0 for B2C
  tieredPricing: TieredPricing[];
  variants?: PackagingVariant[]; // B2C retail packaging options
  spec: ProductSpec;
  rating: ProductRating | null;
  badges: ProductBadge[];
  description: string;
  shortDescription: string;
}
