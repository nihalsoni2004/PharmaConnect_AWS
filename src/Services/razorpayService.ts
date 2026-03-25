const API_BASE_URL = import.meta.env.VITE_RDS_API_URL || 'http://localhost:3001/api';

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt?: string;
}

export interface RazorpayVerifyPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function createRazorpayOrder(shopId: string): Promise<RazorpayOrder> {
  return apiCall<RazorpayOrder>('/payments/razorpay/order', {
    method: 'POST',
    body: JSON.stringify({ shop_id: shopId }),
  });
}

export async function verifyRazorpayPayment(payload: RazorpayVerifyPayload): Promise<{ success: boolean }> {
  return apiCall<{ success: boolean }>('/payments/razorpay/verify', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
