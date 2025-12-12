import prisma from "@/lib/prisma";
import Image from "next/image";

const labels: Record<"admin" | "teacher" | "student" | "parent" | "class" | "subject", string> = {
  admin: "Administrateurs",
  teacher: "Enseignants",
  student: "Étudiants",
  parent: "Parents",
  class: "Classes",
  subject: "Matières",
};

const gradients: Record<"admin" | "teacher" | "student" | "parent" | "class" | "subject", string> = {
  admin: "from-purple-500 via-purple-600 to-indigo-600",
  teacher: "from-blue-500 via-cyan-500 to-teal-500",
  student: "from-pink-500 via-rose-500 to-red-500",
  parent: "from-amber-500 via-orange-500 to-yellow-500",
  class: "from-green-500 via-emerald-500 to-teal-500",
  subject: "from-indigo-500 via-blue-500 to-cyan-500",
};

const icons: Record<"admin" | "teacher" | "student" | "parent" | "class" | "subject", string> = {
  admin: "👥",
  teacher: "👨‍🏫",
  student: "🎓",
  parent: "👪",
  class: "📚",
  subject: "📖",
};

const UserCard = async ({
  type,
}: {
  type: "admin" | "teacher" | "student" | "parent" | "class" | "subject";
}) => {
  const modelMap: Record<typeof type, any> = {
    admin: prisma.admin,
    teacher: prisma.teacher,
    student: prisma.student,
    parent: prisma.parent,
    class: prisma.class,
    subject: prisma.subject,
  };

  const data = await modelMap[type].count();

  return (
    <div className={`group relative rounded-2xl bg-gradient-to-br ${gradients[type]} p-6 flex-1 min-w-[160px] shadow-medium hover-lift overflow-hidden transition-all duration-300`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
          backgroundSize: '24px 24px'
        }}></div>
      </div>

      {/* Content */}
      <div className="relative z-10">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <span className="text-3xl animate-float">{icons[type]}</span>
          </div>
          <div className="bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
            <span className="text-xs font-bold text-white tracking-wide">2024/25</span>
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white font-display drop-shadow-lg">
            {data}
          </h1>
          <h2 className="text-sm font-semibold text-white/90 uppercase tracking-wide">
            {labels[type]}
          </h2>
        </div>
      </div>

      {/* Hover Glow Effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent"></div>
      </div>
    </div>
  );
};

export default UserCard;
