"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

interface SortOption {
    label: string;
    value: string;
    field: string;
    order: "asc" | "desc";
}

interface SortDropdownProps {
    options: SortOption[];
}

const SortDropdown = ({ options }: SortDropdownProps) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isOpen, setIsOpen] = useState(false);

    const currentSort = searchParams.get("sort");
    const currentOrder = searchParams.get("order");

    const handleSort = (option: SortOption) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("sort", option.field);
        params.set("order", option.order);
        params.set("page", "1"); // Reset to first page
        router.push(`?${params.toString()}`);
        setIsOpen(false);
    };

    const clearSort = () => {
        const params = new URLSearchParams(searchParams.toString());
        params.delete("sort");
        params.delete("order");
        router.push(`?${params.toString()}`);
        setIsOpen(false);
    };

    const currentOption = options.find(
        (opt) => opt.field === currentSort && opt.order === currentOrder
    );

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 transition-all duration-200 hover:-translate-y-0.5 shadow-soft relative"
                title="Trier"
            >
                <Image src="/sort.png" alt="Trier" width={16} height={16} />
                {currentSort && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-primary-500 to-purple-600 rounded-full"></div>
                )}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-large border border-slate-200 z-50 overflow-hidden animate-scale-in">
                        <div className="p-3 bg-gradient-to-r from-primary-50 to-purple-50 border-b border-slate-200">
                            <h3 className="font-bold text-slate-800 text-sm">Trier par</h3>
                        </div>
                        <div className="max-h-80 overflow-y-auto">
                            {options.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSort(option)}
                                    className={`w-full px-4 py-3 text-left text-sm hover:bg-slate-50 transition-colors flex items-center justify-between ${currentOption?.value === option.value
                                            ? "bg-primary-50 text-primary-700 font-semibold"
                                            : "text-slate-700"
                                        }`}
                                >
                                    <span>{option.label}</span>
                                    {currentOption?.value === option.value && (
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path
                                                fillRule="evenodd"
                                                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                    )}
                                </button>
                            ))}
                        </div>
                        {currentSort && (
                            <div className="p-2 border-t border-slate-200">
                                <button
                                    onClick={clearSort}
                                    className="w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors font-semibold"
                                >
                                    Réinitialiser le tri
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default SortDropdown;
