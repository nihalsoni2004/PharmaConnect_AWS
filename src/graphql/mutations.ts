/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

import * as APITypes from "../API";
type GeneratedMutation<InputType, OutputType> = string & {
  __generatedMutationInput: InputType;
  __generatedMutationOutput: OutputType;
};

export const createAgency = /* GraphQL */ `mutation CreateAgency(
  $input: CreateAgencyInput!
  $condition: ModelAgencyConditionInput
) {
  createAgency(input: $input, condition: $condition) {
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
    drugLicenseUrl
    pharmacistCertificateUrl
    panCardUrl
    verificationStatus
    verifiedAt
    verifiedBy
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
` as GeneratedMutation<
  APITypes.CreateAgencyMutationVariables,
  APITypes.CreateAgencyMutation
>;
export const updateAgency = /* GraphQL */ `mutation UpdateAgency(
  $input: UpdateAgencyInput!
  $condition: ModelAgencyConditionInput
) {
  updateAgency(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.UpdateAgencyMutationVariables,
  APITypes.UpdateAgencyMutation
>;
export const deleteAgency = /* GraphQL */ `mutation DeleteAgency(
  $input: DeleteAgencyInput!
  $condition: ModelAgencyConditionInput
) {
  deleteAgency(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.DeleteAgencyMutationVariables,
  APITypes.DeleteAgencyMutation
>;
export const createShop = /* GraphQL */ `mutation CreateShop(
  $input: CreateShopInput!
  $condition: ModelShopConditionInput
) {
  createShop(input: $input, condition: $condition) {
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
    drugLicenseUrl
    pharmacistCertificateUrl
    panCardUrl
    verificationStatus
    verifiedAt
    verifiedBy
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
` as GeneratedMutation<
  APITypes.CreateShopMutationVariables,
  APITypes.CreateShopMutation
>;
export const updateShop = /* GraphQL */ `mutation UpdateShop(
  $input: UpdateShopInput!
  $condition: ModelShopConditionInput
) {
  updateShop(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.UpdateShopMutationVariables,
  APITypes.UpdateShopMutation
>;
export const deleteShop = /* GraphQL */ `mutation DeleteShop(
  $input: DeleteShopInput!
  $condition: ModelShopConditionInput
) {
  deleteShop(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.DeleteShopMutationVariables,
  APITypes.DeleteShopMutation
>;
export const createMedicine = /* GraphQL */ `mutation CreateMedicine(
  $input: CreateMedicineInput!
  $condition: ModelMedicineConditionInput
) {
  createMedicine(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.CreateMedicineMutationVariables,
  APITypes.CreateMedicineMutation
>;
export const updateMedicine = /* GraphQL */ `mutation UpdateMedicine(
  $input: UpdateMedicineInput!
  $condition: ModelMedicineConditionInput
) {
  updateMedicine(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.UpdateMedicineMutationVariables,
  APITypes.UpdateMedicineMutation
>;
export const deleteMedicine = /* GraphQL */ `mutation DeleteMedicine(
  $input: DeleteMedicineInput!
  $condition: ModelMedicineConditionInput
) {
  deleteMedicine(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.DeleteMedicineMutationVariables,
  APITypes.DeleteMedicineMutation
>;
export const createOrder = /* GraphQL */ `mutation CreateOrder(
  $input: CreateOrderInput!
  $condition: ModelOrderConditionInput
) {
  createOrder(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.CreateOrderMutationVariables,
  APITypes.CreateOrderMutation
>;
export const updateOrder = /* GraphQL */ `mutation UpdateOrder(
  $input: UpdateOrderInput!
  $condition: ModelOrderConditionInput
) {
  updateOrder(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.UpdateOrderMutationVariables,
  APITypes.UpdateOrderMutation
>;
export const deleteOrder = /* GraphQL */ `mutation DeleteOrder(
  $input: DeleteOrderInput!
  $condition: ModelOrderConditionInput
) {
  deleteOrder(input: $input, condition: $condition) {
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
` as GeneratedMutation<
  APITypes.DeleteOrderMutationVariables,
  APITypes.DeleteOrderMutation
>;
