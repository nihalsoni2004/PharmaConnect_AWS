import { ModelInit, MutableModel, __modelMeta__, ManagedIdentifier } from "@aws-amplify/datastore";
// @ts-ignore
import { LazyLoading, LazyLoadingDisabled, AsyncCollection, AsyncItem } from "@aws-amplify/datastore";

export enum OrderStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED"
}

type EagerVariant = {
  readonly id: string;
  readonly name: string;
  readonly mrp: number;
  readonly sellingPrice: number;
  readonly quantity: number;
  readonly moq: number;
  readonly expiryDate: string;
}

type LazyVariant = {
  readonly id: string;
  readonly name: string;
  readonly mrp: number;
  readonly sellingPrice: number;
  readonly quantity: number;
  readonly moq: number;
  readonly expiryDate: string;
}

export declare type Variant = LazyLoading extends LazyLoadingDisabled ? EagerVariant : LazyVariant

export declare const Variant: (new (init: ModelInit<Variant>) => Variant)

type EagerOrderItem = {
  readonly medicineId: string;
  readonly medicineName: string;
  readonly brandName: string;
  readonly variant?: string | null;
  readonly quantity: number;
  readonly price: number;
}

type LazyOrderItem = {
  readonly medicineId: string;
  readonly medicineName: string;
  readonly brandName: string;
  readonly variant?: string | null;
  readonly quantity: number;
  readonly price: number;
}

export declare type OrderItem = LazyLoading extends LazyLoadingDisabled ? EagerOrderItem : LazyOrderItem

export declare const OrderItem: (new (init: ModelInit<OrderItem>) => OrderItem)

type EagerAgency = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Agency, 'id'>;
  };
  readonly id: string;
  readonly agencyName: string;
  readonly ownerName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly city: string;
  readonly state: string;
  readonly pincode: string;
  readonly gst: string;
  readonly drugLicense: string;
  readonly licenseValidity: string;
  readonly owner?: string | null;
  readonly userType: string;
  readonly medicines?: (Medicine | null)[] | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

type LazyAgency = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Agency, 'id'>;
  };
  readonly id: string;
  readonly agencyName: string;
  readonly ownerName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly city: string;
  readonly state: string;
  readonly pincode: string;
  readonly gst: string;
  readonly drugLicense: string;
  readonly licenseValidity: string;
  readonly owner?: string | null;
  readonly userType: string;
  readonly medicines: AsyncCollection<Medicine>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export declare type Agency = LazyLoading extends LazyLoadingDisabled ? EagerAgency : LazyAgency

export declare const Agency: (new (init: ModelInit<Agency>) => Agency) & {
  copyOf(source: Agency, mutator: (draft: MutableModel<Agency>) => MutableModel<Agency> | void): Agency;
}

type EagerShop = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Shop, 'id'>;
  };
  readonly id: string;
  readonly shopName: string;
  readonly ownerName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly city: string;
  readonly state: string;
  readonly pincode: string;
  readonly gst?: string | null;
  readonly drugLicense: string;
  readonly licenseValidity: string;
  readonly userType: string;
  readonly orders?: (Order | null)[] | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

type LazyShop = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Shop, 'id'>;
  };
  readonly id: string;
  readonly shopName: string;
  readonly ownerName: string;
  readonly email: string;
  readonly phone: string;
  readonly address: string;
  readonly city: string;
  readonly state: string;
  readonly pincode: string;
  readonly gst?: string | null;
  readonly drugLicense: string;
  readonly licenseValidity: string;
  readonly userType: string;
  readonly orders: AsyncCollection<Order>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export declare type Shop = LazyLoading extends LazyLoadingDisabled ? EagerShop : LazyShop

export declare const Shop: (new (init: ModelInit<Shop>) => Shop) & {
  copyOf(source: Shop, mutator: (draft: MutableModel<Shop>) => MutableModel<Shop> | void): Shop;
}

type EagerMedicine = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Medicine, 'id'>;
  };
  readonly id: string;
  readonly agencyId: string;
  readonly medicineName: string;
  readonly brandName: string;
  readonly description?: string | null;
  readonly imageUrl?: string | null;
  readonly mrp: number;
  readonly sellingPrice: number;
  readonly quantity: number;
  readonly moq: number;
  readonly expiryDate: string;
  readonly variants?: (Variant | null)[] | null;
  readonly agency?: Agency | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

type LazyMedicine = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Medicine, 'id'>;
  };
  readonly id: string;
  readonly agencyId: string;
  readonly medicineName: string;
  readonly brandName: string;
  readonly description?: string | null;
  readonly imageUrl?: string | null;
  readonly mrp: number;
  readonly sellingPrice: number;
  readonly quantity: number;
  readonly moq: number;
  readonly expiryDate: string;
  readonly variants?: (Variant | null)[] | null;
  readonly agency: AsyncItem<Agency | undefined>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export declare type Medicine = LazyLoading extends LazyLoadingDisabled ? EagerMedicine : LazyMedicine

export declare const Medicine: (new (init: ModelInit<Medicine>) => Medicine) & {
  copyOf(source: Medicine, mutator: (draft: MutableModel<Medicine>) => MutableModel<Medicine> | void): Medicine;
}

type EagerOrder = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Order, 'id'>;
  };
  readonly id: string;
  readonly shopId: string;
  readonly agencyId: string;
  readonly agencyName: string;
  readonly buyerName: string;
  readonly items: (OrderItem | null)[];
  readonly totalAmount: number;
  readonly status: OrderStatus | keyof typeof OrderStatus;
  readonly orderDate: string;
  readonly shop?: Shop | null;
  readonly createdAt: string;
  readonly updatedAt: string;
}

type LazyOrder = {
  readonly [__modelMeta__]: {
    identifier: ManagedIdentifier<Order, 'id'>;
  };
  readonly id: string;
  readonly shopId: string;
  readonly agencyId: string;
  readonly agencyName: string;
  readonly buyerName: string;
  readonly items: (OrderItem | null)[];
  readonly totalAmount: number;
  readonly status: OrderStatus | keyof typeof OrderStatus;
  readonly orderDate: string;
  readonly shop: AsyncItem<Shop | undefined>;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export declare type Order = LazyLoading extends LazyLoadingDisabled ? EagerOrder : LazyOrder

export declare const Order: (new (init: ModelInit<Order>) => Order) & {
  copyOf(source: Order, mutator: (draft: MutableModel<Order>) => MutableModel<Order> | void): Order;
}