import Announcements from "@/components/Announcements";
import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

const ParentProfilePage = async ({ params: { id } }: { params: { id: string } }) => {
  const parent = await prisma.parent.findUnique({
    where: { id },
    include: { students: { include: { class: true } } },
  });

  if (!parent) return notFound();

  return (
    <div className="flex-1 p-4 flex flex-col gap-6">
      {/* HERO SECTION WITH GRADIENT */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 p-8 shadow-2xl">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-white/40 to-white/20 rounded-full blur-lg group-hover:blur-xl transition-all"></div>
            <Image
              src={"/noAvatar.png"}
              alt={parent.name}
              width={160}
              height={160}
              className="relative w-32 h-32 md:w-40 md:h-40 rounded-full object-cover border-4 border-white/30 shadow-2xl ring-4 ring-white/20"
            />
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            <div className="inline-block px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-white/90 text-xs font-semibold mb-3 border border-white/30">
              👨‍👩‍👧‍👦 Profil Parent
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 drop-shadow-lg">
              {parent.name} {parent.surname}
            </h1>
            <p className="text-white/80 text-sm md:text-base font-medium">
              Parent de {parent.students.length} enfant{parent.students.length > 1 ? 's' : ''}
            </p>
          </div>

          {/* Quick Stats */}
          <div className="flex md:flex-col gap-3">
            <div className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border border-white/30 text-center min-w-[100px] hover:bg-white/30 transition-all hover:scale-105">
              <div className="text-2xl font-bold text-white">{parent.students.length}</div>
              <div className="text-xs text-white/80 font-medium">Enfants</div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* LEFT COLUMN - 2/3 */}
        <div className="xl:col-span-2 space-y-6">

          {/* CONTACT INFORMATION CARD */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 p-6 hover:shadow-xl transition-all">
            <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
              <span className="text-2xl">📞</span> Informations de Contact
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Email */}
              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 p-4 border border-blue-100 hover:border-blue-300 transition-all hover:shadow-md">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-400/20 to-indigo-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <div className="relative flex items-start gap-3">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg shadow-lg">
                    <Image src="/mail.png" alt="" width={20} height={20} className="w-5 h-5 brightness-0 invert" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-blue-900/60 uppercase tracking-wide mb-1">Email</p>
                    <p className="text-sm font-medium text-blue-900 truncate">{parent.email || "Non renseigné"}</p>
                  </div>
                </div>
              </div>

              {/* Phone */}
              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4 border border-emerald-100 hover:border-emerald-300 transition-all hover:shadow-md">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <div className="relative flex items-start gap-3">
                  <div className="p-2 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg shadow-lg">
                    <Image src="/phone.png" alt="" width={20} height={20} className="w-5 h-5 brightness-0 invert" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-emerald-900/60 uppercase tracking-wide mb-1">Téléphone</p>
                    <p className="text-sm font-medium text-emerald-900 truncate">{parent.phone || "Non renseigné"}</p>
                  </div>
                </div>
              </div>

              {/* Address */}
              <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 p-4 border border-amber-100 hover:border-amber-300 transition-all hover:shadow-md md:col-span-2">
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-amber-400/20 to-orange-400/20 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>
                <div className="relative flex items-start gap-3">
                  <div className="p-2 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg shadow-lg">
                    <Image src="/home.png" alt="" width={20} height={20} className="w-5 h-5 brightness-0 invert" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-amber-900/60 uppercase tracking-wide mb-1">Adresse</p>
                    <p className="text-sm font-medium text-amber-900">{parent.address || "Non renseignée"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CHILDREN LIST */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 p-6 hover:shadow-xl transition-all">
            <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
              <span className="text-2xl">👨‍👩‍👧‍👦</span> Enfants ({parent.students.length})
            </h2>

            {parent.students.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-sm">Aucun enfant enregistré</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {parent.students.map((student) => (
                  <Link
                    key={student.id}
                    href={`/list/students/${student.id}`}
                    className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-50 to-slate-100 p-4 border border-slate-200 hover:border-purple-300 transition-all hover:shadow-lg hover:scale-[1.02]"
                  >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-400/10 to-pink-400/10 rounded-full blur-2xl group-hover:scale-150 transition-transform"></div>

                    <div className="relative flex items-center gap-4">
                      {/* Student Avatar */}
                      <div className="relative">
                        <div className="absolute -inset-1 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full opacity-0 group-hover:opacity-100 blur transition-opacity"></div>
                        <Image
                          src="/noAvatar.png"
                          alt={student.name}
                          width={56}
                          height={56}
                          className="relative w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                        />
                      </div>

                      {/* Student Info */}
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900 truncate group-hover:text-purple-600 transition-colors">
                          {student.name} {student.surname}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 border border-purple-200">
                            {student.class?.name || 'Sans classe'}
                          </span>
                        </div>
                      </div>

                      {/* Arrow Icon */}
                      <div className="text-purple-400 group-hover:text-purple-600 group-hover:translate-x-1 transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN - 1/3 */}
        <div className="space-y-6">
          {/* QUICK ACTIONS */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 p-6 hover:shadow-xl transition-all">
            <h2 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4 flex items-center gap-2">
              <span className="text-2xl">⚡</span> Actions Rapides
            </h2>
            <div className="space-y-3">
              <Link
                href={`/list/students?parentId=${parent.id}`}
                className="group relative overflow-hidden flex items-center gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600 transition-all hover:shadow-lg hover:scale-[1.02]"
              >
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors"></div>
                <div className="relative p-2 bg-white/20 rounded-lg">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </div>
                <div className="relative flex-1">
                  <p className="font-semibold text-sm">Voir tous les élèves</p>
                  <p className="text-xs text-white/80">Filtré par ce parent</p>
                </div>
                <svg className="relative w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          {/* ANNOUNCEMENTS */}
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-slate-200/50 overflow-hidden hover:shadow-xl transition-all">
            <Announcements />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentProfilePage;


