import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const { userId } = auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const subscription = await req.json();

        // Check if subscription already exists
        const existing = await prisma.pushSubscription.findUnique({
            where: { endpoint: subscription.endpoint },
        });

        if (existing) {
            // Update existing subscription
            await prisma.pushSubscription.update({
                where: { endpoint: subscription.endpoint },
                data: {
                    userId,
                    keys: JSON.stringify(subscription.keys),
                },
            });
        } else {
            // Create new subscription
            await prisma.pushSubscription.create({
                data: {
                    userId,
                    endpoint: subscription.endpoint,
                    keys: JSON.stringify(subscription.keys),
                },
            });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error saving push subscription:", error);
        return NextResponse.json(
            { error: "Failed to save subscription" },
            { status: 500 }
        );
    }
}
