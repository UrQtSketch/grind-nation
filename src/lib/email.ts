import nodemailer from "nodemailer";
import { Order, StockConfig } from "./types";
import { getStockConfig } from "./db";

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
  simulated?: boolean;
}

/**
 * Generates high-converting, branded HTML email for order completion.
 */
export function generateCompletionEmailHtml(order: Order, customerName: string): string {
  const serviceDetails = order.serviceDetails || "Direct In-Game Fulfillment";
  const contactInfo = order.deliveryContact || order.contactValue || "In-Game Direct";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://grind-nation-olive.vercel.app";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your Order Has Been Completed!</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      background-color: #090C12;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      color: #E2E8F0;
    }
    .wrapper {
      width: 100%;
      background-color: #090C12;
      padding: 40px 15px;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #0F1420;
      border: 1px solid rgba(0, 255, 136, 0.2);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    }
    .header {
      background: linear-gradient(135deg, rgba(0, 255, 136, 0.15) 0%, rgba(168, 85, 247, 0.15) 100%);
      padding: 32px 24px;
      text-align: center;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }
    .brand {
      font-size: 22px;
      font-weight: 900;
      letter-spacing: 2px;
      color: #FFFFFF;
      margin-bottom: 4px;
      text-transform: uppercase;
    }
    .brand span {
      color: #00FF88;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      background-color: rgba(0, 255, 136, 0.15);
      border: 1px solid rgba(0, 255, 136, 0.4);
      color: #00FF88;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
      border-radius: 20px;
      text-transform: uppercase;
    }
    .content {
      padding: 32px 24px;
    }
    h1 {
      font-size: 20px;
      font-weight: 800;
      color: #FFFFFF;
      margin: 0 0 16px 0;
    }
    p {
      font-size: 14px;
      line-height: 1.6;
      color: #94A3B8;
      margin: 0 0 20px 0;
    }
    .highlight-box {
      background-color: rgba(0, 0, 0, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 20px;
      margin-bottom: 24px;
    }
    .row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 13px;
    }
    .row:last-child {
      margin-bottom: 0;
      padding-top: 12px;
      border-top: 1px dashed rgba(255, 255, 255, 0.1);
    }
    .label {
      color: #64748B;
      font-weight: 600;
    }
    .value {
      color: #FFFFFF;
      font-weight: 700;
      text-align: right;
    }
    .value-green {
      color: #00FF88;
      font-weight: 800;
      font-size: 16px;
    }
    .btn {
      display: inline-block;
      width: 100%;
      box-sizing: border-box;
      padding: 14px 20px;
      background-color: #00FF88;
      color: #000000 !important;
      font-size: 14px;
      font-weight: 800;
      text-align: center;
      text-decoration: none;
      border-radius: 8px;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin-bottom: 16px;
    }
    .footer {
      background-color: #070A10;
      padding: 24px;
      text-align: center;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      font-size: 12px;
      color: #64748B;
    }
    .footer a {
      color: #00FF88;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="container">
      <div class="header">
        <div class="brand">GRIND<span>NATION</span></div>
        <div class="badge">Order Dispatched &bull; Verified</div>
      </div>
      
      <div class="content">
        <h1>Your Order Has Been Completed!</h1>
        <p>Hello <strong>${customerName}</strong>,</p>
        <p>
          Great news! Your order <strong>#${order.id}</strong> has been successfully processed and completed by our operations dispatch team.
        </p>

        <div class="highlight-box">
          <div class="row">
            <span class="label">Order Reference:</span>
            <span class="value" style="color:#00FF88;">#${order.id}</span>
          </div>
          <div class="row">
            <span class="label">Service / Package:</span>
            <span class="value">${order.serviceTitle || "Gaming Service"}</span>
          </div>
          ${order.popAmount ? `
          <div class="row">
            <span class="label">Units Delivered:</span>
            <span class="value">${order.popAmount} K Popularity</span>
          </div>` : ''}
          <div class="row">
            <span class="label">Target Character UID / Contact:</span>
            <span class="value">${order.uid !== 'N/A' && order.uid !== 'Account-Delivery' ? order.uid : contactInfo}</span>
          </div>
          <div class="row">
            <span class="label">Total Paid:</span>
            <span class="value value-green">₹${order.totalPrice.toFixed(2)}</span>
          </div>
          <div class="row">
            <span class="label">Dispatch Status:</span>
            <span class="value" style="color:#00FF88;">100% COMPLETED</span>
          </div>
        </div>

        <p>
          Thank you for shopping with GrindNation. We appreciate your trust and hope you enjoy your purchase!
        </p>

        <a href="${siteUrl}/my-orders" class="btn">View Order In Dashboard</a>
        
        <p style="font-size: 12px; color: #64748B; text-align: center; margin-top: 20px;">
          Need help? Reach out directly to our 24/7 gaming support team on WhatsApp or Telegram.
        </p>
      </div>

      <div class="footer">
        &copy; ${new Date().getFullYear()} GRINDNATION Esports & Gaming Store.<br>
        Round-the-clock competitive gaming delivery infrastructure.<br>
        <a href="${siteUrl}">Visit Store</a> &bull; <a href="${siteUrl}/track?orderId=${order.id}">Live Tracker</a>
      </div>
    </div>
  </div>
</body>
</html>
  `;
}

/**
 * Plaintext fallback for email clients that do not render HTML.
 */
export function generateCompletionEmailText(order: Order, customerName: string): string {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://grind-nation-olive.vercel.app";
  return `
Your Order Has Been Completed!

Hello ${customerName},

Great news! Your order #${order.id} has been successfully completed.

Order Details:
- Order ID: #${order.id}
- Service: ${order.serviceTitle || "Gaming Service"}
- Total Paid: ₹${order.totalPrice.toFixed(2)}
- Status: COMPLETED

Thank you for shopping with us. We appreciate your trust and hope you enjoy your purchase!

You can view your order history and track anytime at:
${siteUrl}/my-orders

Best Regards,
GrindNation Customer Support Team
  `.trim();
}

/**
 * Sends order completion email using Nodemailer SMTP (Gmail, Brevo, Hostinger, Custom SMTP)
 * or Resend API (Official HTTP API).
 */
export async function sendOrderCompletionEmail(order: Order, customerName: string): Promise<SendEmailResult> {
  const recipient = order.customerEmail || (order.deliveryContact?.includes("@") ? order.deliveryContact.trim() : null);
  if (!recipient) {
    return { success: false, error: "Order does not have a customer email address." };
  }

  const subject = `Your Order #${order.id} Has Been Completed! - GrindNation`;
  const htmlContent = generateCompletionEmailHtml(order, customerName);
  const textContent = generateCompletionEmailText(order, customerName);

  let config: StockConfig | null = null;
  try {
    config = await getStockConfig();
  } catch (err) {
    console.error("Error reading stock config for email dispatch:", err);
  }

  const resendApiKey = process.env.RESEND_API_KEY || config?.resendApiKey;
  const smtpHost = process.env.SMTP_HOST || config?.smtpHost || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || config?.smtpPort || 465);
  const smtpUser = process.env.SMTP_USER || config?.smtpUser;
  const rawPass = process.env.SMTP_PASS || config?.smtpPass || "";
  const smtpPass = rawPass.trim();

  // Smart sender resolution: for Gmail SMTP, always send from the authenticated Gmail address to ensure 100% Primary Inbox delivery & avoid spam filters
  let fromEmail = process.env.EMAIL_FROM || config?.emailSender;
  if (smtpUser && (smtpHost.includes("gmail") || !fromEmail || fromEmail.includes("orders@grindnation.shop"))) {
    fromEmail = `"GrindNation Esports" <${smtpUser}>`;
  }
  if (!fromEmail) {
    fromEmail = "GrindNation <orders@grindnation.shop>";
  }

  // Provider 1: Nodemailer SMTP (Gmail, Brevo, Hostinger, Custom SMTP)
  if (smtpUser && smtpPass) {
    try {
      const isSecure = smtpPort === 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: isSecure,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
      });

      const info = await transporter.sendMail({
        from: fromEmail,
        to: recipient,
        subject: subject,
        html: htmlContent,
        text: textContent,
      });

      console.log(`[EMAIL] Completion email dispatched via SMTP to ${recipient} (MessageID: ${info.messageId})`);
      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (err: any) {
      console.error("[EMAIL] SMTP dispatch error:", err);
      return {
        success: false,
        error: `SMTP Error: ${err.message || "Failed to send email via SMTP"}`,
      };
    }
  }

  // Provider 2: Resend API (Official HTTP API)
  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [recipient],
          subject: subject,
          html: htmlContent,
          text: textContent,
        }),
      });

      const resData = await response.json();
      if (!response.ok) {
        console.error("[EMAIL] Resend API error:", resData);
        return {
          success: false,
          error: `Resend Error: ${resData.message || "Failed to send email via Resend"}`,
        };
      }

      console.log(`[EMAIL] Completion email dispatched via Resend to ${recipient} (ID: ${resData.id})`);
      return {
        success: true,
        messageId: resData.id,
      };
    } catch (err: any) {
      console.error("[EMAIL] Resend network error:", err);
      return { success: false, error: `Resend Error: ${err.message}` };
    }
  }

  // If no credentials configured
  console.warn(`[EMAIL] Cannot dispatch completion email: No email credentials configured.`);
  return {
    success: false,
    error: "No email provider configured. Please configure your Gmail/SMTP credentials or Resend API Key in Admin Panel > Settings.",
  };
}

/**
 * Sends a test email to verify credentials and SMTP connectivity.
 */
export async function sendTestEmail(toEmail: string): Promise<SendEmailResult> {
  const dummyOrder: Order = {
    id: "GN-TEST-001",
    uid: "518290192",
    ign: "TestPlayer",
    serviceType: "popularity",
    serviceTitle: "BGMI 50K Popularity Push",
    popAmount: 50,
    totalPrice: 2250,
    status: "completed",
    customerEmail: toEmail,
    customerName: "Test Customer",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return sendOrderCompletionEmail(dummyOrder, "Test Customer");
}
