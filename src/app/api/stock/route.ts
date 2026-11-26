import { NextResponse } from "next/server";
import { getStockConfig, updateStockConfig } from "@/lib/db";
import { isAuthenticatedAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const config = await getStockConfig();
    return NextResponse.json({
      stock: config.availableStockK,
      availableStockK: config.availableStockK,
      defaultRatePerK: config.defaultRatePerK,
      isOrdersOpen: config.isOrdersOpen,
      bgmiLevel1Stock: config.bgmiLevel1Stock ?? 48,
      twitterFreshStock: config.twitterFreshStock ?? 120,
      upiId: config.upiId,
      upiPayeeName: config.upiPayeeName,
      telegramHandle: config.telegramHandle,
      whatsappNumber: config.whatsappNumber,
      contactEmail: config.contactEmail,
    });
  } catch (error) {
    console.error("Error fetching stock:", error);
    return NextResponse.json({ error: "Failed to fetch stock" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const isAuth = await isAuthenticatedAdmin();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updated = await updateStockConfig(body);
    return NextResponse.json({ success: true, stock: updated });
  } catch (error) {
    console.error("Error updating stock:", error);
    return NextResponse.json({ error: "Failed to update stock" }, { status: 500 });
  }
}
