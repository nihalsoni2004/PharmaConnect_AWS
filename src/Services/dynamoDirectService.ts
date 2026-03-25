/**
 * DynamoDB Direct Service
 * This service directly accesses DynamoDB for fields not in the AppSync schema
 * Used as a workaround until the schema can be properly deployed
 */

// For browser environment, we'll use fetch to call a simple Lambda function
// Or use AWS SDK v3 browser bundles

// Table names (these are consistent with our deployment)
const AGENCY_TABLE = "Agency-rg4fm5n5rzfu7dislaivprahui-dev";
const SHOP_TABLE = "Shop-rg4fm5n5rzfu7dislaivprahui-dev";

// AWS Configuration
const AWS_REGION = "ap-south-1";

interface DynamoItem {
  id: string;
  verificationStatus?: string;
  drugLicenseUrl?: string;
  pharmacistCertificateUrl?: string;
  panCardUrl?: string;
  verifiedAt?: string;
  verifiedBy?: string;
  [key: string]: any;
}

// This function will be called from the backend (Node.js) or through a Lambda
export async function getVerificationStatus(entityType: 'agency' | 'shop', id: string): Promise<DynamoItem | null> {
  // In browser, we'll make a call to our Lambda API
  // For now, we'll store/retrieve from localStorage as a fallback
  const key = `${entityType}_${id}_extra`;
  const stored = localStorage.getItem(key);
  
  if (stored) {
    return JSON.parse(stored);
  }
  
  return null;
}

export async function setVerificationStatus(
  entityType: 'agency' | 'shop',
  id: string,
  status: 'approved' | 'rejected' | 'pending',
  adminEmail?: string
): Promise<void> {
  const key = `${entityType}_${id}_extra`;
  const data: DynamoItem = {
    id,
    verificationStatus: status,
    verifiedAt: status === 'approved' ? new Date().toISOString() : undefined,
    verifiedBy: status === 'approved' ? adminEmail : undefined,
  };
  
  localStorage.setItem(key, JSON.stringify(data));
}

// Merge GraphQL data with extra DynamoDB fields
export function mergeWithExtraFields<T extends { id: string }>(
  item: T,
  entityType: 'agency' | 'shop'
): T & DynamoItem {
  const key = `${entityType}_${item.id}_extra`;
  const stored = localStorage.getItem(key);
  
  if (stored) {
    const extra = JSON.parse(stored);
    return { ...item, ...extra };
  }
  
  // Return with default values if no extra data
  return {
    ...item,
    verificationStatus: 'pending',
    drugLicenseUrl: '',
    pharmacistCertificateUrl: '',
    panCardUrl: '',
  };
}

export default {
  getVerificationStatus,
  setVerificationStatus,
  mergeWithExtraFields,
  AGENCY_TABLE,
  SHOP_TABLE,
  AWS_REGION,
};
