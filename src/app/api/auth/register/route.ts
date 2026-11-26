import { NextResponse } from "next/server";
import { registerCustomer } from "@/lib/db";
import { signCustomerToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const user = await registerCustomer(email, password, name);
    const token = signCustomerToken(user.id, user.email, user.name);

    const response = NextResponse.json({
      success: true,
      message: "Account created successfully!",
      user,
    });

    response.cookies.set("gn_customer_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create account." },
      { status: 400 }
    );
  }
}
