import { NextResponse } from "next/server";
import { getAllReviews, createReview } from "@/lib/db";

export async function GET() {
  try {
    const reviews = await getAllReviews();
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json({ error: "Failed to fetch reviews" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, rating, service, comment, clanOrRole } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ error: "Please enter your name or in-game nickname." }, { status: 400 });
    }
    if (!comment || !comment.trim()) {
      return NextResponse.json({ error: "Please enter your feedback / review comment." }, { status: 400 });
    }

    const review = await createReview({
      name,
      rating: Number(rating) || 5,
      service: service || "general",
      comment,
      clanOrRole,
    });

    return NextResponse.json({ success: true, review });
  } catch (error) {
    console.error("Error posting review:", error);
    return NextResponse.json({ error: "Failed to submit review" }, { status: 500 });
  }
}
