import { NextResponse } from "next/server";
import { getOrderById, updateOrder, updateOrderStatus, deleteOrder } from "@/lib/db";
import { isAuthenticatedAdmin, getCurrentCustomer } from "@/lib/auth";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const order = await getOrderById(id);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isAdmin = await isAuthenticatedAdmin();
    const customer = await getCurrentCustomer();

    // Enforce authorization: only admin or the order owner can view full order details
    const isOwner =
      customer &&
      ((order.userId && order.userId === customer.id) ||
        (order.customerEmail && order.customerEmail.toLowerCase() === customer.email.toLowerCase()));

    if (!isAdmin && !isOwner) {
      return NextResponse.json(
        { error: "Unauthorized. You cannot view another customer's order." },
        { status: 403 }
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Error fetching order:", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, adminNote, upiRef, paymentScreenshot, resendEmail } = body;

    const existingOrder = await getOrderById(id);
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const isAdmin = await isAuthenticatedAdmin();
    const customer = await getCurrentCustomer();

    // Case 1: Status update, admin note, or email resend (strictly admin only)
    if (status !== undefined || adminNote !== undefined || resendEmail) {
      if (!isAdmin) {
        return NextResponse.json({ error: "Unauthorized. Admin access required." }, { status: 401 });
      }

      const updated = await updateOrderStatus(
        id,
        status || existingOrder.status,
        adminNote,
        Boolean(resendEmail)
      );
      return NextResponse.json({ success: true, order: updated });
    }

    // Case 2: Customer submitting payment proof (UTR or Screenshot)
    if (upiRef !== undefined || paymentScreenshot !== undefined) {
      const isOwner =
        customer &&
        ((existingOrder.userId && existingOrder.userId === customer.id) ||
          (existingOrder.customerEmail &&
            existingOrder.customerEmail.toLowerCase() === customer.email.toLowerCase()));

      if (!isAdmin && !isOwner) {
        return NextResponse.json(
          { error: "Unauthorized. You can only update payment proof for your own orders." },
          { status: 403 }
        );
      }

      const patch: any = {};
      if (upiRef !== undefined) patch.upiRef = String(upiRef).trim();
      if (paymentScreenshot !== undefined) patch.paymentScreenshot = paymentScreenshot;

      const updated = await updateOrder(id, patch);
      return NextResponse.json({ success: true, order: updated });
    }

    return NextResponse.json({ error: "No valid update fields provided." }, { status: 400 });
  } catch (error) {
    console.error("Error updating order:", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuth = await isAuthenticatedAdmin();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const deleted = await deleteOrder(id);
    if (!deleted) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting order:", error);
    return NextResponse.json({ error: "Failed to delete order" }, { status: 500 });
  }
}
