/* tslint:disable */
/* eslint-disable */
// this is an auto generated file. This will be overwritten

import * as APITypes from "../API";
type GeneratedQuery<InputType, OutputType> = string & {
  __generatedQueryInput: InputType;
  __generatedQueryOutput: OutputType;
};

export const getAgency = /* GraphQL */ `query GetAgency($id: ID!) {
  getAgency(id: $id) {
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
` as GeneratedQuery<APITypes.GetAgencyQueryVariables, APITypes.GetAgencyQuery>;
export const listAgencies = /* GraphQL */ `query ListAgencies(
  $filter: ModelAgencyFilterInput
  $limit: Int
  $nextToken: String
) {
  listAgencies(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListAgenciesQueryVariables,
  APITypes.ListAgenciesQuery
>;
export const getShop = /* GraphQL */ `query GetShop($id: ID!) {
  getShop(id: $id) {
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
` as GeneratedQuery<APITypes.GetShopQueryVariables, APITypes.GetShopQuery>;
export const listShops = /* GraphQL */ `query ListShops(
  $filter: ModelShopFilterInput
  $limit: Int
  $nextToken: String
) {
  listShops(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
    nextToken
    __typename
  }
}
` as GeneratedQuery<APITypes.ListShopsQueryVariables, APITypes.ListShopsQuery>;
export const getMedicine = /* GraphQL */ `query GetMedicine($id: ID!) {
  getMedicine(id: $id) {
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
` as GeneratedQuery<
  APITypes.GetMedicineQueryVariables,
  APITypes.GetMedicineQuery
>;
export const listMedicines = /* GraphQL */ `query ListMedicines(
  $filter: ModelMedicineFilterInput
  $limit: Int
  $nextToken: String
) {
  listMedicines(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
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
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListMedicinesQueryVariables,
  APITypes.ListMedicinesQuery
>;
export const medicinesByAgencyIdAndCreatedAt = /* GraphQL */ `query MedicinesByAgencyIdAndCreatedAt(
  $agencyId: ID!
  $createdAt: ModelStringKeyConditionInput
  $sortDirection: ModelSortDirection
  $filter: ModelMedicineFilterInput
  $limit: Int
  $nextToken: String
) {
  medicinesByAgencyIdAndCreatedAt(
    agencyId: $agencyId
    createdAt: $createdAt
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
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
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.MedicinesByAgencyIdAndCreatedAtQueryVariables,
  APITypes.MedicinesByAgencyIdAndCreatedAtQuery
>;
export const getOrder = /* GraphQL */ `query GetOrder($id: ID!) {
  getOrder(id: $id) {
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
` as GeneratedQuery<APITypes.GetOrderQueryVariables, APITypes.GetOrderQuery>;
export const listOrders = /* GraphQL */ `query ListOrders(
  $filter: ModelOrderFilterInput
  $limit: Int
  $nextToken: String
) {
  listOrders(filter: $filter, limit: $limit, nextToken: $nextToken) {
    items {
      id
      shopId
      agencyId
      agencyName
      buyerName
      totalAmount
      status
      orderDate
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.ListOrdersQueryVariables,
  APITypes.ListOrdersQuery
>;
export const ordersByShopIdAndCreatedAt = /* GraphQL */ `query OrdersByShopIdAndCreatedAt(
  $shopId: ID!
  $createdAt: ModelStringKeyConditionInput
  $sortDirection: ModelSortDirection
  $filter: ModelOrderFilterInput
  $limit: Int
  $nextToken: String
) {
  ordersByShopIdAndCreatedAt(
    shopId: $shopId
    createdAt: $createdAt
    sortDirection: $sortDirection
    filter: $filter
    limit: $limit
    nextToken: $nextToken
  ) {
    items {
      id
      shopId
      agencyId
      agencyName
      buyerName
      totalAmount
      status
      orderDate
      createdAt
      updatedAt
      owner
      __typename
    }
    nextToken
    __typename
  }
}
` as GeneratedQuery<
  APITypes.OrdersByShopIdAndCreatedAtQueryVariables,
  APITypes.OrdersByShopIdAndCreatedAtQuery
>;
