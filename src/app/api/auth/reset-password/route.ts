import { NextResponse } from "next/server";
import { resetCustomerPassword } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email, token, newPassword } = await req.json();

    if (!email || !token || !newPassword) {
      return NextResponse.json(
        { error: "Email, 6-digit reset code, and new password are required." },
        { status: 400 }
      );
    }

    if (String(newPassword).length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const resetSuccess = await resetCustomerPassword(email, String(token).trim(), String(newPassword));
    if (!resetSuccess) {
      return NextResponse.json(
        { error: "Invalid or expired reset code. Please request a new code." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password reset successful! You can now log in with your new password.",
    });
  } catch (error: any) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }
}
