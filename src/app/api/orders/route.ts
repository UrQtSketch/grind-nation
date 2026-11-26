import { NextResponse } from "next/server";
import { getAllOrders, createOrder, getStockConfig } from "@/lib/db";
import { isAuthenticatedAdmin, getCurrentCustomer } from "@/lib/auth";

export async function GET() {
  try {
    const isAuth = await isAuthenticatedAdmin();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      uid,
      ign,
      popAmount,
      ratePerK,
      contactMethod,
      contactValue,
      startTime,
      upiRef,
      paymentScreenshot,
    } = body;

    // Basic validation
    if (!uid || !ign || !popAmount || !ratePerK) {
      return NextResponse.json(
        { error: "Please enter Character UID, In-Game Name, Pop amount, and rate." },
        { status: 400 }
      );
    }

    const parsedPop = parseFloat(popAmount);
    const parsedRate = parseFloat(ratePerK);

    if (isNaN(parsedPop) || parsedPop <= 0 || isNaN(parsedRate) || parsedRate <= 0) {
      return NextResponse.json(
        { error: "Invalid pop amount or rate." },
        { status: 400 }
      );
    }

    // Require customer to have an account and be logged in
    const customer = await getCurrentCustomer();
    if (!customer) {
      return NextResponse.json(
        { error: "Account required. Please sign in or create an account to place an order." },
        { status: 401 }
      );
    }

    // Check if orders are currently open
    const stockConfig = await getStockConfig();
    if (!stockConfig.isOrdersOpen) {
      return NextResponse.json(
        { error: "Orders are currently paused by admin. Please check back shortly." },
        { status: 403 }
      );
    }

    const totalPrice = Math.round(parsedPop * parsedRate * 100) / 100;

    const newOrder = await createOrder({
      uid: String(uid).trim(),
      ign: String(ign).trim(),
      popAmount: parsedPop,
      ratePerK: parsedRate,
      totalPrice,
      customerEmail: customer.email,
      contactMethod: contactMethod || undefined,
      contactValue: contactValue ? String(contactValue).trim() : undefined,
      startTime: startTime ? String(startTime).trim() : undefined,
      upiRef: upiRef ? String(upiRef).trim() : undefined,
      paymentScreenshot: paymentScreenshot || undefined,
    });

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
