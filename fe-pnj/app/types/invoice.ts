export type InvoiceStatus = "PAID" | "DRAFT" | "CANCELLED";
export type PaymentMethod = "CASH" | "BANK_TRANSFER" | "CARD" | "E_WALLET";

export type InvoiceItem = {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
  sellingPrice: number;
  discountAmount: number;
  lineTotal: number;
};

export type Invoice = {
  id: string;
  invoiceCode: string;
  branchId: string;
  branchName: string;
  saleStaffId: string;
  saleStaffName: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  paymentMethod: PaymentMethod;
  status: InvoiceStatus;
  createdAt: string;
  items: InvoiceItem[];
};
