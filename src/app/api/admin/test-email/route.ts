import { NextResponse } from "next/server";
import { isAuthenticatedAdmin } from "@/lib/auth";
import { sendTestEmail } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const isAuth = await isAuthenticatedAdmin();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { toEmail } = body;
    if (!toEmail || !toEmail.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid recipient email address." },
        { status: 400 }
      );
    }

    const result = await sendTestEmail(toEmail.trim());
    if (result.success) {
      return NextResponse.json({
        success: true,
        message: `Test email successfully sent to ${toEmail}! Message ID: ${result.messageId}`,
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Failed to dispatch test email",
        },
        { status: 400 }
      );
    }
  } catch (error: any) {
    console.error("Test email API error:", error);
    return NextResponse.json(
      { error: error.message || "Server error while sending test email" },
      { status: 500 }
    );
  }
}
