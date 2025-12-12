"use client";

import { useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { getRoleRedirect } from "@/lib/getRoleRedirect";

// Menu en français
const menuItems = [
  {
    title: "MENU",
    items: [
      {
        icon: "/home.png",
        label: "Accueil",
        href: "/", // Will be replaced with role-specific URL in component
        visible: ["admin", "teacher", "student", "parent", "director", "finance", "administration", "administrateur"],
      },
      {
        icon: "/teacher.png",
        label: "Enseignants",
        href: "/list/teachers",
        visible: ["admin", "parent", "student", "teacher", "director", "administration", "administrateur"],
      },
      {
        icon: "/student.png",
        label: "Élèves",
        href: "/list/students",
        visible: ["admin", "teacher", "director", "administration", "administrateur"],
      },
      {
        icon: "/parent.png",
        label: "Parents",
        href: "/list/parents",
        visible: ["admin", "teacher", "director", "administration", "administrateur"],
      },
      {
        icon: "/subject.png",
        label: "Matières",
        href: "/list/subjects",
        visible: ["admin", "director"],
      },
      {
        icon: "/class.png",
        label: "Classes",
        href: "/list/classes",
        visible: ["admin", "teacher", "director", "administration", "administrateur"],
      },
      {
        icon: "/setting.png",
        label: "Équipe Administration",
        href: "/gestion/admin-team",
        visible: ["admin", "director"],
      },
      {
        icon: "/lesson.png",
        label: "Leçons",
        href: "/list/lessons",
        visible: ["admin", "teacher", "director"],
      },
      {
        icon: "/exam.png",
        label: "Examens",
        href: "/list/exams",
        visible: ["admin", "parent", "student", "teacher", "director"],
      },
      {
        icon: "/assignment.png",
        label: "Devoirs à la maison",
        href: "/list/assignments",
        visible: ["admin", "parent", "student", "teacher", "director"],
      },
      {
        icon: "/result.png",
        label: "Résultats",
        href: "/list/results",
        visible: ["admin", "parent", "student", "teacher", "director"],
      },
      {
        icon: "/attendance.png",
        label: "Présence",
        href: "/list/attendance",
        visible: ["admin", "teacher", "director"],
      },
      {
        icon: "/calendar.png",
        label: "Événements",
        href: "/list/events",
        visible: ["admin", "parent", "student", "teacher", "director", "finance"],
      },
      {
        icon: "/message.png",
        label: "Messages",
        href: "/list/messages",
        visible: ["admin", "parent", "student", "teacher", "director", "finance", "administration", "administrateur"],
      },
      {
        icon: "/announcement.png",
        label: "Annonces",
        href: "/list/announcements",
        visible: ["admin", "parent", "student", "teacher", "director", "finance", "administration", "administrateur"],
      },
      {
        icon: "/finance.png",
        label: "Paiements",
        href: "/list/payments",
        visible: ["admin", "finance", "director", "administrateur"],
      },
      {
        icon: "/finance.png",
        label: "Dépenses",
        href: "/list/depenses",
        visible: ["admin", "finance", "directeur", "administrateur", "administration"],
      },
      {
        icon: "/calendar.png",
        label: "Sessions",
        href: "/list/sessions",
        visible: ["admin", "directeur", "administrateur"],
      },
      {
        icon: "/finance.png",
        label: "Packs",
        href: "/list/packs",
        visible: ["admin", "directeur", "administrateur", "finance"],
      },
      {
        icon: "/attendance.png",
        label: "Absences Enseignants",
        href: "/list/absences",
        visible: ["admin", "teacher", "director", "administrateur", "administration"],
      },
    ],
  },
  {
    title: "ADMIN",
    items: [
      {
        icon: "/setting.png",
        label: "Validation Dépenses",
        href: "/admin/validation",
        visible: ["admin", "director", "administrateur"],
      },
    ],
  },
];

const Menu = () => {
  const { user } = useUser();
  const pathname = usePathname();
  const role = user?.publicMetadata?.role as string || "";
  console.log('[Menu] User role detected:', role);
  console.log('[Menu] User metadata:', user?.publicMetadata);

  // Get role-specific home URL
  const homeUrl = getRoleRedirect(role);

  // Aplatir tous les items en une seule section, puis regrouper par contexte et rendre collapsible
  const flat = menuItems.flatMap((s) => s.items.map(item => {
    // Replace "/" href with role-specific home URL
    if (item.href === "/") {
      return { ...item, href: homeUrl };
    }
    return item;
  }));

  const labelToGroup: Record<string, string> = {
    "Accueil": "Général",
    "Enseignants": "Gestion",
    "Élèves": "Gestion",
    "Parents": "Gestion",
    "Matières": "Gestion",
    "Classes": "Gestion",
    "Équipe Finance": "Gestion",
    "Équipe Administration": "Gestion",
    "Leçons": "Pédagogie",
    "Examens": "Pédagogie",
    "Devoirs à la maison": "Pédagogie",
    "Résultats": "Pédagogie",
    "Présence": "Pédagogie",
    "Événements": "Pédagogie",
    "Messages": "Communication",
    "Annonces": "Communication",
    "Paiements": "Finance",
    "Dépenses": "Finance",
    "Sessions": "Gestion",
    "Packs": "Finance",
    "Absences Enseignants": "Administration",
    "Validation Dépenses": "Administration",
    "Profil": "Autre",
    "Paramètres": "Autre",
    "Déconnexion": "Autre",
  };

  const groupsOrder = ["Général", "Gestion", "Pédagogie", "Communication", "Finance", "Administration", "Autre"];
  const grouped: Record<string, typeof flat> = {} as any;
  flat.forEach((it) => {
    if (!it.visible.includes(role)) return;
    const g = labelToGroup[it.label] || "Autre";
    (grouped[g] ||= []).push(it);
  });

  const groupIcons: Record<string, string> = {
    "Général": "🏠",
    "Gestion": "⚙️",
    "Pédagogie": "📚",
    "Communication": "💬",
    "Finance": "💰",
    "Administration": "📋",
    "Autre": "📌",
  };

  return (
    <div className="mt-4 text-sm">
      <details className="flex flex-col gap-3" open>
        <summary className="hidden lg:block text-primary-600 font-bold tracking-wider my-3 cursor-pointer select-none font-display text-xs">
          NAVIGATION
        </summary>
        {groupsOrder.map((g) => (
          grouped[g] && grouped[g].length ? (
            <details key={g} className="ml-0 rounded-xl border border-slate-200 overflow-hidden shadow-soft hover:shadow-medium transition-all duration-200 bg-white" open>
              <summary className="hidden lg:flex items-center justify-between text-slate-700 font-semibold px-4 py-3 bg-gradient-to-r from-slate-50 to-white hover:from-primary-50 hover:to-white cursor-pointer select-none transition-all duration-200 group">
                <div className="flex items-center gap-2">
                  <span className="text-lg group-hover:scale-110 transition-transform duration-200">{groupIcons[g]}</span>
                  <span className="font-display">{g}</span>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-60 group-hover:opacity-100 transition-all duration-200">
                  <path d="M8 10l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <div className="flex flex-col gap-1 p-2">
                {grouped[g].map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      href={item.href}
                      key={item.label}
                      className={`flex items-center justify-start gap-3 py-3 px-3 rounded-lg transition-all duration-200 group/item ${isActive
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-colored-md'
                        : 'text-slate-600 hover:bg-gradient-to-r hover:from-primary-50 hover:to-primary-100 hover:text-primary-700'
                        }`}
                    >
                      <div className={`relative transition-transform duration-200 ${isActive ? '' : 'group-hover/item:scale-110 group-hover/item:rotate-3'}`}>
                        <Image src={item.icon} alt="" width={20} height={20} className={isActive ? 'brightness-0 invert' : ''} />
                      </div>
                      <span className={`truncate font-medium ${isActive ? 'font-semibold' : ''}`}>{item.label}</span>
                      {isActive && (
                        <div className="ml-auto w-2 h-2 rounded-full bg-white animate-pulse-soft"></div>
                      )}
                    </Link>
                  );
                })}
              </div>
            </details>
          ) : null
        ))}
      </details>
    </div>
  );
};

export default Menu;
