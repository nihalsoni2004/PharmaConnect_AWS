/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

import * as APITypes from "../API";
type GeneratedSubscription<InputType, OutputType> = string & {
  __generatedSubscriptionInput: InputType;
  __generatedSubscriptionOutput: OutputType;
};

export const onCreateAgency = /* GraphQL */ `subscription OnCreateAgency(
  $filter: ModelSubscriptionAgencyFilterInput
  $owner: String
) {
  onCreateAgency(filter: $filter, owner: $owner) {
    id
    agencyName
    ownerName
    email
    phone
    address
    city
    state
    pincode
    gst
    drugLicense
    licenseValidity
    userType
    medicines {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateAgencySubscriptionVariables,
  APITypes.OnCreateAgencySubscription
>;
export const onUpdateAgency = /* GraphQL */ `subscription OnUpdateAgency(
  $filter: ModelSubscriptionAgencyFilterInput
  $owner: String
) {
  onUpdateAgency(filter: $filter, owner: $owner) {
    id
    agencyName
    ownerName
    email
    phone
    address
    city
    state
    pincode
    gst
    drugLicense
    licenseValidity
    userType
    medicines {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateAgencySubscriptionVariables,
  APITypes.OnUpdateAgencySubscription
>;
export const onDeleteAgency = /* GraphQL */ `subscription OnDeleteAgency(
  $filter: ModelSubscriptionAgencyFilterInput
  $owner: String
) {
  onDeleteAgency(filter: $filter, owner: $owner) {
    id
    agencyName
    ownerName
    email
    phone
    address
    city
    state
    pincode
    gst
    drugLicense
    licenseValidity
    userType
    medicines {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteAgencySubscriptionVariables,
  APITypes.OnDeleteAgencySubscription
>;
export const onCreateShop = /* GraphQL */ `subscription OnCreateShop(
  $filter: ModelSubscriptionShopFilterInput
  $owner: String
) {
  onCreateShop(filter: $filter, owner: $owner) {
    id
    shopName
    ownerName
    email
    phone
    address
    city
    state
    pincode
    gst
    drugLicense
    licenseValidity
    userType
    orders {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateShopSubscriptionVariables,
  APITypes.OnCreateShopSubscription
>;
export const onUpdateShop = /* GraphQL */ `subscription OnUpdateShop(
  $filter: ModelSubscriptionShopFilterInput
  $owner: String
) {
  onUpdateShop(filter: $filter, owner: $owner) {
    id
    shopName
    ownerName
    email
    phone
    address
    city
    state
    pincode
    gst
    drugLicense
    licenseValidity
    userType
    orders {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateShopSubscriptionVariables,
  APITypes.OnUpdateShopSubscription
>;
export const onDeleteShop = /* GraphQL */ `subscription OnDeleteShop(
  $filter: ModelSubscriptionShopFilterInput
  $owner: String
) {
  onDeleteShop(filter: $filter, owner: $owner) {
    id
    shopName
    ownerName
    email
    phone
    address
    city
    state
    pincode
    gst
    drugLicense
    licenseValidity
    userType
    orders {
      nextToken
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteShopSubscriptionVariables,
  APITypes.OnDeleteShopSubscription
>;
export const onCreateMedicine = /* GraphQL */ `subscription OnCreateMedicine(
  $filter: ModelSubscriptionMedicineFilterInput
  $owner: String
) {
  onCreateMedicine(filter: $filter, owner: $owner) {
    id
    agencyId
    medicineName
    brandName
    packSize
    description
    imageUrl
    mrp
    sellingPrice
    quantity
    moq
    expiryDate
    variants {
      packSize
      mrp
      sellingPrice
      __typename
    }
    agency {
      id
      agencyName
      ownerName
      email
      phone
      address
      city
      state
      pincode
      gst
      drugLicense
      licenseValidity
      userType
      createdAt
      updatedAt
      owner
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateMedicineSubscriptionVariables,
  APITypes.OnCreateMedicineSubscription
>;
export const onUpdateMedicine = /* GraphQL */ `subscription OnUpdateMedicine(
  $filter: ModelSubscriptionMedicineFilterInput
  $owner: String
) {
  onUpdateMedicine(filter: $filter, owner: $owner) {
    id
    agencyId
    medicineName
    brandName
    packSize
    description
    imageUrl
    mrp
    sellingPrice
    quantity
    moq
    expiryDate
    variants {
      packSize
      mrp
      sellingPrice
      __typename
    }
    agency {
      id
      agencyName
      ownerName
      email
      phone
      address
      city
      state
      pincode
      gst
      drugLicense
      licenseValidity
      userType
      createdAt
      updatedAt
      owner
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateMedicineSubscriptionVariables,
  APITypes.OnUpdateMedicineSubscription
>;
export const onDeleteMedicine = /* GraphQL */ `subscription OnDeleteMedicine(
  $filter: ModelSubscriptionMedicineFilterInput
  $owner: String
) {
  onDeleteMedicine(filter: $filter, owner: $owner) {
    id
    agencyId
    medicineName
    brandName
    packSize
    description
    imageUrl
    mrp
    sellingPrice
    quantity
    moq
    expiryDate
    variants {
      packSize
      mrp
      sellingPrice
      __typename
    }
    agency {
      id
      agencyName
      ownerName
      email
      phone
      address
      city
      state
      pincode
      gst
      drugLicense
      licenseValidity
      userType
      createdAt
      updatedAt
      owner
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteMedicineSubscriptionVariables,
  APITypes.OnDeleteMedicineSubscription
>;
export const onCreateOrder = /* GraphQL */ `subscription OnCreateOrder(
  $filter: ModelSubscriptionOrderFilterInput
  $owner: String
) {
  onCreateOrder(filter: $filter, owner: $owner) {
    id
    shopId
    agencyId
    agencyName
    buyerName
    items {
      medicineId
      medicineName
      brandName
      variant
      quantity
      price
      __typename
    }
    totalAmount
    status
    orderDate
    shop {
      id
      shopName
      ownerName
      email
      phone
      address
      city
      state
      pincode
      gst
      drugLicense
      licenseValidity
      userType
      createdAt
      updatedAt
      owner
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnCreateOrderSubscriptionVariables,
  APITypes.OnCreateOrderSubscription
>;
export const onUpdateOrder = /* GraphQL */ `subscription OnUpdateOrder(
  $filter: ModelSubscriptionOrderFilterInput
  $owner: String
) {
  onUpdateOrder(filter: $filter, owner: $owner) {
    id
    shopId
    agencyId
    agencyName
    buyerName
    items {
      medicineId
      medicineName
      brandName
      variant
      quantity
      price
      __typename
    }
    totalAmount
    status
    orderDate
    shop {
      id
      shopName
      ownerName
      email
      phone
      address
      city
      state
      pincode
      gst
      drugLicense
      licenseValidity
      userType
      createdAt
      updatedAt
      owner
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnUpdateOrderSubscriptionVariables,
  APITypes.OnUpdateOrderSubscription
>;
export const onDeleteOrder = /* GraphQL */ `subscription OnDeleteOrder(
  $filter: ModelSubscriptionOrderFilterInput
  $owner: String
) {
  onDeleteOrder(filter: $filter, owner: $owner) {
    id
    shopId
    agencyId
    agencyName
    buyerName
    items {
      medicineId
      medicineName
      brandName
      variant
      quantity
      price
      __typename
    }
    totalAmount
    status
    orderDate
    shop {
      id
      shopName
      ownerName
      email
      phone
      address
      city
      state
      pincode
      gst
      drugLicense
      licenseValidity
      userType
      createdAt
      updatedAt
      owner
      __typename
    }
    createdAt
    updatedAt
    owner
    __typename
  }
}
` as GeneratedSubscription<
  APITypes.OnDeleteOrderSubscriptionVariables,
  APITypes.OnDeleteOrderSubscription
>;
