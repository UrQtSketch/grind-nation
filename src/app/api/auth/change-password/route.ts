import { NextResponse } from "next/server";
import { getCurrentCustomer } from "@/lib/auth";
import { changeCustomerPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const customer = await getCurrentCustomer();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Both current password and new password are required." },
        { status: 400 }
      );
    }

    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const result = await changeCustomerPassword(customer.id, String(currentPassword), String(newPassword));
    if (!result.success) {
      return NextResponse.json({ error: result.error || "Failed to change password." }, { status: 400 });
    }

    return NextResponse.json({ success: true, message: "Password successfully updated!" });
  } catch (error: any) {
    console.error("Change password error:", error);
    return NextResponse.json({ error: "Failed to update password." }, { status: 500 });
  }
}
