import AttendanceChartContainer from "@/components/AttendanceChartContainer";
import CountChartContainer from "@/components/CountChartContainer";
import InstructorChartContainer from "@/components/InstructorChartContainer";
import InstructorAbsenceChartContainer from "@/components/InstructorAbsenceChartContainer";
import EventCalendarContainer from "@/components/EventCalendarContainer";
import FinanceChartContainer from "@/components/FinanceChartContainer";
import StudentPaymentsChartContainer from "@/components/StudentPaymentsChartContainer";
import PaymentChartContainer from "@/components/PaymentChartContainer";
import OverduePaymentsAlert from "@/components/OverduePaymentsAlert";
import Announcements from "@/components/Announcements";
import UserCard from "@/components/UserCard";
import { auth, clerkClient } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";

// Page d'accueil axée sur les graphiques (FR) — rendue selon le rôle
const AccueilPage = async ({
  searchParams,
}: {
  searchParams: { [keys: string]: string | undefined };
}) => {
  const { userId } = await auth();
  let role: string = "";
  let email: string | undefined;
  let roleContext: { parentId?: string; studentId?: string; teacherId?: string } = {};
  if (userId) {
    try {
      const clerkUser = await clerkClient().users.getUser(userId);
      role = (clerkUser.publicMetadata?.role as string) || "";
      email = clerkUser.emailAddresses?.[0]?.emailAddress;
    } catch { }
  }

  // Resolve domain IDs primarily by Clerk userId, fallback to email
  try {
    if (role === "teacher") {
      const teacher = await prisma.teacher.findFirst({ where: { OR: [{ id: userId || "" }, { email: email || undefined }] } });
      if (teacher) roleContext.teacherId = teacher.id;
    } else if (role === "student") {
      const student = await prisma.student.findFirst({ where: { OR: [{ id: userId || "" }, { email: email || undefined }] } });
      if (student) roleContext.studentId = student.id;
    } else if (role === "parent") {
      const parent = await prisma.parent.findFirst({ where: { OR: [{ id: userId || "" }, { email: email || undefined }] } });
      if (parent) roleContext.parentId = parent.id;
    }
  } catch { }

  const isAdminLike = ["admin", "director", "school-manager", "finance"].includes(role);
  const isTeacher = role === "teacher";
  const isStudentOrParent = role === "student" || role === "parent";
  const isAdministration = role === "administration";
  const isFinance = role === "finance";
  const isAdmin = role === "admin" || role === "director" || role === "school-manager";

  // Redirect teacher/student/parent to their respective profile pages
  if (isTeacher && roleContext.teacherId) {
    return redirect(`/list/teachers/${roleContext.teacherId}`);
  }
  if (role === "student" && roleContext.studentId) {
    return redirect(`/list/students/${roleContext.studentId}`);
  }
  if (role === "parent" && roleContext.parentId) {
    return redirect(`/list/parents/${roleContext.parentId}`);
  }

  return (
    <div className="p-2 lg:p-4 flex gap-4 lg:gap-6 flex-col lg:flex-row">
      {/* ZONE PRINCIPALE AVEC GRAPHIQUES SELON RÔLE */}
      <div className="hidden lg:flex w-full lg:w-2/3 flex-col gap-6">
        {/* ADMIN / DIRECTOR / SCHOOL-MANAGER: all charts + cards */}
        {isAdmin && (
          <>
            <div className="flex gap-4 justify-between flex-wrap">
              <UserCard type="student" />
              <UserCard type="teacher" />
              <UserCard type="class" />
              <UserCard type="subject" />
              <UserCard type="admin" />
              <UserCard type="parent" />
            </div>
            <div className="flex gap-4 flex-col lg:flex-row">
              <div className="w-full lg:w-1/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><CountChartContainer /></div>
              <div className="w-full lg:w-2/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><AttendanceChartContainer context={roleContext} /></div>
            </div>
            <div className="flex gap-4 flex-col lg:flex-row">
              <div className="w-full lg:w-1/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><InstructorChartContainer /></div>
              <div className="w-full lg:w-2/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><InstructorAbsenceChartContainer /></div>
            </div>
            <div className="w-full h-[500px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><FinanceChartContainer /></div>
            <div className="w-full h-[500px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><StudentPaymentsChartContainer context={roleContext} /></div>
          </>
        )}

        {/* FINANCE: all charts + payments/depenses cards */}
        {isFinance && (
          <>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft border border-slate-200/50 hover-lift"><OverduePaymentsAlert /></div>
            <div className="w-full h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><PaymentChartContainer /></div>
            <div className="w-full h-[500px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><FinanceChartContainer /></div>
            <div className="w-full h-[500px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><StudentPaymentsChartContainer /></div>
          </>
        )}

        {/* TEACHER: own timetable + attendance by class + announcements */}
        {isTeacher && (
          <>
            <div className="w-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><EventCalendarContainer searchParams={searchParams} /></div>
            <div className="flex gap-4 flex-col lg:flex-row">
              <div className="w-full lg:w-1/2 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><AttendanceChartContainer context={roleContext} /></div>
              <div className="w-full lg:w-1/2 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><InstructorAbsenceChartContainer /></div>
            </div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft border border-slate-200/50 hover-lift"><Announcements /></div>
          </>
        )}

        {/* STUDENT / PARENT: timetable + kid payments + kid attendance + announcements */}
        {isStudentOrParent && (
          <>
            <div className="w-full bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><EventCalendarContainer searchParams={searchParams} /></div>
            <div className="w-full h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><AttendanceChartContainer context={roleContext} /></div>
            <div className="w-full h-[500px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><StudentPaymentsChartContainer context={roleContext} /></div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft border border-slate-200/50 hover-lift"><Announcements /></div>
          </>
        )}

        {/* ADMINISTRATION: all charts without payments */}
        {isAdministration && (
          <>
            <div className="flex gap-4 flex-col lg:flex-row">
              <div className="w-full lg:w-1/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><CountChartContainer /></div>
              <div className="w-full lg:w-2/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><AttendanceChartContainer /></div>
            </div>
            <div className="flex gap-4 flex-col lg:flex-row">
              <div className="w-full lg:w-1/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><InstructorChartContainer /></div>
              <div className="w-full lg:w-2/3 h-[450px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift"><InstructorAbsenceChartContainer /></div>
            </div>
          </>
        )}
      </div>

      {/* MOBILE: pile verticale selon rôle */}
      <div className="lg:hidden w-full flex flex-col gap-4">
        {isAdmin && (
          <>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><CountChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><AttendanceChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><InstructorChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><InstructorAbsenceChartContainer /></div>
            <div className="h-[300px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><FinanceChartContainer /></div>
            <div className="h-[300px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><StudentPaymentsChartContainer /></div>
          </>
        )}
        {isFinance && (
          <>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft border border-slate-200/50"><OverduePaymentsAlert /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><PaymentChartContainer /></div>
            <div className="h-[300px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><FinanceChartContainer /></div>
            <div className="h-[300px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><StudentPaymentsChartContainer /></div>
          </>
        )}
        {isTeacher && (
          <>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><EventCalendarContainer searchParams={searchParams} /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><AttendanceChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><InstructorAbsenceChartContainer /></div>
          </>
        )}
        {isStudentOrParent && (
          <>
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><EventCalendarContainer searchParams={searchParams} /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><AttendanceChartContainer /></div>
            <div className="h-[300px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><StudentPaymentsChartContainer /></div>
            <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft border border-slate-200/50"><Announcements /></div>
          </>
        )}
        {isAdministration && (
          <>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><CountChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><AttendanceChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><InstructorChartContainer /></div>
            <div className="h-[260px] bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4"><InstructorAbsenceChartContainer /></div>
          </>
        )}
      </div>

      {/* PANNEAU LATÉRAL AVEC AGENDA */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        {/* Timetable always accessible in sidebar as well */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft p-4 hover-lift">
          <EventCalendarContainer searchParams={searchParams} />
        </div>
        {/* Announcements in sidebar for visibility across roles */}
        <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-soft border border-slate-200/50 hover-lift"><Announcements /></div>
      </div>
    </div>
  );
};

export default AccueilPage;
