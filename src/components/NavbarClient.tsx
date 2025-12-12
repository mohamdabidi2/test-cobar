"use client";

import { UserButton, useUser } from "@clerk/nextjs";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import RealtimeMessaging from "./RealtimeMessaging";
import NotificationBell from "./NotificationBell";

const NavbarClient = () => {
  const { user } = useUser();
  const [isMessagingOpen, setIsMessagingOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Role display mapping
  const getRoleDisplayName = (role: string) => {
    const roleMap: { [key: string]: string } = {
      'admin': 'Administrateur',
      'teacher': 'Enseignant',
      'student': 'Étudiant',
      'parent': 'Parent',
      'administration': 'Administration',
      'finance': 'Finance',
      'director': 'Directeur',
      'school-manager': 'Gestionnaire École'
    };
    return roleMap[role] || role;
  };

  // Role gradient mapping
  const getRoleGradient = (role: string) => {
    const gradientMap: { [key: string]: string } = {
      'admin': 'from-red-500 to-pink-600',
      'teacher': 'from-blue-500 to-cyan-600',
      'student': 'from-green-500 to-emerald-600',
      'parent': 'from-purple-500 to-pink-600',
      'administration': 'from-yellow-500 to-orange-600',
      'finance': 'from-indigo-500 to-purple-600',
      'director': 'from-pink-500 to-rose-600',
      'school-manager': 'from-emerald-500 to-teal-600'
    };
    return gradientMap[role] || 'from-gray-500 to-gray-600';
  };

  const userRole = user?.publicMetadata?.role as string || '';

  if (!mounted) return null;

  return (
    <>
      <div className="flex items-center justify-between p-4 lg:p-5 bg-white/80 backdrop-blur-md border-b border-slate-200/50 shadow-soft sticky top-0 z-30">
        {/* LEFT SECTION - Welcome Message */}
        <div className="hidden lg:flex flex-col">
          <h2 className="text-lg font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            Bonjour, {user?.firstName || 'Utilisateur'} 👋
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            {currentTime.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* MOBILE - Just show time */}
        <div className="lg:hidden flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse-soft"></div>
          <span className="text-xs font-semibold text-slate-600">
            {currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* RIGHT SECTION - User Profile */}
        <div className="flex items-center gap-3 lg:gap-4">
          {/* Messages */}
          <Link
            href="/list/messages"
            className="relative p-2 rounded-xl hover:bg-primary-50 transition-all duration-200 group"
          >
            <svg className="w-5 h-5 text-slate-600 group-hover:text-primary-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <div className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></div>
          </Link>

          {/* Notifications */}
          <NotificationBell />

          {/* User Profile Section - Desktop */}
          <div className="hidden lg:flex items-center gap-3 pl-3 border-l border-slate-200">
            <div className="flex flex-col items-end">
              <span className="text-sm font-semibold text-slate-800">{user?.fullName || 'Utilisateur'}</span>
              <div className={`text-xs px-3 py-1 rounded-full bg-gradient-to-r ${getRoleGradient(userRole)} text-white font-semibold shadow-colored-sm`}>
                {getRoleDisplayName(userRole)}
              </div>
            </div>

            {/* Clerk UserButton */}
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-primary-500 to-purple-500 rounded-full blur-md opacity-0 group-hover:opacity-30 transition-opacity duration-300"></div>
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "w-10 h-10 ring-2 ring-primary-200 hover:ring-primary-400 transition-all duration-200",
                    userButtonPopoverCard: "shadow-large border border-slate-200 rounded-2xl",
                    userButtonPopoverActionButton: "hover:bg-primary-50 rounded-xl transition-all",
                    userButtonPopoverFooter: "hidden"
                  }
                }}
              />
            </div>
          </div>

          {/* User Profile Section - Mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <UserButton
              appearance={{
                elements: {
                  avatarBox: "w-9 h-9 ring-2 ring-primary-200",
                  userButtonPopoverCard: "shadow-large border border-slate-200",
                  userButtonPopoverActionButton: "hover:bg-primary-50",
                  userButtonPopoverFooter: "hidden"
                }
              }}
            />
          </div>
        </div>
      </div>

      {/* Real-time Messaging Modal */}
      <RealtimeMessaging
        isOpen={isMessagingOpen}
        onClose={() => setIsMessagingOpen(false)}
      />
    </>
  );
};

export default NavbarClient;
