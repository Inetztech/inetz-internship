import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { Subscriber } from "@/models/Subscriber";
import { sendInternshipLeadToSheet } from "@/lib/internship-lead-sheet";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const rawEmail = String(body.email || "")
      .trim()
      .toLowerCase();
    const source = String(body.source || "blog").trim().slice(0, 60) || "blog";

    if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!process.env.MONGODB_URI) {
      return NextResponse.json(
        {
          error:
            "Subscription service is unavailable right now because the database is not configured.",
        },
        { status: 503 }
      );
    }

    await connectToDatabase();

    const existing = await Subscriber.findOne({ email: rawEmail }).lean();
    if (existing) {
      return NextResponse.json(
        {
          ok: true,
          alreadySubscribed: true,
          message: "You are already subscribed to Inetz Blog updates!",
        },
        { status: 200 }
      );
    }

    await Subscriber.create({
      email: rawEmail,
      source,
      subscribedAt: new Date(),
    });

    await sendInternshipLeadToSheet({ section: source === "article-sidebar" ? "Article newsletter" : "Blog newsletter", email: rawEmail });

    return NextResponse.json(
      {
        ok: true,
        alreadySubscribed: false,
        message: "Successfully subscribed to Inetz Blog updates!",
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to save subscription.";
    console.error("POST /api/newsletter Error:", error);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
