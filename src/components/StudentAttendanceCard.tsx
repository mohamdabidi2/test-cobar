import prisma from "@/lib/prisma";

const StudentAttendanceCard = async ({ id }: { id: string }) => {
  // Get student creation date
  const student = await prisma.student.findUnique({
    where: { id },
    select: { createdAt: true },
  });

  if (!student) {
    return (
      <div className="">
        <h1 className="text-xl font-semibold">-</h1>
        <span className="text-sm text-gray-400">Présence</span>
      </div>
    );
  }

  // Get attendance from creation date to now
  const attendance = await prisma.attendance.findMany({
    where: {
      studentId: id,
      date: {
        gte: student.createdAt,
      },
    },
  });

  const totalDays = attendance.length;
  const presentDays = attendance.filter((day) => day.present).length;
  const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

  return (
    <div className="">
      <h1 className="text-xl font-semibold">{percentage}%</h1>
      <span className="text-sm text-gray-400">Présence</span>
    </div>
  );
};

export default StudentAttendanceCard;
