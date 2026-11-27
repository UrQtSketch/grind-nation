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
      serviceType = "popularity",
      serviceTitle = "BGMI Popularity Delivery",
      serviceDetails,
      deliveryContact,
      uid = "N/A",
      ign = "N/A",
      popAmount,
      ratePerK,
      totalPrice: rawTotalPrice,
      upiRef,
      paymentScreenshot,
    } = body;

    // Identify customer if logged in, or support smooth guest ordering
    const customer = await getCurrentCustomer();
    const userId = customer ? customer.id : `GUEST-${Date.now().toString().slice(-6)}`;
    const customerEmail = customer
      ? customer.email
      : (deliveryContact && deliveryContact.includes("@") ? deliveryContact.trim().toLowerCase() : undefined);
    const customerName = customer
      ? (customer.name || customer.email.split("@")[0])
      : (ign && ign !== "N/A" ? ign : "Guest Customer");

    // Check if orders are currently open
    const stockConfig = await getStockConfig();
    if (!stockConfig.isOrdersOpen) {
      return NextResponse.json(
        { error: "Orders are currently paused by admin. Please check back shortly." },
        { status: 403 }
      );
    }

    let calculatedTotal = 0;
    let parsedPop = popAmount ? parseFloat(popAmount) : undefined;
    let parsedRate = ratePerK ? parseFloat(ratePerK) : undefined;

    if (serviceType === "popularity") {
      if (!uid || uid === "N/A" || !ign || ign === "N/A" || !popAmount || !ratePerK) {
        return NextResponse.json(
          { error: "Please enter Character UID, In-Game Name, and Pop amount." },
          { status: 400 }
        );
      }
      if (isNaN(parsedPop!) || parsedPop! <= 0 || isNaN(parsedRate!) || parsedRate! <= 0) {
        return NextResponse.json({ error: "Invalid pop amount or rate." }, { status: 400 });
      }
      calculatedTotal = Math.round(parsedPop! * parsedRate! * 100) / 100;
    } else {
      // For BGMI Level 1 IDs, Twitter IDs, Gold ID, or UC
      if (!rawTotalPrice || isNaN(parseFloat(rawTotalPrice)) || parseFloat(rawTotalPrice) <= 0) {
        return NextResponse.json({ error: "Invalid order price." }, { status: 400 });
      }
      calculatedTotal = Math.round(parseFloat(rawTotalPrice) * 100) / 100;
    }

    const newOrder = await createOrder({
      userId,
      customerEmail,
      customerName,
      serviceType,
      serviceTitle,
      serviceDetails: serviceDetails || undefined,
      deliveryContact: deliveryContact ? String(deliveryContact).trim() : undefined,
      uid: String(uid).trim(),
      ign: String(ign).trim(),
      popAmount: parsedPop,
      ratePerK: parsedRate,
      totalPrice: calculatedTotal,
      upiRef: upiRef ? String(upiRef).trim() : undefined,
      paymentScreenshot: paymentScreenshot || undefined,
    });

    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
