import PaymentChart from "./PaymentChart";
import prisma from "@/lib/prisma";

const PaymentChartContainer = async () => {
  // Get paid amounts from payments
  const paymentData = await prisma.payment.groupBy({
    by: ["paid"],
    _count: { paid: true },
    _sum: { amount: true },
  });

  const paidAmount = paymentData.find(p => p.paid)?._sum.amount || 0;

  // Get total amount from students (their payment obligations)
  const studentsTotalAmount = await prisma.student.aggregate({
    _sum: {
      totalAmount: true,
    },
  });

  const totalStudentAmount = studentsTotalAmount._sum.totalAmount || 0;
  const restAmount = totalStudentAmount - paidAmount;

  const data = [
    {
      name: "Payé",
      value: paidAmount,
      color: "#10B981", // Green
    },
    {
      name: "Reste",
      value: restAmount,
      color: "#F59E0B", // Orange
    },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl w-full h-full shadow-soft border border-slate-200/50">
      <PaymentChart data={data} paidAmount={paidAmount} restAmount={restAmount} />
    </div>
  );
};

export default PaymentChartContainer;
