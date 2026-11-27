import { NextResponse } from "next/server";
import { requestCustomerPasswordReset } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const resetReq = await requestCustomerPasswordReset(email);
    if (!resetReq) {
      // Return success even if email not found to prevent user enumeration attacks
      return NextResponse.json({
        success: true,
        message: "If an account matches this email, a 6-digit reset code has been generated.",
      });
    }

    // In development/self-service, return code or dispatch
    return NextResponse.json({
      success: true,
      message: "6-digit verification code generated.",
      code: resetReq.token, // Returned for instant testing & seamless user recovery
    });
  } catch (error: any) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Failed to process password reset." }, { status: 500 });
  }
}
