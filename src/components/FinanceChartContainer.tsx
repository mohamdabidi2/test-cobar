import Image from "next/image";
import FinanceChart from "./FinanceChart";
import prisma from "@/lib/prisma";

const FinanceChartContainer = async () => {
  // Get real financial data from database
  const [paymentsData, expensesData, teachers, staffUsers] = await Promise.all([
    // Get payments by month
    prisma.payment.groupBy({
      by: ['date'],
      _sum: { amount: true },
      where: { status: 'PAID' },
    }),
    // Get expenses by month (only approved expenses)
    prisma.expense.groupBy({
      by: ['date'],
      _sum: { amount: true },
      where: { status: 'APPROVED' },
    }),
    // Get all teachers with salaries
    prisma.teacher.findMany({
      select: { salary: true },
    }),
    // Get all staff users with salaries (finance, administration, director, etc.)
    prisma.staffUser.findMany({
      select: { salary: true },
    }),
  ]);

  // Calculate total monthly salary expenses (fixed charges)
  const totalTeacherSalaries = teachers.reduce((sum, t) => sum + (t.salary || 0), 0);
  const totalStaffSalaries = staffUsers.reduce((sum, s) => sum + (s.salary || 0), 0);
  const totalMonthlySalaries = totalTeacherSalaries + totalStaffSalaries;

  // Create monthly data for the last 6 months
  const months = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'];
  const currentDate = new Date();

  const donnees = months.map((month, index) => {
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - (5 - index), 1);

    // Find payments for this month
    const monthPayments = paymentsData.filter(p => {
      const paymentDate = new Date(p.date);
      return paymentDate.getMonth() === targetDate.getMonth() &&
        paymentDate.getFullYear() === targetDate.getFullYear();
    });

    // Find expenses for this month
    const monthExpenses = expensesData.filter(e => {
      const expenseDate = new Date(e.date);
      return expenseDate.getMonth() === targetDate.getMonth() &&
        expenseDate.getFullYear() === targetDate.getFullYear();
    });

    const revenu = monthPayments.reduce((sum, p) => sum + (p._sum.amount || 0), 0);
    const variableExpenses = monthExpenses.reduce((sum, e) => sum + (e._sum.amount || 0), 0);

    // Add fixed monthly salaries to expenses
    const depense = variableExpenses + totalMonthlySalaries;

    return {
      nom: month,
      revenu,
      depense,
    };
  });

  return (
    <div className="bg-white rounded-xl w-full h-full p-4">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-lg font-semibold">Finances</h1>
          <p className="text-xs text-slate-500 mt-1">
            Dépenses incluent {totalMonthlySalaries.toLocaleString()} TND de salaires/mois
          </p>
        </div>
        <Image src="/moreDark.png" alt="Plus d'options" width={20} height={20} />
      </div>
      <FinanceChart data={donnees} />
    </div>
  );
};

export default FinanceChartContainer;
