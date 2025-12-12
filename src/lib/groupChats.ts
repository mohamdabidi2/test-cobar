import prisma from "./prisma";

/**
 * Group Chat Helper Functions
 * Manages auto-created group chats for different user roles
 */

export interface GroupChat {
    id: string;
    name: string;
    description: string;
    icon: string;
}

/**
 * Get all available groups for a user based on their role
 */
export async function getAvailableGroups(userId: string, role: string): Promise<GroupChat[]> {
    console.log('[getAvailableGroups] Called with userId:', userId, 'role:', role);
    const groups: GroupChat[] = [];

    // Admin, Director, and Administration team get ALL groups
    if (role === "admin" || role === "director" || role === "administration" || role === "administrateur") {
        console.log('[getAvailableGroups] Admin/Director/Administration - fetching all groups');

        // Teachers group
        groups.push({
            id: "teachers-all",
            name: "Salle des Enseignants",
            description: "Discussion entre tous les enseignants",
            icon: "👨‍🏫",
        });

        // All class groups
        const classes = await prisma.class.findMany({
            select: { id: true, name: true },
            orderBy: { name: 'asc' },
        });
        console.log('[getAvailableGroups] Admin/Director/Administration - found', classes.length, 'classes');

        for (const cls of classes) {
            groups.push({
                id: `class-${cls.id}`,
                name: `Classe ${cls.name}`,
                description: "Discussion de la classe",
                icon: "🎓",
            });
        }

        // Finance team
        groups.push({
            id: "finance-team",
            name: "Équipe Finance",
            description: "Discussion de l'équipe finance",
            icon: "💰",
        });

        // Administration team
        groups.push({
            id: "admin-team",
            name: "Équipe Administration",
            description: "Discussion de l'équipe administrative",
            icon: "📋",
        });

        console.log('[getAvailableGroups] Admin/Director/Administration - returning', groups.length, 'groups');
        return groups;
    }

    // Teachers Group
    if (role === "teacher") {
        console.log('[getAvailableGroups] Adding teachers group');
        groups.push({
            id: "teachers-all",
            name: "Salle des Enseignants",
            description: "Discussion entre tous les enseignants",
            icon: "👨‍🏫",
        });
    }

    // Student Class Groups
    if (role === "student") {
        console.log('[getAvailableGroups] Fetching student class...');
        const student = await prisma.student.findUnique({
            where: { id: userId },
            select: {
                class: {
                    select: { id: true, name: true },
                },
            },
        });
        console.log('[getAvailableGroups] Student data:', student);

        if (student?.class) {
            console.log('[getAvailableGroups] Adding class group:', student.class.name);
            groups.push({
                id: `class-${student.class.id}`,
                name: `Classe ${student.class.name}`,
                description: "Discussion de la classe",
                icon: "🎓",
            });
        }
    }

    // Finance Team Group
    if (role === "finance") {
        console.log('[getAvailableGroups] Adding finance group');
        groups.push({
            id: "finance-team",
            name: "Équipe Finance",
            description: "Discussion de l'équipe finance",
            icon: "💰",
        });
    }

    // Administration Team Group (only their own group, not all groups)
    if (["directeur"].includes(role)) {
        console.log('[getAvailableGroups] Adding admin group');
        groups.push({
            id: "admin-team",
            name: "Équipe Administration",
            description: "Discussion de l'équipe administrative",
            icon: "📋",
        });
    }

    console.log('[getAvailableGroups] Returning groups:', groups);
    return groups;
}

/**
 * Get all member IDs for a specific group
 */
export async function getGroupMembers(groupId: string): Promise<string[]> {
    // Teachers group
    if (groupId === "teachers-all") {
        const teachers = await prisma.teacher.findMany({
            select: { id: true },
        });
        return teachers.map((t) => t.id);
    }

    // Class groups
    if (groupId.startsWith("class-")) {
        const classId = parseInt(groupId.replace("class-", ""));
        const students = await prisma.student.findMany({
            where: { classId },
            select: { id: true },
        });
        return students.map((s) => s.id);
    }

    // Finance team
    if (groupId === "finance-team") {
        const financeUsers = await prisma.staffUser.findMany({
            where: { role: "FINANCE" },
            select: { clerkId: true },
        });
        return financeUsers.map((u) => u.clerkId).filter((id): id is string => id !== null);
    }

    // Administration team
    if (groupId === "admin-team") {
        const adminUsers = await prisma.staffUser.findMany({
            where: {
                role: {
                    in: ["ADMINISTRATION", "ADMINISTRATEUR", "DIRECTEUR"],
                },
            },
            select: { clerkId: true },
        });
        return adminUsers.map((u) => u.clerkId).filter((id): id is string => id !== null);
    }

    return [];
}

/**
 * Check if a user has access to a specific group
 */
export async function isUserInGroup(userId: string, groupId: string, role: string): Promise<boolean> {
    // Admin, Director, and Administration team have access to all groups
    if (role === "admin" || role === "director" || role === "administration" || role === "administrateur") {
        return true;
    }

    const members = await getGroupMembers(groupId);

    // Also check if the group is available for this role
    const availableGroups = await getAvailableGroups(userId, role);
    const groupExists = availableGroups.some((g) => g.id === groupId);

    return groupExists && members.includes(userId);
}

/**
 * Get group info by ID
 */
export async function getGroupInfo(groupId: string): Promise<GroupChat | null> {
    if (groupId === "teachers-all") {
        return {
            id: "teachers-all",
            name: "Salle des Enseignants",
            description: "Discussion entre tous les enseignants",
            icon: "👨‍🏫",
        };
    }

    if (groupId.startsWith("class-")) {
        const classId = parseInt(groupId.replace("class-", ""));
        const classData = await prisma.class.findUnique({
            where: { id: classId },
            select: { name: true },
        });

        if (classData) {
            return {
                id: groupId,
                name: `Classe ${classData.name}`,
                description: "Discussion de la classe",
                icon: "🎓",
            };
        }
    }

    if (groupId === "finance-team") {
        return {
            id: "finance-team",
            name: "Équipe Finance",
            description: "Discussion de l'équipe finance",
            icon: "💰",
        };
    }

    if (groupId === "admin-team") {
        return {
            id: "admin-team",
            name: "Équipe Administration",
            description: "Discussion de l'équipe administrative",
            icon: "📋",
        };
    }

    return null;
}
