import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getAvailableGroups } from "@/lib/groupChats";

// GET /api/messages/groups/list - Get list of available groups for current user
export async function GET() {
    try {
        const { userId, sessionClaims } = auth();
        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const role = (sessionClaims?.metadata as { role?: string })?.role || "";
        console.log('[API /groups/list] userId:', userId);
        console.log('[API /groups/list] role:', role);

        const groups = await getAvailableGroups(userId, role);
        console.log('[API /groups/list] groups returned:', groups);

        return NextResponse.json(groups);
    } catch (error) {
        console.error("Error fetching groups list:", error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
