"use client";

import { useEffect, useState } from "react";

const loadingMessages = [
  "Chargement du tableau de bord...",
  "Récupération des données...",
  "Construction de l'interface...",
  "Préparation des statistiques...",
  "Chargement des informations...",
  "Finalisation...",
];

export default function DashboardLoader() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="flex flex-col items-center gap-6">
        {/* Spinner */}
        <div className="relative">
          {/* Outer ring */}
          <div className="w-24 h-24 rounded-full border-4 border-primary-200 border-t-primary-600 animate-spin"></div>

          {/* Inner ring */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-4 border-purple-200 border-b-purple-600 animate-spin-reverse"></div>

          {/* Center dot */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-gradient-to-r from-primary-600 to-purple-600 animate-pulse"></div>
        </div>

        {/* Loading text */}
        <div className="text-center">
          <p className="text-lg font-semibold text-slate-700 animate-fade-in">
            {loadingMessages[messageIndex]}
          </p>
          <div className="flex gap-1 justify-center mt-3">
            <div className="w-2 h-2 rounded-full bg-primary-600 animate-bounce" style={{ animationDelay: "0ms" }}></div>
            <div className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: "150ms" }}></div>
            <div className="w-2 h-2 rounded-full bg-pink-600 animate-bounce" style={{ animationDelay: "300ms" }}></div>
          </div>
        </div>

        {/* School logo or name */}
        <div className="mt-4">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            GeoX School
          </h2>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin-reverse {
          from {
            transform: rotate(360deg);
          }
          to {
            transform: rotate(0deg);
          }
        }
        
        @keyframes fade-in {
          0%, 100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }
        
        .animate-spin-reverse {
          animation: spin-reverse 1.5s linear infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 1.6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
