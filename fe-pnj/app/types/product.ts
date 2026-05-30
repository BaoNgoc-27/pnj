export type ProductStatus = "ACTIVE" | "DRAFT" | "DISCONTINUED" | "OUT_OF_STOCK";

export type ProductImage = {
  id: string;
  imageUrl: string;
  publicId: string;
  mainImage: boolean;
  sortOrder: number;
};

export type ProductVariant = {
  id?: string;
  skuCode: string;
  size: string;
  weight: number;
  weightUnit: string;
  importPrice: number;
  sellingPrice: number;
  discountPrice?: number | null;
  totalStock: number;
};

export type Product = {
  id: string;
  productCode: string;
  productName: string;
  categoryId: string;
  categoryName: string;
  materialId?: string | null;
  materialName?: string | null;
  purityId?: string | null;
  purityName?: string | null;
  colorId?: string | null;
  colorName?: string | null;
  goldAgeId?: string | null;
  goldAgeId?: string | null;
  goldAgeName?: string | null;
  gender: string;
  description: string;
  variants: ProductVariant[];
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
  images: ProductImage[];
  totalStock: number;
};
