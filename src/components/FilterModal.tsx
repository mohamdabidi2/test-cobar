"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

interface FilterOption {
    label: string;
    field: string;
    type: "select" | "text" | "date";
    options?: { label: string; value: string }[];
}

interface FilterModalProps {
    filters: FilterOption[];
}

const FilterModal = ({ filters }: FilterModalProps) => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isOpen, setIsOpen] = useState(false);
    const [filterValues, setFilterValues] = useState<Record<string, string>>({});

    // Initialize filter values from URL params
    useState(() => {
        const values: Record<string, string> = {};
        filters.forEach((filter) => {
            const paramValue = searchParams.get(filter.field);
            if (paramValue) {
                values[filter.field] = paramValue;
            }
        });
        setFilterValues(values);
    });

    const handleFilterChange = (field: string, value: string) => {
        setFilterValues((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const applyFilters = () => {
        const params = new URLSearchParams(searchParams.toString());

        // Remove all existing filter params
        filters.forEach((filter) => {
            params.delete(filter.field);
        });

        // Add new filter values
        Object.entries(filterValues).forEach(([field, value]) => {
            if (value) {
                params.set(field, value);
            }
        });

        params.set("page", "1"); // Reset to first page
        router.push(`?${params.toString()}`);
        setIsOpen(false);
    };

    const clearFilters = () => {
        const params = new URLSearchParams(searchParams.toString());
        filters.forEach((filter) => {
            params.delete(filter.field);
        });
        setFilterValues({});
        router.push(`?${params.toString()}`);
        setIsOpen(false);
    };

    const activeFilterCount = Object.values(filterValues).filter(Boolean).length;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 hover:from-slate-200 hover:to-slate-300 transition-all duration-200 hover:-translate-y-0.5 shadow-soft relative"
                title="Filtrer"
            >
                <Image src="/filter.png" alt="Filtrer" width={16} height={16} />
                {activeFilterCount > 0 && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-primary-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {activeFilterCount}
                    </div>
                )}
            </button>

            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-40"
                        onClick={() => setIsOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-large border border-slate-200 z-50 overflow-hidden animate-scale-in">
                        <div className="p-4 bg-gradient-to-r from-primary-50 to-purple-50 border-b border-slate-200">
                            <h3 className="font-bold text-slate-800">Filtrer les résultats</h3>
                            <p className="text-xs text-slate-600 mt-1">
                                {activeFilterCount > 0
                                    ? `${activeFilterCount} filtre${activeFilterCount > 1 ? "s" : ""} actif${activeFilterCount > 1 ? "s" : ""}`
                                    : "Aucun filtre actif"}
                            </p>
                        </div>

                        <div className="p-4 max-h-96 overflow-y-auto space-y-4">
                            {filters.map((filter) => (
                                <div key={filter.field}>
                                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                                        {filter.label}
                                    </label>
                                    {filter.type === "select" && filter.options ? (
                                        <select
                                            value={filterValues[filter.field] || ""}
                                            onChange={(e) =>
                                                handleFilterChange(filter.field, e.target.value)
                                            }
                                            className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        >
                                            <option value="">Tous</option>
                                            {filter.options.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    ) : filter.type === "text" ? (
                                        <input
                                            type="text"
                                            value={filterValues[filter.field] || ""}
                                            onChange={(e) =>
                                                handleFilterChange(filter.field, e.target.value)
                                            }
                                            placeholder={`Rechercher par ${filter.label.toLowerCase()}`}
                                            className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        />
                                    ) : (
                                        <input
                                            type="date"
                                            value={filterValues[filter.field] || ""}
                                            onChange={(e) =>
                                                handleFilterChange(filter.field, e.target.value)
                                            }
                                            className="w-full px-3 py-2 border-2 border-slate-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-200 outline-none transition-all"
                                        />
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="p-4 border-t border-slate-200 flex gap-2">
                            <button
                                onClick={clearFilters}
                                className="flex-1 px-4 py-2 border-2 border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 transition-all"
                            >
                                Réinitialiser
                            </button>
                            <button
                                onClick={applyFilters}
                                className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-500 to-purple-600 text-white rounded-xl font-bold shadow-medium hover:shadow-large transition-all hover:-translate-y-0.5"
                            >
                                Appliquer
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default FilterModal;
