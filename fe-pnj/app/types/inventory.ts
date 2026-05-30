export type Inventory = {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  branchId: string;
  branchName: string;
  quantity: number;
  minQuantity: number;
  lowStock: boolean;
  updatedAt: string;
};
