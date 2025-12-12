// Payment Calculation Utilities

import prisma from "./prisma";

/**
 * Calculate total amount due for a student based on their assigned packs
 */
export async function calculateStudentTotalDue(studentId: string): Promise<number> {
    const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
            packs: {
                select: { amount: true }
            }
        }
    });

    if (!student) return 0;

    return student.packs.reduce((total, pack) => total + pack.amount, 0);
}

/**
 * Calculate total amount paid by a student
 */
export async function calculateStudentTotalPaid(studentId: string, sessionId?: number): Promise<number> {
    const whereClause: any = { studentId };
    if (sessionId) {
        whereClause.sessionId = sessionId;
    }

    const payments = await prisma.payment.findMany({
        where: whereClause,
        select: { amount: true, status: true }
    });

    return payments
        .filter(p => p.status === 'PAID' || p.status === 'PARTIAL')
        .reduce((total, payment) => total + payment.amount, 0);
}

/**
 * Calculate remaining balance for a student
 */
export async function calculateStudentBalance(studentId: string, sessionId?: number): Promise<{
    totalDue: number;
    totalPaid: number;
    balance: number;
    status: 'PAID' | 'PARTIAL' | 'PENDING';
}> {
    const totalDue = await calculateStudentTotalDue(studentId);
    const totalPaid = await calculateStudentTotalPaid(studentId, sessionId);
    const balance = totalDue - totalPaid;

    let status: 'PAID' | 'PARTIAL' | 'PENDING';
    if (totalPaid >= totalDue && totalDue > 0) {
        status = 'PAID';
    } else if (totalPaid > 0) {
        status = 'PARTIAL';
    } else {
        status = 'PENDING';
    }

    return {
        totalDue,
        totalPaid,
        balance,
        status
    };
}

/**
 * Get payment summary for a student
 */
export async function getStudentPaymentSummary(studentId: string, sessionId?: number) {
    const student = await prisma.student.findUnique({
        where: { id: studentId },
        include: {
            packs: {
                select: {
                    id: true,
                    packName: true,
                    amount: true,
                    session: { select: { name: true } }
                }
            },
            payments: {
                where: sessionId ? { sessionId } : {},
                orderBy: { date: 'desc' },
                select: {
                    id: true,
                    amount: true,
                    date: true,
                    status: true,
                    installmentNumber: true,
                    description: true,
                    invoiceNumber: true
                }
            }
        }
    });

    if (!student) return null;

    const balance = await calculateStudentBalance(studentId, sessionId);

    return {
        student: {
            id: student.id,
            name: `${student.name} ${student.surname}`,
            username: student.username
        },
        packs: student.packs,
        payments: student.payments,
        summary: balance
    };
}

/**
 * Get next installment number for a student
 */
export async function getNextInstallmentNumber(studentId: string, sessionId: number): Promise<number> {
    const lastPayment = await prisma.payment.findFirst({
        where: { studentId, sessionId },
        orderBy: { installmentNumber: 'desc' },
        select: { installmentNumber: true }
    });

    return (lastPayment?.installmentNumber || 0) + 1;
}
