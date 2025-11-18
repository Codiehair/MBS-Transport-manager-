export type UserRole = 'ADMIN' | 'DRIVER' | 'CUSTOMER' | 'DISPATCHER';

export type DeliveryStatus = 'SCHEDULED' | 'IN_TRANSIT' | 'DELIVERED' | 'CANCELLED' | 'DELAYED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
}

export interface Material {
  id: string;
  name: string;
  sku: string;
  category: string;
  description?: string;
  quantity: number;
  unit: string;
  weight?: number;
}

export interface DeliveryItem {
  id: string;
  material: Material;
  quantity: number;
}

export interface Delivery {
  id: string;
  orderNumber: string;
  purchaseOrder?: string;
  salesOrder?: string;
  status: DeliveryStatus;
  scheduledDate: Date;
  completedDate?: Date;
  pickupAddress: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryPostal: string;
  currentLat?: number;
  currentLng?: number;
  proofOfDeliveryPhoto?: string;
  deliverySignature?: string;
  customer: Customer;
  driver?: User;
  items: DeliveryItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface DeliveryNote {
  id: string;
  content: string;
  isInternal: boolean;
  createdAt: Date;
}
