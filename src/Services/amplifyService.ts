import { generateClient } from 'aws-amplify/api';
import {
  signUp,
  confirmSignUp,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  getCurrentUser,
} from 'aws-amplify/auth';
import * as mutations from '@/graphql/mutations';
import * as queries from '@/graphql/queries';
import type {
  CreateAgencyInput,
  CreateShopInput,
  UpdateMedicineInput,
  ModelMedicineFilterInput,
  CreateMedicineInput as APICreateMedicineInput, // Renamed import
  VariantInput,  // Add this import
} from '@/API';
import { remove } from 'aws-amplify/storage';
import { GraphQLQuery } from '@aws-amplify/api';

const client = generateClient();

// API Base URL for our verification server
const API_BASE_URL = 'http://localhost:3001';

const MEDICINES_BY_AGENCY = /* GraphQL */ `
  query MedicinesByAgency($agencyId: ID!, $sortDirection: ModelSortDirection) {
    medicinesByAgencyIdAndCreatedAt(agencyId: $agencyId, sortDirection: $sortDirection) {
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
        variants {
          packSize
          mrp
          sellingPrice
        }
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;

const GET_MEDICINE = /* GraphQL */ `
  query GetMedicine($id: ID!) {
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
      }
      createdAt
      updatedAt
    }
  }
`;

const LIST_MEDICINES_FULL = /* GraphQL */ `
  query ListMedicinesFull($limit: Int, $nextToken: String) {
    listMedicines(limit: $limit, nextToken: $nextToken) {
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
        variants {
          packSize
          mrp
          sellingPrice
        }
        agency {
          id
          agencyName
          city
        }
        createdAt
        updatedAt
      }
      nextToken
    }
  }
`;

const LIST_AGENCIES_LITE = /* GraphQL */ `
  query ListAgenciesLite($limit: Int, $nextToken: String) {
    listAgencies(limit: $limit, nextToken: $nextToken) {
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
      }
      nextToken
    }
  }
`;

const LIST_SHOPS_ADMIN = /* GraphQL */ `
  query ListShopsAdmin($limit: Int, $nextToken: String) {
    listShops(limit: $limit, nextToken: $nextToken) {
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
      }
      nextToken
    }
  }
`;

export const authService = {
  // Register Agency
  async registerAgency(data: {
    email: string;
    password: string;
    agencyName: string;
    ownerName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    gst: string;
    drugLicense: string;
    licenseValidity: string;
    drugLicenseUrl?: string;
    pharmacistCertificateUrl?: string;
    panCardUrl?: string;
  }) {
    try {
      await signUp({
        username: data.email,
        password: data.password,
        options: {
          userAttributes: {
            email: data.email, // send only email to avoid InvalidParameterException
          },
        },
      });
      return { needsConfirmation: true };
    } catch (e: any) {
      console.error('registerAgency signUp error:', { name: e?.name, message: e?.message, cause: e });
      throw new Error(e?.message || 'Registration failed');
    }
  },

  // Register Shop
  async registerShop(data: {
    email: string;
    password: string;
    shopName: string;
    ownerName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    gst?: string;
    drugLicense: string;
    licenseValidity: string;
    drugLicenseUrl?: string;
    pharmacistCertificateUrl?: string;
    panCardUrl?: string;
  }) {
    try {
      await signUp({
        username: data.email,
        password: data.password,
        options: {
          userAttributes: {
            email: data.email, // send only email
          },
        },
      });
      return { needsConfirmation: true };
    } catch (e: any) {
      console.error('registerShop signUp error:', { name: e?.name, message: e?.message, cause: e });
      throw new Error(e?.message || 'Registration failed');
    }
  },

  async confirmSignUp(email: string, code: string) {
    try {
      await confirmSignUp({ username: email, confirmationCode: code });
      return true;
    } catch (error: any) {
      // If user is already confirmed, return true (handle gracefully)
      if (error.name === 'NotAuthorizedException' || 
          error.message?.includes('CONFIRMED') ||
          error.message?.includes('User cannot be confirmed')) {
        console.log('User already confirmed');
        return true;
      }
      
      // More user-friendly error messages
      if (error.name === 'CodeMismatchException') {
        throw new Error('Invalid verification code. Please check and try again.');
      }
      if (error.name === 'ExpiredCodeException') {
        throw new Error('Verification code has expired. Please request a new one.');
      }
      
      throw error;
    }
  },

  // Robust sign-in
  async signIn(email: string, password: string): Promise<{ success: boolean; userType?: 'agency' | 'shop' | 'superadmin' | null; user?: any; message?: string }> {
    try {
      // Reuse current session if same user
      try {
        const current = await getCurrentUser();
        if (current?.username === email) {
          const userType = await this.getUserType(email);
          return { success: true, userType, user: current };
        }
        // Different user -> sign out first
        await amplifySignOut();
      } catch {
        // no current user
      }

      const { isSignedIn } = await amplifySignIn({ username: email, password });
      if (!isSignedIn) return { success: false };

      const userType = await this.getUserType(email);
      return { success: true, userType, user: await getCurrentUser() };
    } catch (error: any) {
      // Graceful handling if already authenticated
      if (String(error?.name) === 'UserAlreadyAuthenticatedException') {
        const current = await getCurrentUser();
        const userType = await this.getUserType(current.username);
        return { success: true, userType, user: current };
      }
      throw new Error(error.message || 'Sign in failed');
    }
  },

  // Check verification status via API
  async checkVerificationStatus(type: 'agency' | 'shop', email: string): Promise<string | null> {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/status?type=${type}&email=${encodeURIComponent(email)}`);
      if (!response.ok) return null;
      const data = await response.json();
      return data.verificationStatus || null;
    } catch (error) {
      console.error('Error checking verification status:', error);
      // If API is not available, allow login (fallback behavior)
      return 'approved';
    }
  },

  async signOut() {
    await amplifySignOut();
  },

  // Role lookup via DynamoDB (AppSync) using Cognito auth
  async getUserType(email: string): Promise<'agency' | 'shop' | 'superadmin' | null> {
    try {
      console.log('Getting user type for:', email);

      // Normalize email for comparison
      const normalizedEmail = email.toLowerCase().trim();

      // TEMPORARY: Hardcoded superadmin check (remove after proper deployment)
      if (normalizedEmail === 'admin@pharmaconnect.com' || 
          normalizedEmail === 'admin@example.com' ||
          normalizedEmail === 'nihalsoni.cs23@rvce.edu.in') {
        console.log('Found hardcoded superadmin');
        return 'superadmin';
      }

      // Check superadmin first (from DynamoDB)
      // Commented out until schema is deployed
      /*
      try {
        const adminRes: any = await client.graphql({
          query: queries.listSuperAdmins,
          variables: { 
            filter: { 
              email: { eq: normalizedEmail } 
            } 
          },
          authMode: 'userPool',
        });
        
        if (adminRes?.data?.listSuperAdmins?.items?.length > 0) {
          console.log('Found superadmin profile');
          return 'superadmin';
        }
      } catch (adminError) {
        console.error('Error checking superadmin:', adminError);
      }
      */

      // Check shop
      try {
        const shopRes: any = await client.graphql({
          query: queries.listShops,
          variables: { 
            filter: { 
              email: { eq: normalizedEmail } 
            } 
          },
          authMode: 'userPool',
        });
        console.log('Shop check result:', shopRes?.data?.listShops?.items);

        if (shopRes?.data?.listShops?.items?.length > 0) {
          console.log('Found shop profile');
          return 'shop';
        }
      } catch (shopError) {
        console.error('Error checking shop:', shopError);
      }

      // Then check agency
      try {
        const agencyRes: any = await client.graphql({
          query: queries.listAgencies,
          variables: { 
            filter: { 
              email: { eq: normalizedEmail } 
            } 
          },
          authMode: 'userPool',
        });
        console.log('Agency check result:', agencyRes?.data?.listAgencies?.items);

        if (agencyRes?.data?.listAgencies?.items?.length > 0) {
          console.log('Found agency profile');
          return 'agency';
        }
      } catch (agencyError) {
        console.error('Error checking agency:', agencyError);
      }

      console.log('No profile found for email:', normalizedEmail);
      return null;
    } catch (e) {
      console.error('getUserType error:', e);
      return null;
    }
  },

  async getAgencyProfile(email: string) {
    const res: any = await client.graphql({
      query: queries.listAgencies,
      variables: { filter: { email: { eq: email } } },
      authMode: 'userPool',
    });
    return res?.data?.listAgencies?.items?.[0] ?? null;
  },

  async getShopProfile(email: string) {
    const res: any = await client.graphql({
      query: queries.listShops,
      variables: { filter: { email: { eq: email } } },
      authMode: 'userPool',
    });
    return res?.data?.listShops?.items?.[0] ?? null;
  },

  // Create Agency profile after verification
  async createAgencyProfile(data: {
    agencyName: string;
    ownerName: string;
    email: string;
    password?: string; // optional fallback
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    gst: string;
    drugLicense: string;
    licenseValidity: string;
    drugLicenseUrl?: string;
    pharmacistCertificateUrl?: string;
    panCardUrl?: string;
  }) {
    // ensure session (if page reload happened)
    let currentUser;
    try {
      currentUser = await getCurrentUser();
      console.log('Current user authenticated:', currentUser?.username);
    } catch (e) {
      console.log('No current user, attempting sign in...');
      if (data.password) {
        await amplifySignIn({ username: data.email, password: data.password });
        currentUser = await getCurrentUser();
        console.log('Signed in successfully:', currentUser?.username);
      }
    }

    // Validate required fields before GraphQL call
    if (!data.agencyName || !data.ownerName || !data.email || !data.phone || !data.address || !data.city || !data.state || !data.pincode || !data.gst || !data.drugLicense) {
      throw new Error('Please fill all required fields before submitting.');
    }
    if (!data.licenseValidity) {
      throw new Error('License validity date is required.');
    }

    // Normalize phone to E.164
    const rawDigits = (data.phone || '').replace(/\D/g, '');
    let phoneE164 = data.phone.startsWith('+') ? data.phone : `+91${rawDigits}`;
    if (!/^\+[1-9]\d{6,14}$/.test(phoneE164)) {
      throw new Error('Phone number must be valid international format (e.g., +919876543210).');
    }

    // Normalize license validity to AWSDate (YYYY-MM-DD)
    const lv = (data.licenseValidity || '').trim();
    const licenseValidity = /^\d{4}-\d{2}-\d{2}$/.test(lv) ? lv : new Date(lv).toISOString().split('T')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(licenseValidity)) {
      throw new Error('License validity must be a valid date (YYYY-MM-DD).');
    }

    // Use custom mutation that only includes fields in the deployed schema
    const CREATE_AGENCY_SIMPLE = /* GraphQL */ `
      mutation CreateAgency($input: CreateAgencyInput!) {
        createAgency(input: $input) {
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
        }
      }
    `;

    // Only include fields that exist in the deployed schema
    const input = {
      agencyName: data.agencyName,
      ownerName: data.ownerName,
      email: data.email,
      phone: phoneE164,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      gst: data.gst,
      drugLicense: data.drugLicense,
      licenseValidity,
      userType: 'agency',
    };

    console.log('Creating agency with input:', JSON.stringify(input, null, 2));

    try {
      const result: any = await client.graphql({
        query: CREATE_AGENCY_SIMPLE,
        variables: { input },
        authMode: 'userPool',
      });

      const createdAgency = result?.data?.createAgency;
      console.log('✅ Agency created successfully:', createdAgency);

      // Now update the agency with document URLs via our API
      if (createdAgency && (data.drugLicenseUrl || data.pharmacistCertificateUrl || data.panCardUrl)) {
        try {
          const updateResponse = await fetch(`${API_BASE_URL}/api/verification/update-docs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'agency',
              id: createdAgency.id,
              drugLicenseUrl: data.drugLicenseUrl || '',
              pharmacistCertificateUrl: data.pharmacistCertificateUrl || '',
              panCardUrl: data.panCardUrl || '',
              setVerificationStatus: true  // Set status to 'pending' for new registrations
            })
          });
          
          if (updateResponse.ok) {
            console.log('📄 Document URLs saved to DynamoDB');
          } else {
            console.log('⚠️ Could not save document URLs via API, storing locally');
            // Fallback to localStorage
            const docData = {
              agencyId: createdAgency.id,
              drugLicenseUrl: data.drugLicenseUrl || '',
              pharmacistCertificateUrl: data.pharmacistCertificateUrl || '',
              panCardUrl: data.panCardUrl || '',
              verificationStatus: 'pending',
            };
            const existingDocs = JSON.parse(localStorage.getItem('pendingAgencyDocs') || '[]');
            existingDocs.push(docData);
            localStorage.setItem('pendingAgencyDocs', JSON.stringify(existingDocs));
          }
        } catch (apiError) {
          console.log('⚠️ API not available, storing document URLs locally');
          const docData = {
            agencyId: createdAgency.id,
            drugLicenseUrl: data.drugLicenseUrl || '',
            pharmacistCertificateUrl: data.pharmacistCertificateUrl || '',
            panCardUrl: data.panCardUrl || '',
            verificationStatus: 'pending',
          };
          const existingDocs = JSON.parse(localStorage.getItem('pendingAgencyDocs') || '[]');
          existingDocs.push(docData);
          localStorage.setItem('pendingAgencyDocs', JSON.stringify(existingDocs));
        }
      }

      return createdAgency;
    } catch (error: any) {
      console.error('❌ DETAILED ERROR creating agency profile:');
      console.error('Full error:', JSON.stringify(error, null, 2));
      console.error('Error.errors:', error.errors);
      
      if (error.errors && Array.isArray(error.errors)) {
        error.errors.forEach((e: any, idx: number) => {
          console.error(`GraphQL Error ${idx + 1}:`, {
            message: e.message,
            errorType: e.errorType,
            errorInfo: e.errorInfo,
            path: e.path,
            locations: e.locations,
            data: e.data
          });
        });
      }

      // Extract the actual error message
      let errorMessage = 'Profile creation failed';
      if (Array.isArray(error.errors) && error.errors.length > 0) {
        errorMessage = error.errors[0].message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  },

  // Create Shop profile after verification
  async createShopProfile(data: {
    shopName: string;
    ownerName: string;
    email: string;
    password?: string; // optional fallback
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    gst?: string;
    drugLicense: string;
    licenseValidity: string;
    drugLicenseUrl?: string;
    pharmacistCertificateUrl?: string;
    panCardUrl?: string;
  }) {
    // ensure session (if page reload happened)
    let currentUser;
    try {
      currentUser = await getCurrentUser();
      console.log('Current user authenticated:', currentUser?.username);
    } catch (e) {
      console.log('No current user, attempting sign in...');
      if (data.password) {
        await amplifySignIn({ username: data.email, password: data.password });
        currentUser = await getCurrentUser();
        console.log('Signed in successfully:', currentUser?.username);
      }
    }

    // Validate required fields before GraphQL call
    if (!data.shopName || !data.ownerName || !data.email || !data.phone || !data.address || !data.city || !data.state || !data.pincode || !data.drugLicense) {
      throw new Error('Please fill all required fields before submitting.');
    }
    if (!data.licenseValidity) {
      throw new Error('License validity date is required.');
    }

    // Normalize phone to E.164
    const rawDigits = (data.phone || '').replace(/\D/g, '');
    let phoneE164 = data.phone.startsWith('+') ? data.phone : `+91${rawDigits}`;
    if (!/^\+[1-9]\d{6,14}$/.test(phoneE164)) {
      throw new Error('Phone number must be valid international format (e.g., +919876543210).');
    }

    // Normalize license validity to AWSDate (YYYY-MM-DD)
    const lv = (data.licenseValidity || '').trim();
    const licenseValidity = /^\d{4}-\d{2}-\d{2}$/.test(lv) ? lv : new Date(lv).toISOString().split('T')[0];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(licenseValidity)) {
      throw new Error('License validity must be a valid date (YYYY-MM-DD).');
    }

    // Use custom mutation that only includes fields in the deployed schema
    const CREATE_SHOP_SIMPLE = /* GraphQL */ `
      mutation CreateShop($input: CreateShopInput!) {
        createShop(input: $input) {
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
        }
      }
    `;

    // Only include fields that exist in the deployed schema
    const input = {
      shopName: data.shopName,
      ownerName: data.ownerName,
      email: data.email,
      phone: phoneE164,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      gst: data.gst || '',
      drugLicense: data.drugLicense,
      licenseValidity,
      userType: 'shop',
    };

    console.log('Creating shop with input:', JSON.stringify(input, null, 2));

    try {
      const result: any = await client.graphql({
        query: CREATE_SHOP_SIMPLE,
        variables: { input },
        authMode: 'userPool',
      });

      const createdShop = result?.data?.createShop;
      console.log('✅ Shop created successfully:', createdShop);

      // Now update the shop with document URLs via our API
      if (createdShop && (data.drugLicenseUrl || data.pharmacistCertificateUrl || data.panCardUrl)) {
        try {
          const updateResponse = await fetch(`${API_BASE_URL}/api/verification/update-docs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              type: 'shop',
              id: createdShop.id,
              drugLicenseUrl: data.drugLicenseUrl || '',
              pharmacistCertificateUrl: data.pharmacistCertificateUrl || '',
              panCardUrl: data.panCardUrl || '',
              setVerificationStatus: true  // Set status to 'pending' for new registrations
            })
          });
          
          if (updateResponse.ok) {
            console.log('📄 Document URLs saved to DynamoDB');
          } else {
            console.log('⚠️ Could not save document URLs via API, storing locally');
            // Fallback to localStorage
            const docData = {
              shopId: createdShop.id,
              drugLicenseUrl: data.drugLicenseUrl || '',
              pharmacistCertificateUrl: data.pharmacistCertificateUrl || '',
              panCardUrl: data.panCardUrl || '',
              verificationStatus: 'pending',
            };
            const existingDocs = JSON.parse(localStorage.getItem('pendingShopDocs') || '[]');
            existingDocs.push(docData);
            localStorage.setItem('pendingShopDocs', JSON.stringify(existingDocs));
          }
        } catch (apiError) {
          console.log('⚠️ API not available, storing document URLs locally');
          const docData = {
            shopId: createdShop.id,
            drugLicenseUrl: data.drugLicenseUrl || '',
            pharmacistCertificateUrl: data.pharmacistCertificateUrl || '',
            panCardUrl: data.panCardUrl || '',
            verificationStatus: 'pending',
          };
          const existingDocs = JSON.parse(localStorage.getItem('pendingShopDocs') || '[]');
          existingDocs.push(docData);
          localStorage.setItem('pendingShopDocs', JSON.stringify(existingDocs));
        }
      }

      return createdShop;
    } catch (error: any) {
      console.error('❌ DETAILED ERROR creating shop profile:');
      console.error('Full error:', JSON.stringify(error, null, 2));
      console.error('Error.errors:', error.errors);
      
      if (error.errors && Array.isArray(error.errors)) {
        error.errors.forEach((e: any, idx: number) => {
          console.error(`GraphQL Error ${idx + 1}:`, {
            message: e.message,
            errorType: e.errorType,
            errorInfo: e.errorInfo,
            path: e.path,
            locations: e.locations,
            data: e.data
          });
        });
      }

      // Extract the actual error message
      let errorMessage = 'Profile creation failed';
      if (Array.isArray(error.errors) && error.errors.length > 0) {
        errorMessage = error.errors[0].message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      throw new Error(errorMessage);
    }
  },
};

// Optional: Medicine APIs (authMode enforced)
interface CreateMedicineInput {
  medicineName: string;
  brandName: string;
  packSize: string;
  description?: string;
  imageUrl?: string;
  mrp: number;
  sellingPrice: number;
  quantity: number;
  moq: number;
  expiryDate: string;
  variants?: {
    packSize: string;
    mrp: number;
    sellingPrice: number;
  }[];
  agencyId: string;
}

// This interface defines the shape of data coming from our forms
interface MedicineFormInput {
  medicineName: string;
  brandName: string;
  packSize: string;
  description?: string;
  imageUrl?: string;
  mrp: number;
  sellingPrice: number;
  quantity: number;
  moq: number;
  expiryDate: string;
  variants?: {
    packSize: string;
    mrp: number;
    sellingPrice: number;
  }[];
  agencyId: string;
}

export const medicineService = {
  async createMedicine(data: MedicineFormInput) {
    try {
      // The input type is now APICreateMedicineInput from the generated API file
      const input: APICreateMedicineInput = {
        ...data,
        // Variants are passed directly as they now match the schema
        variants: data.variants || [], 
      };

      const result: any = await client.graphql({
        query: mutations.createMedicine,
        variables: { input },
        authMode: 'userPool'
      });
      return result.data.createMedicine;
    } catch (error: any) {
      console.error('Error creating medicine:', error);
      throw error;
    }
  },

  async updateMedicine(id: string, data: Partial<MedicineFormInput>) {
    try {
      const input: UpdateMedicineInput = {
        id,
        ...data,
      };

      const result = await client.graphql({
        query: mutations.updateMedicine,
        variables: { input },
        authMode: 'userPool'
      });

      return result.data.updateMedicine;
    } catch (error: any) {
      console.error('Error updating medicine:', error);
      throw new Error(error.message || 'Failed to update medicine');
    }
  },

  // Update medicine stock - uses apiKey to bypass owner restrictions
  async updateMedicineStock(id: string, quantity: number) {
    try {
      const input: UpdateMedicineInput = {
        id,
        quantity,
      };

      const result = await client.graphql({
        query: mutations.updateMedicine,
        variables: { input },
        authMode: 'apiKey'
      });

      return result.data.updateMedicine;
    } catch (error: any) {
      console.error('Error updating medicine stock:', error);
      throw new Error(error.message || 'Failed to update medicine stock');
    }
  },

  async deleteMedicine(id: string) {
    try {
      const medicine = await this.getMedicineById(id);
      if (!medicine) {
        console.warn("Medicine not found for deletion, skipping S3 cleanup.");
      }

      if (medicine?.imageUrl) {
        try {
          // imageUrl holds the key like "medicines/uuid-name.jpg"
          await remove({ key: medicine.imageUrl, options: { accessLevel: 'guest' } });
          console.log('Image deleted successfully from S3.');
        } catch (imageError) {
          console.error('S3 delete failed (continuing DB delete):', imageError);
        }
      }

      const result = await client.graphql({
        query: mutations.deleteMedicine,
        variables: { input: { id } },
        authMode: 'userPool'
      });

      return result.data.deleteMedicine;
    } catch (error: any) {
      console.error('Error deleting medicine record:', error);
      throw new Error(error.message || 'Failed to delete medicine');
    }
  },

  async getMedicinesByAgency(agencyId: string) {
    try {
      const result: any = await client.graphql({
        query: MEDICINES_BY_AGENCY,
        variables: { 
          agencyId,
          sortDirection: 'DESC' as any
        },
        authMode: 'userPool'
      });

      return result.data.medicinesByAgencyIdAndCreatedAt.items;
    } catch (error: any) {
      console.error('Error fetching medicines:', error);
      throw new Error(error.message || 'Failed to fetch medicines');
    }
  },

  async getAllMedicines() {
    const all: any[] = [];
    let nextToken: string | null = null;
    try {
      do {
        const res: any = await client.graphql({
          query: LIST_MEDICINES_FULL,
          variables: { limit: 200, nextToken },
          authMode: 'userPool',
        });
        const page = res?.data?.listMedicines;
        all.push(...(page?.items ?? []));
        nextToken = page?.nextToken ?? null;
      } while (nextToken);
      return all;
    } catch (e: any) {
      console.error('getAllMedicines error:', e);
      throw new Error(e.message || 'Failed to load medicines');
    }
  },

  async getAllAgencies() {
    const all: any[] = [];
    let nextToken: string | null = null;
    try {
      do {
        const res: any = await client.graphql({
          query: LIST_AGENCIES_LITE,
          variables: { limit: 200, nextToken },
          authMode: 'userPool',
        });
        const page = res?.data?.listAgencies;
        all.push(...(page?.items ?? []));
        nextToken = page?.nextToken ?? null;
      } while (nextToken);
      return all;
    } catch (e: any) {
      console.error('getAllAgencies error:', e);
      throw new Error(e.message || 'Failed to load agencies');
    }
  },

  async getMedicineById(id: string) {
    try {
      const result: any = await client.graphql({
        query: GET_MEDICINE,
        variables: { id },
        authMode: 'userPool',
      });
      return result.data.getMedicine;
    } catch (error: any) {
      console.error('Error fetching medicine:', error);
      throw new Error(error.message || 'Failed to fetch medicine');
    }
  },

  // ...existing code...
};

// Admin Service (uses API_BASE_URL defined at top of file)

export const adminService = {
  // Get all shops with full data including verification fields
  async getAllShops() {
    try {
      // Try to get from our verification API first (has all fields)
      const response = await fetch(`${API_BASE_URL}/api/verification/shops`);
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched shops from verification API:', data.length);
        return data;
      }
    } catch (e) {
      console.log('Verification API not available, falling back to GraphQL');
    }
    
    // Fallback to GraphQL
    const all: any[] = [];
    let nextToken: string | null = null;
    try {
      do {
        const res: any = await client.graphql({
          query: LIST_SHOPS_ADMIN,
          variables: { limit: 200, nextToken },
          authMode: 'userPool',
        });
        const page = res?.data?.listShops;
        all.push(...(page?.items ?? []));
        nextToken = page?.nextToken ?? null;
      } while (nextToken);
      return all;
    } catch (e: any) {
      console.error('getAllShops error:', e);
      throw new Error(e.message || 'Failed to load shops');
    }
  },

  // Get all agencies with full data including verification fields
  async getAllAgenciesAdmin() {
    try {
      // Try to get from our verification API first (has all fields)
      const response = await fetch(`${API_BASE_URL}/api/verification/agencies`);
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched agencies from verification API:', data.length);
        return data;
      }
    } catch (e) {
      console.log('Verification API not available, falling back to GraphQL');
    }
    
    // Fallback to GraphQL
    return medicineService.getAllAgencies();
  },

  async updateAgency(id: string, data: any) {
    try {
      const input = {
        id,
        ...data,
      };

      const result: any = await client.graphql({
        query: mutations.updateAgency,
        variables: { input },
        authMode: 'userPool',
      });

      return result.data.updateAgency;
    } catch (error: any) {
      console.error('Error updating agency:', error);
      throw new Error(error.message || 'Failed to update agency');
    }
  },

  async updateShop(id: string, data: any) {
    try {
      const input = {
        id,
        ...data,
      };

      const result: any = await client.graphql({
        query: mutations.updateShop,
        variables: { input },
        authMode: 'userPool',
      });

      return result.data.updateShop;
    } catch (error: any) {
      console.error('Error updating shop:', error);
      throw new Error(error.message || 'Failed to update shop');
    }
  },

  async deleteAgency(id: string) {
    try {
      console.log('Deleting agency with ID:', id);
      console.log('API URL:', `${API_BASE_URL}/api/verification/delete-agency`);
      
      const response = await fetch(`${API_BASE_URL}/api/verification/delete-agency`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ id })
      });
      
      console.log('Delete agency response status:', response.status);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete agency');
      }
      
      const result = await response.json();
      console.log('Delete agency result:', result);
      return result;
    } catch (error: any) {
      console.error('Error deleting agency:', error);
      console.error('Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      throw new Error(error.message || 'Failed to delete agency');
    }
  },

  async deleteShop(id: string) {
    try {
      console.log('Deleting shop with ID:', id);
      console.log('API URL:', `${API_BASE_URL}/api/verification/delete-shop`);
      
      const response = await fetch(`${API_BASE_URL}/api/verification/delete-shop`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ id })
      });
      
      console.log('Delete shop response status:', response.status);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete shop');
      }
      
      const result = await response.json();
      console.log('Delete shop result:', result);
      return result;
    } catch (error: any) {
      console.error('Error deleting shop:', error);
      console.error('Error details:', {
        message: error.message,
        name: error.name,
        stack: error.stack
      });
      throw new Error(error.message || 'Failed to delete shop');
    }
  },

  async verifyAgency(id: string, adminEmail: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'agency', id, adminEmail })
      });
      
      if (!response.ok) throw new Error('Failed to approve agency');
      return await response.json();
    } catch (error: any) {
      console.error('Error verifying agency:', error);
      throw new Error(error.message || 'Failed to verify agency');
    }
  },

  async verifyShop(id: string, adminEmail: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'shop', id, adminEmail })
      });
      
      if (!response.ok) throw new Error('Failed to approve shop');
      return await response.json();
    } catch (error: any) {
      console.error('Error verifying shop:', error);
      throw new Error(error.message || 'Failed to verify shop');
    }
  },

  async rejectAgency(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'agency', id })
      });
      
      if (!response.ok) throw new Error('Failed to reject agency');
      return await response.json();
    } catch (error: any) {
      console.error('Error rejecting agency:', error);
      throw new Error(error.message || 'Failed to reject agency');
    }
  },

  async rejectShop(id: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'shop', id })
      });
      
      if (!response.ok) throw new Error('Failed to reject shop');
      return await response.json();
    } catch (error: any) {
      console.error('Error rejecting shop:', error);
      throw new Error(error.message || 'Failed to reject shop');
    }
  },

  // Get verification status for a specific user
  async getVerificationStatus(type: 'agency' | 'shop', email: string) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/status?type=${type}&email=${encodeURIComponent(email)}`);
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('Error getting verification status:', error);
      return null;
    }
  },

  // Update document URLs
  async updateDocumentUrls(type: 'agency' | 'shop', id: string, docs: { drugLicenseUrl?: string; pharmacistCertificateUrl?: string; panCardUrl?: string }) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/verification/update-docs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, id, ...docs })
      });
      
      if (!response.ok) throw new Error('Failed to update documents');
      return await response.json();
    } catch (error: any) {
      console.error('Error updating documents:', error);
      throw new Error(error.message || 'Failed to update documents');
    }
  },
};