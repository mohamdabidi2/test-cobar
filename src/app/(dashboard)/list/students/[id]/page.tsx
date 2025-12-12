import Announcements from "@/components/Announcements";
import BigCalendarContainer from "@/components/BigCalendarContainer";
import FormContainer from "@/components/FormContainer";
import StudentAttendanceCard from "@/components/StudentAttendanceCard";
import StudentSections from "@/components/StudentSections";
import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { Class, Student } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

// Page de profil d'un élève (en français)
const PageProfilEtudiant = async ({
  params: { id },
}: {
  params: { id: string };
}) => {
  const { sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const etudiant:
    | (Student & {
      class: Class & { _count: { lessons: number } };
      results: Array<{
        id: number;
        score: number;
        exam: { id: number; title: string; startTime: Date } | null;
        assignment: { id: number; title: string; dueDate: Date } | null;
      }>;
      _count: { attendances: number };
    })
    | null = await prisma.student.findUnique({
      where: { id },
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
        _count: { select: { attendances: true } },
      },
    });

  if (!etudiant) {
    return notFound();
  }

  // Calculate attendance percentage
  const attendanceData = await prisma.attendance.groupBy({
    by: ['present'],
    where: { studentId: id },
    _count: { present: true },
  });

  const totalAttendance = attendanceData.reduce((sum, item) => sum + item._count.present, 0);
  const presentCount = attendanceData.find(item => item.present)?._count.present || 0;
  const attendancePercentage = totalAttendance > 0
    ? Math.round((presentCount / totalAttendance) * 100)
    : 0;


  // Fetch upcoming exams
  const exams = await prisma.exam.findMany({
    where: {
      lesson: { classId: etudiant.class.id },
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
      lesson: { classId: etudiant.class.id },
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-4 md:p-6">
      <div className="max-w-[1600px] mx-auto space-y-6">

        {/* HEADER SECTION */}
        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200/50">
          <div className="relative h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600">
            <div className="absolute inset-0 bg-[url('/pattern.svg')] opacity-10"></div>
          </div>

          <div className="relative px-6 pb-6">
            <div className="flex flex-col md:flex-row md:items-end gap-6 -mt-16">
              {/* Avatar */}
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-2xl blur opacity-75"></div>
                <Image
                  src={etudiant.img || "/noAvatar.png"}
                  alt={etudiant.name}
                  width={140}
                  height={140}
                  className="relative w-32 h-32 md:w-36 md:h-36 rounded-2xl object-cover border-4 border-white shadow-2xl"
                />
              </div>

              {/* Info */}
              <div className="flex-1 md:mb-4">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
                    {etudiant.name} {etudiant.surname}
                  </h1>
                  {role === "admin" && (
                    <FormContainer table="student" type="update" data={etudiant} />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 text-slate-600">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 rounded-lg">
                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                    <span className="text-sm font-semibold text-indigo-900">Classe {etudiant.class.name}</span>
                  </div>

                  {etudiant.email && (
                    <div className="flex items-center gap-2 text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{etudiant.email}</span>
                    </div>
                  )}

                  {etudiant.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <span>{etudiant.phone}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-sm">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{new Intl.DateTimeFormat("fr-FR").format(etudiant.birthday)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STATISTICS CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-blue-100 rounded-xl">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-slate-600">Présence</span>
            </div>
            <Suspense fallback={<div className="text-2xl font-bold text-slate-900">--</div>}>
              <StudentAttendanceCard id={etudiant.id} />
            </Suspense>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-purple-100 rounded-xl">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-sm font-medium text-slate-600">Niveau</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{etudiant.class.name.charAt(0)}ème</div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-pink-100 rounded-xl">
                <svg className="w-5 h-5 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <span className="text-sm font-medium text-slate-600">Leçons</span>
            </div>
            <div className="text-2xl font-bold text-slate-900">{etudiant.class._count.lessons}</div>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-lg border border-slate-200/50 hover:shadow-xl transition-all">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2.5 bg-amber-100 rounded-xl">
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className="text-sm font-medium text-slate-600">Classe</span>
            </div>
            <div className="text-2xl font-bold text-slate-900 truncate">{etudiant.class.name}</div>
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT COLUMN - 2/3 */}
          <div className="lg:col-span-2 space-y-6">

            {/* SCHEDULE */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200/50 p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-slate-900">Emploi du temps</h2>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 h-[700px]">
                <BigCalendarContainer
                  type="classId"
                  id={etudiant.class.id}
                  title={`${etudiant.class.name}`}
                  showStats={true}
                />
              </div>
            </div>

            {/* STUDENT SECTIONS (Exams, Assignments, Results) */}
            <StudentSections
              exams={JSON.parse(JSON.stringify(exams))}
              assignments={JSON.parse(JSON.stringify(assignments))}
              results={JSON.parse(JSON.stringify(etudiant.results))}
            />
          </div>

          {/* RIGHT COLUMN - 1/3 */}
          <div className="space-y-6">

            {/* QUICK ACTIONS */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200/50 p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 bg-indigo-100 rounded-lg">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-slate-900">Actions rapides</h2>
              </div>

              <div className="space-y-2">
                <Link
                  href={`/list/lessons?classId=${etudiant.class.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-blue-50 to-cyan-50 hover:from-blue-100 hover:to-cyan-100 border border-blue-200/50 transition-all group"
                >
                  <div className="p-2 bg-blue-500 rounded-lg group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">Leçons de la classe</span>
                </Link>

                <Link
                  href={`/list/teachers?classId=${etudiant.class.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-purple-50 to-pink-50 hover:from-purple-100 hover:to-pink-100 border border-purple-200/50 transition-all group"
                >
                  <div className="p-2 bg-purple-500 rounded-lg group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">Enseignants</span>
                </Link>

                <Link
                  href={`/list/exams?classId=${etudiant.class.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-pink-50 to-rose-50 hover:from-pink-100 hover:to-rose-100 border border-pink-200/50 transition-all group"
                >
                  <div className="p-2 bg-pink-500 rounded-lg group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">Examens</span>
                </Link>

                <Link
                  href={`/list/assignments?classId=${etudiant.class.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-cyan-50 to-blue-50 hover:from-cyan-100 hover:to-blue-100 border border-cyan-200/50 transition-all group"
                >
                  <div className="p-2 bg-cyan-500 rounded-lg group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">Devoirs</span>
                </Link>

                <Link
                  href={`/list/results?studentId=${etudiant.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 border border-amber-200/50 transition-all group"
                >
                  <div className="p-2 bg-amber-500 rounded-lg group-hover:scale-110 transition-transform">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <span className="text-sm font-semibold text-slate-700">Résultats</span>
                </Link>
              </div>
            </div>

            {/* ANNOUNCEMENTS */}
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200/50 overflow-hidden">
              <Announcements />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageProfilEtudiant;
