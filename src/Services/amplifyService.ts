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
    await confirmSignUp({ username: email, confirmationCode: code });
    return true;
  },

  // Robust sign-in
  async signIn(email: string, password: string): Promise<{ success: boolean; userType?: 'agency' | 'shop' | null; user?: any }> {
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

  async signOut() {
    await amplifySignOut();
  },

  // Role lookup via DynamoDB (AppSync) using Cognito auth
  async getUserType(email: string): Promise<'agency' | 'shop' | null> {
    try {
      console.log('Getting user type for:', email);

      // Normalize email for comparison
      const normalizedEmail = email.toLowerCase().trim();

      // Check shop first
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
  }) {
    // ensure session (if page reload happened)
    try {
      await getCurrentUser();
    } catch {
      if (data.password) {
        await amplifySignIn({ username: data.email, password: data.password });
      }
    }

    const input: CreateAgencyInput = {
      agencyName: data.agencyName,
      ownerName: data.ownerName,
      email: data.email,
      phone: data.phone.startsWith('+') ? data.phone : `+91${data.phone}`,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      gst: data.gst,
      drugLicense: data.drugLicense,
      licenseValidity: new Date(data.licenseValidity).toISOString().split('T')[0],
      userType: 'agency',
    };

    const result: any = await client.graphql({
      query: mutations.createAgency,
      variables: { input },
      authMode: 'userPool',
    });

    return result?.data?.createAgency;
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
  }) {
    // ensure session (if page reload happened)
    try {
      await getCurrentUser();
    } catch {
      if (data.password) {
        await amplifySignIn({ username: data.email, password: data.password });
      }
    }

    const input: CreateShopInput = {
      shopName: data.shopName,
      ownerName: data.ownerName,
      email: data.email,
      phone: data.phone.startsWith('+') ? data.phone : `+91${data.phone}`,
      address: data.address,
      city: data.city,
      state: data.state,
      pincode: data.pincode,
      gst: data.gst,
      drugLicense: data.drugLicense,
      licenseValidity: new Date(data.licenseValidity).toISOString().split('T')[0],
      userType: 'shop',
    };

    try {
      const result: any = await client.graphql({
        query: mutations.createShop,
        variables: { input },
        authMode: 'userPool',
      });

      return result?.data?.createShop;
    } catch (error: any) {
      console.error('Detailed error creating shop profile:', {
        originalError: error,
        message: error.message || error.originalError?.message,
        errors: error.errors?.map((e: any) => ({
          message: e.message,
          path: e.path,
          locations: e.locations,
          errorType: e.errorType,
        })),
        stack: error.stack || error.originalError?.stack,
      });

      if (Array.isArray(error.errors) && error.errors.length) {
        const msg = error.errors.map((e: any) => e.message).filter(Boolean).join(', ');
        throw new Error(`Profile creation failed: ${msg || 'Unknown error'}`);
      }
      throw new Error(error.message || 'Profile creation failed');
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