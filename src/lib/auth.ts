import jwt from 'jsonwebtoken';
import { cookies, headers } from 'next/headers';

const JWT_SECRET = process.env.JWT_SECRET || 'anvika_bakers_lucknow_secret_key_2026';

export interface AdminPayload {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface CustomerPayload {
  id: string;
  email: string;
  fullName: string;
  phone: string;
}

export function signAdminToken(payload: AdminPayload): string {
  return jwt.sign({ ...payload, type: 'ADMIN' }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyAdminToken(token: string): AdminPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AdminPayload & { type?: string };
    if (decoded.type && decoded.type !== 'ADMIN') return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminPayload | null> {
  const cookieStore = cookies();
  const cookieToken = cookieStore.get('anvika_admin_token')?.value;
  if (cookieToken) {
    const verified = verifyAdminToken(cookieToken);
    if (verified) return verified;
  }

  const headerStore = headers();
  const authHeader = headerStore.get('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const verified = verifyAdminToken(authHeader.substring(7));
    if (verified) return verified;
  }

  return null;
}

export function signCustomerToken(payload: CustomerPayload): string {
  return jwt.sign({ ...payload, type: 'CUSTOMER' }, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyCustomerToken(token: string): CustomerPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as CustomerPayload & { type?: string };
    if (decoded.type !== 'CUSTOMER') return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<CustomerPayload | null> {
  const cookieStore = cookies();
  const cookieToken = cookieStore.get('anvika_customer_token')?.value;
  if (cookieToken) {
    const verified = verifyCustomerToken(cookieToken);
    if (verified) return verified;
  }

  const headerStore = headers();
  const authHeader = headerStore.get('x-customer-token');
  if (authHeader) {
    const verified = verifyCustomerToken(authHeader);
    if (verified) return verified;
  }

  return null;
}
