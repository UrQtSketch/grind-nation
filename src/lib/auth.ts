import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "grindnation_super_secret_jwt_key_2025";
const COOKIE_NAME = "gn_admin_session";

export interface SessionPayload {
  email: string;
  role: "admin";
}

export function signAdminToken(email: string): string {
  return jwt.sign({ email, role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyAdminToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

export async function isAuthenticatedAdmin(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  return verifyAdminToken(token) !== null;
}

const CUSTOMER_COOKIE_NAME = "gn_customer_session";

export interface CustomerPayload {
  id: string;
  email: string;
  name?: string;
  role: "customer";
}

export function signCustomerToken(id: string, email: string, name?: string): string {
  return jwt.sign({ id, email, name, role: "customer" }, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyCustomerToken(token: string): CustomerPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as any;
    if (payload.role === "customer") return payload;
    return null;
  } catch {
    return null;
  }
}

export async function getCurrentCustomer(): Promise<CustomerPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyCustomerToken(token);
}
