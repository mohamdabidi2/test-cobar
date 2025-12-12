"use client";

import { useState, useEffect } from 'react';
import { useUser } from "@clerk/nextjs";
import Menu from "@/components/Menu";
import NavbarClient from "@/components/NavbarClient";
import Image from "next/image";
import Link from "next/link";
import { getRoleRedirect } from "@/lib/getRoleRedirect";
import { pushManager } from "@/lib/pushNotificationManager";


// Mobile-first responsive layout with modern design
export default function DispositionTableauDeBord({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useUser();
  const role = user?.publicMetadata?.role as string || "";
  const homeUrl = getRoleRedirect(role) || "/";

  useEffect(() => {
    pushManager.initialize();
  }, []);

  return (
    <div className="h-screen flex flex-col lg:flex-row bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      {/* MOBILE HEADER */}
      <div className="lg:hidden bg-white/80 backdrop-blur-md border-b border-slate-200/50 px-4 py-3 flex items-center justify-between shadow-soft sticky top-0 z-40">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-xl hover:bg-primary-50 transition-all duration-200 hover:scale-105"
        >
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <Link href={homeUrl} className="flex items-center gap-2 group">
          <div className="relative">
            <Image src="/logo.png" alt="logo" width={32} height={32} className="group-hover:scale-110 transition-transform duration-200" />
            <div className="absolute inset-0 bg-primary-500/20 rounded-full blur-xl group-hover:bg-primary-500/30 transition-all duration-200"></div>
          </div>
          <span className="font-bold text-lg font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            GEOX School
          </span>
        </Link>
        <div className="w-10"></div> {/* Spacer for centering */}
      </div>

      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 animate-fade-in">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          ></div>
          <div className="relative bg-white h-full w-80 max-w-[85vw] shadow-large flex flex-col animate-slide-right">
            <div className="p-4 border-b border-slate-200 bg-gradient-to-r from-primary-50 to-purple-50">
              <div className="flex items-center justify-between">
                <Link href={homeUrl} className="flex items-center gap-2 group">
                  <div className="relative">
                    <Image src="/logo.png" alt="logo" width={36} height={36} className="group-hover:scale-110 transition-transform duration-200" />
                    <div className="absolute inset-0 bg-primary-500/20 rounded-full blur-xl"></div>
                  </div>
                  <span className="font-bold font-display text-lg bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
                    GEOX School
                  </span>
                </Link>
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="p-2 rounded-xl hover:bg-white/80 transition-all duration-200"
                >
                  <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <Menu />
            </div>
          </div>
        </div>
      )}

      {/* DESKTOP SIDEBAR */}
      <div className="hidden lg:flex w-64 xl:w-72 p-4 bg-white/80 backdrop-blur-md border-r border-slate-200/50 flex-col shadow-soft relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50/50 via-purple-50/30 to-blue-50/50 -z-10"></div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-200/20 to-purple-200/20 rounded-full blur-3xl -z-10"></div>

        <Link
          href={homeUrl}
          className="flex items-center gap-3 mb-6 group relative"
        >
          <div className="relative">
            <Image src="/logo.png" alt="logo" width={40} height={40} className="group-hover:scale-110 transition-transform duration-300 relative z-10" />
            <div className="absolute inset-0 bg-primary-500/30 rounded-full blur-xl group-hover:bg-primary-500/50 transition-all duration-300"></div>
          </div>
          <span className="font-bold text-xl font-display bg-gradient-to-r from-primary-600 via-purple-600 to-blue-600 bg-clip-text text-transparent group-hover:scale-105 transition-transform duration-200">
            GEOX School
          </span>
        </Link>
        <div className="flex-1 overflow-y-auto">
          <Menu />
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30 pointer-events-none">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(99, 102, 241, 0.1) 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}></div>
        </div>

        <NavbarClient />
        <div className="flex-1 overflow-auto p-4 lg:p-6 relative z-10">
          {children}
        </div>
      </div>
    </div>
  );
}
