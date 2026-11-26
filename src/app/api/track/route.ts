import { NextResponse } from "next/server";
import { getOrderById, getOrdersByUid } from "@/lib/db";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orderId = searchParams.get("orderId");
    const uid = searchParams.get("uid");

    if (!orderId && !uid) {
      return NextResponse.json(
        { error: "Please provide either an Order ID or Player UID." },
        { status: 400 }
      );
    }

    if (orderId) {
      const order = await getOrderById(orderId.trim());
      if (!order) {
        return NextResponse.json({ orders: [] });
      }
      // Sanitize payment details for customer public tracking view
      return NextResponse.json({
        orders: [
          {
            id: order.id,
            serviceType: order.serviceType || "popularity",
            serviceTitle: order.serviceTitle || "BGMI Popularity Delivery",
            serviceDetails: order.serviceDetails,
            uid: order.uid,
            ign: order.ign,
            popAmount: order.popAmount,
            totalPrice: order.totalPrice,
            deliveryContact: order.deliveryContact,
            status: order.status,
            adminNote: order.adminNote,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt,
          },
        ],
      });
    }

    if (uid) {
      const list = await getOrdersByUid(uid.trim());
      const sanitized = list.map((order) => ({
        id: order.id,
        serviceType: order.serviceType || "popularity",
        serviceTitle: order.serviceTitle || "BGMI Popularity Delivery",
        serviceDetails: order.serviceDetails,
        uid: order.uid,
        ign: order.ign,
        popAmount: order.popAmount,
        totalPrice: order.totalPrice,
        deliveryContact: order.deliveryContact,
        status: order.status,
        adminNote: order.adminNote,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      }));
      return NextResponse.json({ orders: sanitized });
    }

    return NextResponse.json({ orders: [] });
  } catch (error) {
    console.error("Error tracking order:", error);
    return NextResponse.json({ error: "Failed to track order" }, { status: 500 });
  }
}
