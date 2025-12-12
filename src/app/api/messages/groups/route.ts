import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAvailableGroups, getGroupMembers, isUserInGroup } from "@/lib/groupChats";

// GET /api/messages/groups - Get all group messages for user's accessible groups
export async function GET(req: Request) {
    try {
        const { userId, sessionClaims } = auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const role = (sessionClaims?.metadata as { role?: string })?.role || "";
        const { searchParams } = new URL(req.url);
        const groupId = searchParams.get("groupId");

        // If specific group requested
        if (groupId) {
            // Verify user has access to this group
            const hasAccess = await isUserInGroup(userId, groupId, role);
            if (!hasAccess) {
                return NextResponse.json({ error: "Forbidden" }, { status: 403 });
            }

            // Get messages for this group
            const messages = await prisma.chatMessage.findMany({
                where: {
                    isGroup: true,
                    groupId,
                },
                orderBy: { timestamp: "desc" },
                take: 100,
            });

            return NextResponse.json(messages);
        }

        // Get all available groups for user
        const groups = await getAvailableGroups(userId, role);
        const groupIds = groups.map((g) => g.id);

        // Get all messages from user's groups
        const messages = await prisma.chatMessage.findMany({
            where: {
                isGroup: true,
                groupId: {
                    in: groupIds,
                },
            },
            orderBy: { timestamp: "desc" },
            take: 100,
        });

        return NextResponse.json(messages);
    } catch (error) {
        console.error("Error fetching group messages:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}

// POST /api/messages/groups - Send a message to a group
export async function POST(req: Request) {
    try {
        const { userId, sessionClaims } = auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const role = (sessionClaims?.metadata as { role?: string })?.role || "";
        const body = await req.json();
        const { groupId, content, senderName } = body;

        if (!groupId || !content) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Verify user has access to this group
        const hasAccess = await isUserInGroup(userId, groupId, role);
        if (!hasAccess) {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        // Create group message
        const message = await prisma.chatMessage.create({
            data: {
                content,
                senderId: userId,
                senderName: senderName || "Unknown",
                senderRole: role,
                isGroup: true,
                groupId,
                messageType: "text",
            },
        });

        return NextResponse.json(message);
    } catch (error) {
        console.error("Error sending group message:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
