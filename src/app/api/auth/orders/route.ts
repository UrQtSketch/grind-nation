import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth";
import { getCustomerOrders, getCustomerMetrics } from "@/lib/db";

export async function GET() {
  try {
    const customer = await getCurrentCustomer();
    if (!customer) {
      return NextResponse.json(
        { error: "Authentication required to view your orders." },
        { status: 401 }
      );
    }

    const [orders, metrics] = await Promise.all([
      getCustomerOrders(customer.id, customer.email),
      getCustomerMetrics(customer.id, customer.email),
    ]);

    return NextResponse.json({
      orders,
      metrics,
      user: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
      },
    });
  } catch (error) {
    console.error("Error fetching customer orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
