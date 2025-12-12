import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { sessionClaims } = auth();
        const role = (sessionClaims?.metadata as { role?: string })?.role;

        const student = await prisma.student.findUnique({
            where: { id: params.id },
            include: {
                class: { include: { _count: { select: { lessons: true } } } },
                results: {
                    include: {
                        exam: { select: { id: true, title: true, startTime: true } },
                        assignment: { select: { id: true, title: true, dueDate: true } },
                    },
                    orderBy: { id: 'desc' },
                    take: 10,
                },
            },
        });

        if (!student) {
            return NextResponse.json({ error: "Student not found" }, { status: 404 });
        }

        // Fetch upcoming exams
        const exams = await prisma.exam.findMany({
            where: {
                lesson: { classId: student.class.id },
                startTime: { gte: new Date() },
            },
            include: {
                lesson: {
                    include: {
                        subject: { select: { name: true } },
                        teacher: { select: { name: true, surname: true } },
                    },
                },
            },
            orderBy: { startTime: 'asc' },
            take: 5,
        });

        // Fetch pending assignments
        const assignments = await prisma.assignment.findMany({
            where: {
                lesson: { classId: student.class.id },
                dueDate: { gte: new Date() },
            },
            include: {
                lesson: {
                    include: {
                        subject: { select: { name: true } },
                    },
                },
            },
            orderBy: { dueDate: 'asc' },
            take: 5,
        });

        return NextResponse.json({ student, exams, assignments, role });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
}
