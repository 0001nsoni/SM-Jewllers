export type Role = "SUPER_ADMIN" | "ADMIN" | "CUSTOMER" | "INVENTORY_MANAGER" | "ORDER_MANAGER" | "SUPPORT_AGENT";

export type OrderStatus =
  | "PENDING"
  | "PAYMENT_CONFIRMED"
  | "PROCESSING"
  | "PACKED"
  | "READY_FOR_DISPATCH"
  | "SHIPPED"
  | "IN_TRANSIT"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "DELAYED"
  | "DELIVERY_FAILED"
  | "RTO_INITIATED"
  | "RETURNED"
  | "CANCELLED";

export type PaymentMethod = "RAZORPAY" | "COD";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";

export type CertificateStatus = "PENDING" | "ISSUED" | "REVOKED";

export type TicketCategory =
  | "ORDER"
  | "DELIVERY"
  | "DAMAGED_PRODUCT"
  | "WRONG_ITEM"
  | "SILVER_CERTIFICATE"
  | "RETURN_REFUND"
  | "PAYMENT"
  | "OTHER";

export type TicketPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";
export type TicketStatus = "OPEN" | "IN_PROGRESS" | "WAITING_FOR_CUSTOMER" | "RESOLVED" | "CLOSED";

export type InventoryTxType =
  | "PURCHASE"
  | "SALE"
  | "RESERVATION"
  | "RELEASE_RESERVATION"
  | "RETURN"
  | "DAMAGE"
  | "ADJUSTMENT";

export interface AddressData {
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

export interface ShippingProviderAdapter {
  checkServiceability(pincode: string): Promise<{ serviceable: boolean; estimatedDays: number }>;
  calculateRate(weightGrams: number, pincode: string): Promise<{ rate: number }>;
  createShipment(orderId: string, address: AddressData, weightGrams: number): Promise<{ awbNumber: string; trackingNumber: string; labelUrl?: string }>;
  trackShipment(awbNumber: string): Promise<{ status: string; currentLocation?: string; events: Array<{ status: string; location?: string; description: string; eventTime: Date }> }>;
  cancelShipment(awbNumber: string): Promise<{ success: boolean; message: string }>;
}
