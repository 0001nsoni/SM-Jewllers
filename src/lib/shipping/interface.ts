import { AddressData } from "@/types";

export interface ServiceabilityResponse {
  serviceable: boolean;
  pincode: string;
  city?: string;
  state?: string;
  estimatedDays: number;
  codAvailable: boolean;
}

export interface RateCalculationResponse {
  carrier: string;
  rate: number;
  currency: string;
}

export interface CreateShipmentPayload {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: AddressData;
  weightGrams: number;
  declaredValue: number;
  isCod: boolean;
  codAmount?: number;
}

export interface CreateShipmentResponse {
  success: boolean;
  awbNumber: string;
  trackingNumber: string;
  courierName: string;
  labelUrl?: string;
  message?: string;
}

export interface TrackingEvent {
  status: string;
  location?: string;
  description: string;
  eventTime: Date;
}

export interface TrackingResponse {
  awbNumber: string;
  orderNumber?: string;
  status: string;
  currentLocation?: string;
  estimatedDelivery?: Date;
  events: TrackingEvent[];
}

export interface IShippingProvider {
  name: string;
  checkServiceability(pincode: string): Promise<ServiceabilityResponse>;
  calculateRate(weightGrams: number, pincode: string): Promise<RateCalculationResponse>;
  createShipment(payload: CreateShipmentPayload): Promise<CreateShipmentResponse>;
  trackShipment(awbNumber: string): Promise<TrackingResponse>;
  cancelShipment(awbNumber: string): Promise<{ success: boolean; message: string }>;
}
