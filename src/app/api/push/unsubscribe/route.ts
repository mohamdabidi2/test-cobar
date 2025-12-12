import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
    try {
        const { userId } = auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { endpoint } = await req.json();

        // Delete subscription
        await prisma.pushSubscription.deleteMany({
            where: {
                userId,
                endpoint,
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error unsubscribing:", error);
        return NextResponse.json(
            { error: "Failed to unsubscribe" },
            { status: 500 }
        );
    }
}
