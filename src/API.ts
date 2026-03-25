/* tslint:disable */
/* eslint-disable */
//  This file was automatically generated and should not be edited.

export type CreateAgencyInput = {
  id?: string | null,
  agencyName: string,
  ownerName: string,
  email: string,
  phone: string,
  address: string,
  city: string,
  state: string,
  pincode: string,
  gst: string,
  drugLicense: string,
  licenseValidity: string,
  drugLicenseUrl?: string | null,
  pharmacistCertificateUrl?: string | null,
  panCardUrl?: string | null,
  verificationStatus?: string | null,
  verifiedAt?: string | null,
  verifiedBy?: string | null,
  userType: string,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type ModelAgencyConditionInput = {
  agencyName?: ModelStringInput | null,
  ownerName?: ModelStringInput | null,
  email?: ModelStringInput | null,
  phone?: ModelStringInput | null,
  address?: ModelStringInput | null,
  city?: ModelStringInput | null,
  state?: ModelStringInput | null,
  pincode?: ModelStringInput | null,
  gst?: ModelStringInput | null,
  drugLicense?: ModelStringInput | null,
  licenseValidity?: ModelStringInput | null,
  userType?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelAgencyConditionInput | null > | null,
  or?: Array< ModelAgencyConditionInput | null > | null,
  not?: ModelAgencyConditionInput | null,
  owner?: ModelStringInput | null,
};

export type ModelStringInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
  size?: ModelSizeInput | null,
};

export enum ModelAttributeTypes {
  binary = "binary",
  binarySet = "binarySet",
  bool = "bool",
  list = "list",
  map = "map",
  number = "number",
  numberSet = "numberSet",
  string = "string",
  stringSet = "stringSet",
  _null = "_null",
}


export type ModelSizeInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
};

export type Agency = {
  __typename: "Agency",
  id: string,
  agencyName: string,
  ownerName: string,
  email: string,
  phone: string,
  address: string,
  city: string,
  state: string,
  pincode: string,
  gst: string,
  drugLicense: string,
  licenseValidity: string,
  drugLicenseUrl?: string | null,
  pharmacistCertificateUrl?: string | null,
  panCardUrl?: string | null,
  verificationStatus: string,
  verifiedAt?: string | null,
  verifiedBy?: string | null,
  userType: string,
  medicines?: ModelMedicineConnection | null,
  createdAt: string,
  updatedAt: string,
  owner?: string | null,
};

export type ModelMedicineConnection = {
  __typename: "ModelMedicineConnection",
  items:  Array<Medicine | null >,
  nextToken?: string | null,
};

export type Medicine = {
  __typename: "Medicine",
  id: string,
  agencyId: string,
  medicineName: string,
  brandName: string,
  packSize: string,
  description?: string | null,
  imageUrl?: string | null,
  mrp: number,
  sellingPrice: number,
  quantity: number,
  moq: number,
  expiryDate: string,
  variants?:  Array<Variant | null > | null,
  agency?: Agency | null,
  createdAt: string,
  updatedAt: string,
  owner?: string | null,
};

export type Variant = {
  __typename: "Variant",
  packSize: string,
  mrp: number,
  sellingPrice: number,
};

export type UpdateAgencyInput = {
  id: string,
  agencyName?: string | null,
  ownerName?: string | null,
  email?: string | null,
  phone?: string | null,
  address?: string | null,
  city?: string | null,
  state?: string | null,
  pincode?: string | null,
  gst?: string | null,
  drugLicense?: string | null,
  licenseValidity?: string | null,
  userType?: string | null,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type DeleteAgencyInput = {
  id: string,
};

export type CreateShopInput = {
  id?: string | null,
  shopName: string,
  ownerName: string,
  email: string,
  phone: string,
  address: string,
  city: string,
  state: string,
  pincode: string,
  gst?: string | null,
  drugLicense: string,
  licenseValidity: string,
  drugLicenseUrl?: string | null,
  pharmacistCertificateUrl?: string | null,
  panCardUrl?: string | null,
  verificationStatus?: string | null,
  verifiedAt?: string | null,
  verifiedBy?: string | null,
  userType: string,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type ModelShopConditionInput = {
  shopName?: ModelStringInput | null,
  ownerName?: ModelStringInput | null,
  email?: ModelStringInput | null,
  phone?: ModelStringInput | null,
  address?: ModelStringInput | null,
  city?: ModelStringInput | null,
  state?: ModelStringInput | null,
  pincode?: ModelStringInput | null,
  gst?: ModelStringInput | null,
  drugLicense?: ModelStringInput | null,
  licenseValidity?: ModelStringInput | null,
  userType?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelShopConditionInput | null > | null,
  or?: Array< ModelShopConditionInput | null > | null,
  not?: ModelShopConditionInput | null,
  owner?: ModelStringInput | null,
};

export type Shop = {
  __typename: "Shop",
  id: string,
  shopName: string,
  ownerName: string,
  email: string,
  phone: string,
  address: string,
  city: string,
  state: string,
  pincode: string,
  gst?: string | null,
  drugLicense: string,
  licenseValidity: string,
  drugLicenseUrl?: string | null,
  pharmacistCertificateUrl?: string | null,
  panCardUrl?: string | null,
  verificationStatus: string,
  verifiedAt?: string | null,
  verifiedBy?: string | null,
  userType: string,
  orders?: ModelOrderConnection | null,
  createdAt: string,
  updatedAt: string,
  owner?: string | null,
};

export type ModelOrderConnection = {
  __typename: "ModelOrderConnection",
  items:  Array<Order | null >,
  nextToken?: string | null,
};

export type Order = {
  __typename: "Order",
  id: string,
  shopId: string,
  agencyId: string,
  agencyName: string,
  buyerName: string,
  items:  Array<OrderItem | null >,
  totalAmount: number,
  status: OrderStatus,
  orderDate: string,
  shop?: Shop | null,
  createdAt: string,
  updatedAt: string,
  owner?: string | null,
};

export type OrderItem = {
  __typename: "OrderItem",
  medicineId: string,
  medicineName: string,
  brandName: string,
  variant?: string | null,
  quantity: number,
  price: number,
};

export enum OrderStatus {
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED",
}


export type UpdateShopInput = {
  id: string,
  shopName?: string | null,
  ownerName?: string | null,
  email?: string | null,
  phone?: string | null,
  address?: string | null,
  city?: string | null,
  state?: string | null,
  pincode?: string | null,
  gst?: string | null,
  drugLicense?: string | null,
  licenseValidity?: string | null,
  userType?: string | null,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type DeleteShopInput = {
  id: string,
};

export type CreateMedicineInput = {
  id?: string | null,
  agencyId: string,
  medicineName: string,
  brandName: string,
  packSize: string,
  description?: string | null,
  imageUrl?: string | null,
  mrp: number,
  sellingPrice: number,
  quantity: number,
  moq: number,
  expiryDate: string,
  variants?: Array< VariantInput | null > | null,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type VariantInput = {
  packSize: string,
  mrp: number,
  sellingPrice: number,
};

export type ModelMedicineConditionInput = {
  agencyId?: ModelIDInput | null,
  medicineName?: ModelStringInput | null,
  brandName?: ModelStringInput | null,
  packSize?: ModelStringInput | null,
  description?: ModelStringInput | null,
  imageUrl?: ModelStringInput | null,
  mrp?: ModelFloatInput | null,
  sellingPrice?: ModelFloatInput | null,
  quantity?: ModelIntInput | null,
  moq?: ModelIntInput | null,
  expiryDate?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelMedicineConditionInput | null > | null,
  or?: Array< ModelMedicineConditionInput | null > | null,
  not?: ModelMedicineConditionInput | null,
  owner?: ModelStringInput | null,
};

export type ModelIDInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
  size?: ModelSizeInput | null,
};

export type ModelFloatInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
};

export type ModelIntInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  attributeExists?: boolean | null,
  attributeType?: ModelAttributeTypes | null,
};

export type UpdateMedicineInput = {
  id: string,
  agencyId?: string | null,
  medicineName?: string | null,
  brandName?: string | null,
  packSize?: string | null,
  description?: string | null,
  imageUrl?: string | null,
  mrp?: number | null,
  sellingPrice?: number | null,
  quantity?: number | null,
  moq?: number | null,
  expiryDate?: string | null,
  variants?: Array< VariantInput | null > | null,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type DeleteMedicineInput = {
  id: string,
};

export type CreateOrderInput = {
  id?: string | null,
  shopId: string,
  agencyId: string,
  agencyName: string,
  buyerName: string,
  items: Array< OrderItemInput | null >,
  totalAmount: number,
  status: OrderStatus,
  orderDate: string,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type OrderItemInput = {
  medicineId: string,
  medicineName: string,
  brandName: string,
  variant?: string | null,
  quantity: number,
  price: number,
};

export type ModelOrderConditionInput = {
  shopId?: ModelIDInput | null,
  agencyId?: ModelIDInput | null,
  agencyName?: ModelStringInput | null,
  buyerName?: ModelStringInput | null,
  totalAmount?: ModelFloatInput | null,
  status?: ModelOrderStatusInput | null,
  orderDate?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelOrderConditionInput | null > | null,
  or?: Array< ModelOrderConditionInput | null > | null,
  not?: ModelOrderConditionInput | null,
  owner?: ModelStringInput | null,
};

export type ModelOrderStatusInput = {
  eq?: OrderStatus | null,
  ne?: OrderStatus | null,
};

export type UpdateOrderInput = {
  id: string,
  shopId?: string | null,
  agencyId?: string | null,
  agencyName?: string | null,
  buyerName?: string | null,
  items?: Array< OrderItemInput | null > | null,
  totalAmount?: number | null,
  status?: OrderStatus | null,
  orderDate?: string | null,
  createdAt?: string | null,
  updatedAt?: string | null,
};

export type DeleteOrderInput = {
  id: string,
};

export type ModelAgencyFilterInput = {
  id?: ModelIDInput | null,
  agencyName?: ModelStringInput | null,
  ownerName?: ModelStringInput | null,
  email?: ModelStringInput | null,
  phone?: ModelStringInput | null,
  address?: ModelStringInput | null,
  city?: ModelStringInput | null,
  state?: ModelStringInput | null,
  pincode?: ModelStringInput | null,
  gst?: ModelStringInput | null,
  drugLicense?: ModelStringInput | null,
  licenseValidity?: ModelStringInput | null,
  userType?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelAgencyFilterInput | null > | null,
  or?: Array< ModelAgencyFilterInput | null > | null,
  not?: ModelAgencyFilterInput | null,
  owner?: ModelStringInput | null,
};

export type ModelAgencyConnection = {
  __typename: "ModelAgencyConnection",
  items:  Array<Agency | null >,
  nextToken?: string | null,
};

export type ModelShopFilterInput = {
  id?: ModelIDInput | null,
  shopName?: ModelStringInput | null,
  ownerName?: ModelStringInput | null,
  email?: ModelStringInput | null,
  phone?: ModelStringInput | null,
  address?: ModelStringInput | null,
  city?: ModelStringInput | null,
  state?: ModelStringInput | null,
  pincode?: ModelStringInput | null,
  gst?: ModelStringInput | null,
  drugLicense?: ModelStringInput | null,
  licenseValidity?: ModelStringInput | null,
  userType?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelShopFilterInput | null > | null,
  or?: Array< ModelShopFilterInput | null > | null,
  not?: ModelShopFilterInput | null,
  owner?: ModelStringInput | null,
};

export type ModelShopConnection = {
  __typename: "ModelShopConnection",
  items:  Array<Shop | null >,
  nextToken?: string | null,
};

export type ModelMedicineFilterInput = {
  id?: ModelIDInput | null,
  agencyId?: ModelIDInput | null,
  medicineName?: ModelStringInput | null,
  brandName?: ModelStringInput | null,
  packSize?: ModelStringInput | null,
  description?: ModelStringInput | null,
  imageUrl?: ModelStringInput | null,
  mrp?: ModelFloatInput | null,
  sellingPrice?: ModelFloatInput | null,
  quantity?: ModelIntInput | null,
  moq?: ModelIntInput | null,
  expiryDate?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelMedicineFilterInput | null > | null,
  or?: Array< ModelMedicineFilterInput | null > | null,
  not?: ModelMedicineFilterInput | null,
  owner?: ModelStringInput | null,
};

export type ModelStringKeyConditionInput = {
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
};

export enum ModelSortDirection {
  ASC = "ASC",
  DESC = "DESC",
}


export type ModelOrderFilterInput = {
  id?: ModelIDInput | null,
  shopId?: ModelIDInput | null,
  agencyId?: ModelIDInput | null,
  agencyName?: ModelStringInput | null,
  buyerName?: ModelStringInput | null,
  totalAmount?: ModelFloatInput | null,
  status?: ModelOrderStatusInput | null,
  orderDate?: ModelStringInput | null,
  createdAt?: ModelStringInput | null,
  updatedAt?: ModelStringInput | null,
  and?: Array< ModelOrderFilterInput | null > | null,
  or?: Array< ModelOrderFilterInput | null > | null,
  not?: ModelOrderFilterInput | null,
  owner?: ModelStringInput | null,
};

export type ModelSubscriptionAgencyFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  agencyName?: ModelSubscriptionStringInput | null,
  ownerName?: ModelSubscriptionStringInput | null,
  email?: ModelSubscriptionStringInput | null,
  phone?: ModelSubscriptionStringInput | null,
  address?: ModelSubscriptionStringInput | null,
  city?: ModelSubscriptionStringInput | null,
  state?: ModelSubscriptionStringInput | null,
  pincode?: ModelSubscriptionStringInput | null,
  gst?: ModelSubscriptionStringInput | null,
  drugLicense?: ModelSubscriptionStringInput | null,
  licenseValidity?: ModelSubscriptionStringInput | null,
  userType?: ModelSubscriptionStringInput | null,
  createdAt?: ModelSubscriptionStringInput | null,
  updatedAt?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionAgencyFilterInput | null > | null,
  or?: Array< ModelSubscriptionAgencyFilterInput | null > | null,
  owner?: ModelStringInput | null,
};

export type ModelSubscriptionIDInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  in?: Array< string | null > | null,
  notIn?: Array< string | null > | null,
};

export type ModelSubscriptionStringInput = {
  ne?: string | null,
  eq?: string | null,
  le?: string | null,
  lt?: string | null,
  ge?: string | null,
  gt?: string | null,
  contains?: string | null,
  notContains?: string | null,
  between?: Array< string | null > | null,
  beginsWith?: string | null,
  in?: Array< string | null > | null,
  notIn?: Array< string | null > | null,
};

export type ModelSubscriptionShopFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  shopName?: ModelSubscriptionStringInput | null,
  ownerName?: ModelSubscriptionStringInput | null,
  email?: ModelSubscriptionStringInput | null,
  phone?: ModelSubscriptionStringInput | null,
  address?: ModelSubscriptionStringInput | null,
  city?: ModelSubscriptionStringInput | null,
  state?: ModelSubscriptionStringInput | null,
  pincode?: ModelSubscriptionStringInput | null,
  gst?: ModelSubscriptionStringInput | null,
  drugLicense?: ModelSubscriptionStringInput | null,
  licenseValidity?: ModelSubscriptionStringInput | null,
  userType?: ModelSubscriptionStringInput | null,
  createdAt?: ModelSubscriptionStringInput | null,
  updatedAt?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionShopFilterInput | null > | null,
  or?: Array< ModelSubscriptionShopFilterInput | null > | null,
  owner?: ModelStringInput | null,
};

export type ModelSubscriptionMedicineFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  agencyId?: ModelSubscriptionIDInput | null,
  medicineName?: ModelSubscriptionStringInput | null,
  brandName?: ModelSubscriptionStringInput | null,
  packSize?: ModelSubscriptionStringInput | null,
  description?: ModelSubscriptionStringInput | null,
  imageUrl?: ModelSubscriptionStringInput | null,
  mrp?: ModelSubscriptionFloatInput | null,
  sellingPrice?: ModelSubscriptionFloatInput | null,
  quantity?: ModelSubscriptionIntInput | null,
  moq?: ModelSubscriptionIntInput | null,
  expiryDate?: ModelSubscriptionStringInput | null,
  createdAt?: ModelSubscriptionStringInput | null,
  updatedAt?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionMedicineFilterInput | null > | null,
  or?: Array< ModelSubscriptionMedicineFilterInput | null > | null,
  owner?: ModelStringInput | null,
};

export type ModelSubscriptionFloatInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  in?: Array< number | null > | null,
  notIn?: Array< number | null > | null,
};

export type ModelSubscriptionIntInput = {
  ne?: number | null,
  eq?: number | null,
  le?: number | null,
  lt?: number | null,
  ge?: number | null,
  gt?: number | null,
  between?: Array< number | null > | null,
  in?: Array< number | null > | null,
  notIn?: Array< number | null > | null,
};

export type ModelSubscriptionOrderFilterInput = {
  id?: ModelSubscriptionIDInput | null,
  shopId?: ModelSubscriptionIDInput | null,
  agencyId?: ModelSubscriptionIDInput | null,
  agencyName?: ModelSubscriptionStringInput | null,
  buyerName?: ModelSubscriptionStringInput | null,
  totalAmount?: ModelSubscriptionFloatInput | null,
  status?: ModelSubscriptionStringInput | null,
  orderDate?: ModelSubscriptionStringInput | null,
  createdAt?: ModelSubscriptionStringInput | null,
  updatedAt?: ModelSubscriptionStringInput | null,
  and?: Array< ModelSubscriptionOrderFilterInput | null > | null,
  or?: Array< ModelSubscriptionOrderFilterInput | null > | null,
  owner?: ModelStringInput | null,
};

export type CreateAgencyMutationVariables = {
  input: CreateAgencyInput,
  condition?: ModelAgencyConditionInput | null,
};

export type CreateAgencyMutation = {
  createAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type UpdateAgencyMutationVariables = {
  input: UpdateAgencyInput,
  condition?: ModelAgencyConditionInput | null,
};

export type UpdateAgencyMutation = {
  updateAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type DeleteAgencyMutationVariables = {
  input: DeleteAgencyInput,
  condition?: ModelAgencyConditionInput | null,
};

export type DeleteAgencyMutation = {
  deleteAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type CreateShopMutationVariables = {
  input: CreateShopInput,
  condition?: ModelShopConditionInput | null,
};

export type CreateShopMutation = {
  createShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type UpdateShopMutationVariables = {
  input: UpdateShopInput,
  condition?: ModelShopConditionInput | null,
};

export type UpdateShopMutation = {
  updateShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type DeleteShopMutationVariables = {
  input: DeleteShopInput,
  condition?: ModelShopConditionInput | null,
};

export type DeleteShopMutation = {
  deleteShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type CreateMedicineMutationVariables = {
  input: CreateMedicineInput,
  condition?: ModelMedicineConditionInput | null,
};

export type CreateMedicineMutation = {
  createMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type UpdateMedicineMutationVariables = {
  input: UpdateMedicineInput,
  condition?: ModelMedicineConditionInput | null,
};

export type UpdateMedicineMutation = {
  updateMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type DeleteMedicineMutationVariables = {
  input: DeleteMedicineInput,
  condition?: ModelMedicineConditionInput | null,
};

export type DeleteMedicineMutation = {
  deleteMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type CreateOrderMutationVariables = {
  input: CreateOrderInput,
  condition?: ModelOrderConditionInput | null,
};

export type CreateOrderMutation = {
  createOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type UpdateOrderMutationVariables = {
  input: UpdateOrderInput,
  condition?: ModelOrderConditionInput | null,
};

export type UpdateOrderMutation = {
  updateOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type DeleteOrderMutationVariables = {
  input: DeleteOrderInput,
  condition?: ModelOrderConditionInput | null,
};

export type DeleteOrderMutation = {
  deleteOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type GetAgencyQueryVariables = {
  id: string,
};

export type GetAgencyQuery = {
  getAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type ListAgenciesQueryVariables = {
  filter?: ModelAgencyFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListAgenciesQuery = {
  listAgencies?:  {
    __typename: "ModelAgencyConnection",
    items:  Array< {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetShopQueryVariables = {
  id: string,
};

export type GetShopQuery = {
  getShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type ListShopsQueryVariables = {
  filter?: ModelShopFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListShopsQuery = {
  listShops?:  {
    __typename: "ModelShopConnection",
    items:  Array< {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetMedicineQueryVariables = {
  id: string,
};

export type GetMedicineQuery = {
  getMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type ListMedicinesQueryVariables = {
  filter?: ModelMedicineFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListMedicinesQuery = {
  listMedicines?:  {
    __typename: "ModelMedicineConnection",
    items:  Array< {
      __typename: "Medicine",
      id: string,
      agencyId: string,
      medicineName: string,
      brandName: string,
      packSize: string,
      description?: string | null,
      imageUrl?: string | null,
      mrp: number,
      sellingPrice: number,
      quantity: number,
      moq: number,
      expiryDate: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type MedicinesByAgencyIdAndCreatedAtQueryVariables = {
  agencyId: string,
  createdAt?: ModelStringKeyConditionInput | null,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelMedicineFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type MedicinesByAgencyIdAndCreatedAtQuery = {
  medicinesByAgencyIdAndCreatedAt?:  {
    __typename: "ModelMedicineConnection",
    items:  Array< {
      __typename: "Medicine",
      id: string,
      agencyId: string,
      medicineName: string,
      brandName: string,
      packSize: string,
      description?: string | null,
      imageUrl?: string | null,
      mrp: number,
      sellingPrice: number,
      quantity: number,
      moq: number,
      expiryDate: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type GetOrderQueryVariables = {
  id: string,
};

export type GetOrderQuery = {
  getOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type ListOrdersQueryVariables = {
  filter?: ModelOrderFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type ListOrdersQuery = {
  listOrders?:  {
    __typename: "ModelOrderConnection",
    items:  Array< {
      __typename: "Order",
      id: string,
      shopId: string,
      agencyId: string,
      agencyName: string,
      buyerName: string,
      totalAmount: number,
      status: OrderStatus,
      orderDate: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type OrdersByShopIdAndCreatedAtQueryVariables = {
  shopId: string,
  createdAt?: ModelStringKeyConditionInput | null,
  sortDirection?: ModelSortDirection | null,
  filter?: ModelOrderFilterInput | null,
  limit?: number | null,
  nextToken?: string | null,
};

export type OrdersByShopIdAndCreatedAtQuery = {
  ordersByShopIdAndCreatedAt?:  {
    __typename: "ModelOrderConnection",
    items:  Array< {
      __typename: "Order",
      id: string,
      shopId: string,
      agencyId: string,
      agencyName: string,
      buyerName: string,
      totalAmount: number,
      status: OrderStatus,
      orderDate: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null >,
    nextToken?: string | null,
  } | null,
};

export type OnCreateAgencySubscriptionVariables = {
  filter?: ModelSubscriptionAgencyFilterInput | null,
  owner?: string | null,
};

export type OnCreateAgencySubscription = {
  onCreateAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnUpdateAgencySubscriptionVariables = {
  filter?: ModelSubscriptionAgencyFilterInput | null,
  owner?: string | null,
};

export type OnUpdateAgencySubscription = {
  onUpdateAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnDeleteAgencySubscriptionVariables = {
  filter?: ModelSubscriptionAgencyFilterInput | null,
  owner?: string | null,
};

export type OnDeleteAgencySubscription = {
  onDeleteAgency?:  {
    __typename: "Agency",
    id: string,
    agencyName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst: string,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    medicines?:  {
      __typename: "ModelMedicineConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnCreateShopSubscriptionVariables = {
  filter?: ModelSubscriptionShopFilterInput | null,
  owner?: string | null,
};

export type OnCreateShopSubscription = {
  onCreateShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnUpdateShopSubscriptionVariables = {
  filter?: ModelSubscriptionShopFilterInput | null,
  owner?: string | null,
};

export type OnUpdateShopSubscription = {
  onUpdateShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnDeleteShopSubscriptionVariables = {
  filter?: ModelSubscriptionShopFilterInput | null,
  owner?: string | null,
};

export type OnDeleteShopSubscription = {
  onDeleteShop?:  {
    __typename: "Shop",
    id: string,
    shopName: string,
    ownerName: string,
    email: string,
    phone: string,
    address: string,
    city: string,
    state: string,
    pincode: string,
    gst?: string | null,
    drugLicense: string,
    licenseValidity: string,
    userType: string,
    orders?:  {
      __typename: "ModelOrderConnection",
      nextToken?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnCreateMedicineSubscriptionVariables = {
  filter?: ModelSubscriptionMedicineFilterInput | null,
  owner?: string | null,
};

export type OnCreateMedicineSubscription = {
  onCreateMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnUpdateMedicineSubscriptionVariables = {
  filter?: ModelSubscriptionMedicineFilterInput | null,
  owner?: string | null,
};

export type OnUpdateMedicineSubscription = {
  onUpdateMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnDeleteMedicineSubscriptionVariables = {
  filter?: ModelSubscriptionMedicineFilterInput | null,
  owner?: string | null,
};

export type OnDeleteMedicineSubscription = {
  onDeleteMedicine?:  {
    __typename: "Medicine",
    id: string,
    agencyId: string,
    medicineName: string,
    brandName: string,
    packSize: string,
    description?: string | null,
    imageUrl?: string | null,
    mrp: number,
    sellingPrice: number,
    quantity: number,
    moq: number,
    expiryDate: string,
    variants?:  Array< {
      __typename: "Variant",
      packSize: string,
      mrp: number,
      sellingPrice: number,
    } | null > | null,
    agency?:  {
      __typename: "Agency",
      id: string,
      agencyName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst: string,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnCreateOrderSubscriptionVariables = {
  filter?: ModelSubscriptionOrderFilterInput | null,
  owner?: string | null,
};

export type OnCreateOrderSubscription = {
  onCreateOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnUpdateOrderSubscriptionVariables = {
  filter?: ModelSubscriptionOrderFilterInput | null,
  owner?: string | null,
};

export type OnUpdateOrderSubscription = {
  onUpdateOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};

export type OnDeleteOrderSubscriptionVariables = {
  filter?: ModelSubscriptionOrderFilterInput | null,
  owner?: string | null,
};

export type OnDeleteOrderSubscription = {
  onDeleteOrder?:  {
    __typename: "Order",
    id: string,
    shopId: string,
    agencyId: string,
    agencyName: string,
    buyerName: string,
    items:  Array< {
      __typename: "OrderItem",
      medicineId: string,
      medicineName: string,
      brandName: string,
      variant?: string | null,
      quantity: number,
      price: number,
    } | null >,
    totalAmount: number,
    status: OrderStatus,
    orderDate: string,
    shop?:  {
      __typename: "Shop",
      id: string,
      shopName: string,
      ownerName: string,
      email: string,
      phone: string,
      address: string,
      city: string,
      state: string,
      pincode: string,
      gst?: string | null,
      drugLicense: string,
      licenseValidity: string,
      userType: string,
      createdAt: string,
      updatedAt: string,
      owner?: string | null,
    } | null,
    createdAt: string,
    updatedAt: string,
    owner?: string | null,
  } | null,
};
