import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth";
import { getCustomerOrders } from "@/lib/db";

export async function GET() {
  try {
    const customer = await getCurrentCustomer();
    if (!customer) {
      return NextResponse.json(
        { error: "Authentication required to view your orders." },
        { status: 401 }
      );
    }

    const orders = await getCustomerOrders(customer.email);
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching customer orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
