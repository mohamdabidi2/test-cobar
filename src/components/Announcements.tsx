import prisma from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";

const Announcements = async () => {
  const { userId, sessionClaims } = auth();
  const role = (sessionClaims?.metadata as { role?: string })?.role;

  const roleConditions = {
    teacher: { lessons: { some: { teacherId: userId! } } },
    student: { students: { some: { id: userId! } } },
    parent: { students: { some: { parentId: userId! } } },
  };

  const data = await prisma.announcement.findMany({
    take: 3,
    orderBy: { date: "desc" },
    where: {
      ...(role !== "admin" && {
        OR: [
          { classId: null },
          { class: roleConditions[role as keyof typeof roleConditions] || {} },
        ],
      }),
    },
  });

  const gradients = [
    "from-blue-500 to-cyan-500",
    "from-purple-500 to-pink-500",
    "from-orange-500 to-yellow-500",
  ];

  const icons = ["📢", "📌", "⭐"];

  return (
    <div className="">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
          Annonces
        </h1>
        <button className="text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors">
          Voir tout →
        </button>
      </div>
      <div className="flex flex-col gap-3">
        {data.length === 0 && (
          <div className="text-center py-8 text-slate-400">
            <p className="text-sm">Aucune annonce pour le moment</p>
          </div>
        )}
        {data.map((announcement, index) => (
          <div
            key={announcement.id}
            className={`group relative rounded-xl bg-gradient-to-br ${gradients[index]} p-4 shadow-soft hover:shadow-medium transition-all duration-300 hover:-translate-y-1 overflow-hidden`}
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0" style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
                backgroundSize: '16px 16px'
              }}></div>
            </div>

            {/* Content */}
            <div className="relative z-10">
              <div className="flex items-start justify-between gap-3 mb-2">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-2xl group-hover:scale-110 transition-transform duration-200">
                    {icons[index]}
                  </span>
                  <h2 className="font-bold text-white text-sm line-clamp-1">
                    {announcement.title}
                  </h2>
                </div>
                <span className="text-xs text-white/90 bg-white/20 backdrop-blur-sm rounded-lg px-2 py-1 font-semibold whitespace-nowrap">
                  {new Intl.DateTimeFormat("fr-FR", {
                    day: 'numeric',
                    month: 'short'
                  }).format(announcement.date)}
                </span>
              </div>
              <p className="text-sm text-white/90 line-clamp-2 leading-relaxed">
                {announcement.description}
              </p>
            </div>

            {/* Hover Glow Effect */}
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Announcements;
