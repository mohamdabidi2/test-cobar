import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

export async function GET() {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string } | undefined)?.role;

  if (!userId || !role) {
    return new Response(JSON.stringify([]), { status: 200, headers: { "Content-Type": "application/json" } });
  }

  let users: { id: string; label: string; role: string }[] = [];

  // Role-based filtering logic
  if (role === 'admin' || role === 'director' || role === 'administration' || role === 'administrateur') {
    // Admin, Director, and Administration team can contact everyone
    const [teachers, students, parents, staffUsers] = await Promise.all([
      prisma.teacher.findMany({ select: { id: true, name: true, surname: true, isStaff: true } }),
      prisma.student.findMany({ select: { id: true, name: true, surname: true } }),
      prisma.parent.findMany({ select: { id: true, name: true } }),
      prisma.staffUser.findMany({ select: { clerkId: true, name: true, surname: true } }),
    ]);

    users = [
      ...teachers.map(t => ({
        id: t.id,
        label: `${t.name} ${t.surname}${t.isStaff ? ' (Staff)' : ''}`,
        role: t.isStaff ? 'staff' : 'teacher'
      })),
      ...students.map(s => ({ id: s.id, label: `${s.name} ${s.surname}`, role: 'student' })),
      ...parents.map(p => ({ id: p.id, label: p.name, role: 'parent' })),
      ...staffUsers.filter(s => s.clerkId).map(s => ({
        id: s.clerkId!,
        label: `${s.name} ${s.surname} (Staff)`,
        role: 'staff'
      })),
    ];
  } else if (role === 'teacher') {
    // Teacher can contact only staff (teachers with isStaff=true and StaffUser)
    const [staffTeachers, staffUsers] = await Promise.all([
      prisma.teacher.findMany({
        where: { isStaff: true, id: { not: userId } },
        select: { id: true, name: true, surname: true }
      }),
      prisma.staffUser.findMany({ select: { clerkId: true, name: true, surname: true } }),
    ]);

    users = [
      ...staffTeachers.map(t => ({ id: t.id, label: `${t.name} ${t.surname} (Staff)`, role: 'staff' })),
      ...staffUsers.filter(s => s.clerkId).map(s => ({
        id: s.clerkId!,
        label: `${s.name} ${s.surname} (Staff)`,
        role: 'staff'
      })),
    ];
  } else if (role === 'parent' || role === 'student') {
    // Parent/Student can contact only staff (NOT regular teachers)
    const [staffTeachers, staffUsers] = await Promise.all([
      prisma.teacher.findMany({
        where: { isStaff: true },
        select: { id: true, name: true, surname: true }
      }),
      prisma.staffUser.findMany({ select: { clerkId: true, name: true, surname: true } }),
    ]);

    users = [
      ...staffTeachers.map(t => ({ id: t.id, label: `${t.name} ${t.surname} (Staff)`, role: 'staff' })),
      ...staffUsers.filter(s => s.clerkId).map(s => ({
        id: s.clerkId!,
        label: `${s.name} ${s.surname} (Staff)`,
        role: 'staff'
      })),
    ];
  } else if (role === 'staff') {
    // Staff can contact everyone
    const [teachers, students, parents, staffUsers] = await Promise.all([
      prisma.teacher.findMany({ select: { id: true, name: true, surname: true, isStaff: true } }),
      prisma.student.findMany({ select: { id: true, name: true, surname: true } }),
      prisma.parent.findMany({ select: { id: true, name: true } }),
      prisma.staffUser.findMany({ select: { clerkId: true, name: true, surname: true } }),
    ]);

    users = [
      ...teachers.map(t => ({
        id: t.id,
        label: `${t.name} ${t.surname}${t.isStaff ? ' (Staff)' : ''}`,
        role: t.isStaff ? 'staff' : 'teacher'
      })),
      ...students.map(s => ({ id: s.id, label: `${s.name} ${s.surname}`, role: 'student' })),
      ...parents.map(p => ({ id: p.id, label: p.name, role: 'parent' })),
      ...staffUsers.filter(s => s.clerkId && s.clerkId !== userId).map(s => ({
        id: s.clerkId!,
        label: `${s.name} ${s.surname} (Staff)`,
        role: 'staff'
      })),
    ];
  } else if (role === 'finance') {
    // Finance can contact teachers and staff
    const [teachers, staffUsers] = await Promise.all([
      prisma.teacher.findMany({ select: { id: true, name: true, surname: true, isStaff: true } }),
      prisma.staffUser.findMany({ select: { clerkId: true, name: true, surname: true } }),
    ]);

    users = [
      ...teachers.map(t => ({
        id: t.id,
        label: `${t.name} ${t.surname}${t.isStaff ? ' (Staff)' : ''}`,
        role: t.isStaff ? 'staff' : 'teacher'
      })),
      ...staffUsers.filter(s => s.clerkId).map(s => ({
        id: s.clerkId!,
        label: `${s.name} ${s.surname} (Staff)`,
        role: 'staff'
      })),
    ];
  }

  // Filter out current user from the list
  users = users.filter(u => u.id !== userId);

  return new Response(JSON.stringify(users), { status: 200, headers: { "Content-Type": "application/json" } });
}
