"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useFormState } from "react-dom";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { createSalaryPayment, updateSalaryPayment } from "@/lib/actions";
import { salaryPaymentSchema, type SalaryPaymentSchema } from "@/lib/formValidationSchemas";

const SalaryForm = ({
  type,
  data,
  setOpen,
  relatedData,
}: {
  type: "create" | "update";
  data?: any;
  setOpen: Dispatch<SetStateAction<boolean>>;
  relatedData?: any;
}) => {
  const [employeeType, setEmployeeType] = useState<"teacher" | "staff">(
    data?.teacherId ? "teacher" : "staff"
  );

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SalaryPaymentSchema>({
    resolver: zodResolver(salaryPaymentSchema),
  });

  const [state, formAction] = useFormState(
    type === "create" ? createSalaryPayment : updateSalaryPayment,
    { success: false, error: false } as any
  );

  const onSubmit = handleSubmit((payload) => {
    formAction({ ...payload, id: data?.id });
  });

  const router = useRouter();

  useEffect(() => {
    if ((state as any).success) {
      toast(`Salaire ${type === "create" ? "enregistré" : "modifié"} !`);
      setOpen(false);
      router.refresh();
    }
  }, [state, router, type, setOpen]);

  const { teachers = [], staff = [] } = relatedData || {};

  const formatDateLocal = (v: any) => {
    if (!v) return undefined;
    const d = typeof v === 'string' ? new Date(v) : v;
    if (isNaN(d.getTime())) return undefined;
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  };

  // Clear the other field when switching employee type
  const handleEmployeeTypeChange = (newType: "teacher" | "staff") => {
    setEmployeeType(newType);
    if (newType === "teacher") {
      setValue("staffId" as any, undefined);
    } else {
      setValue("teacherId" as any, "");
    }
  };

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit}>
      <h1 className="text-xl font-semibold">
        {type === "create" ? "Enregistrer un salaire" : "Modifier le salaire"}
      </h1>

      <div className="flex justify-between flex-wrap gap-4">
        {/* Employee Type Selection */}
        <div className="flex flex-col gap-2 w-full">
          <label className="text-xs text-gray-500">Type d&apos;employé</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="teacher"
                checked={employeeType === "teacher"}
                onChange={() => handleEmployeeTypeChange("teacher")}
                className="w-4 h-4"
              />
              <span className="text-sm">Enseignant</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="staff"
                checked={employeeType === "staff"}
                onChange={() => handleEmployeeTypeChange("staff")}
                className="w-4 h-4"
              />
              <span className="text-sm">Personnel (Finance, Administration, etc.)</span>
            </label>
          </div>
        </div>

        {/* Teacher Selection */}
        {employeeType === "teacher" && (
          <div className="flex flex-col gap-2 w-full md:w-1/2">
            <label className="text-xs text-gray-500">Enseignant *</label>
            <select
              className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
              {...register("teacherId" as any)}
              defaultValue={data?.teacherId || ""}
            >
              <option value="">Sélectionner un enseignant</option>
              {teachers.map((t: any) => (
                <option value={t.id} key={t.id}>
                  {t.name} {t.surname}
                  {t.isStaff && " (Staff)"}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Staff Selection */}
        {employeeType === "staff" && (
          <div className="flex flex-col gap-2 w-full md:w-1/2">
            <label className="text-xs text-gray-500">Personnel *</label>
            <select
              className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
              {...register("staffId" as any)}
              defaultValue={data?.staffId || ""}
            >
              <option value="">Sélectionner un membre du personnel</option>
              {staff.map((s: any) => (
                <option value={s.id} key={s.id}>
                  {s.name} {s.surname} - {s.role}
                </option>
              ))}
            </select>
          </div>
        )}

        <InputField
          label="Montant (TND)"
          name="amount"
          defaultValue={data?.amount}
          register={register as any}
          error={errors.amount}
          type="number"
        />

        <div className="flex flex-col gap-2 w-full md:w-1/4">
          <label className="text-xs text-gray-500">Date (optionnel)</label>
          <input
            type="date"
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
            {...register("date" as any)}
            defaultValue={formatDateLocal(data?.date)}
          />
        </div>

        {data && (
          <InputField
            label="Id"
            name="id"
            defaultValue={data?.id}
            register={register as any}
            error={undefined}
            hidden
          />
        )}

        <div className="flex flex-col gap-2 w-full">
          <label className="text-xs text-gray-500">Note (optionnel)</label>
          <textarea
            className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full min-h-28"
            {...register("note" as any)}
            defaultValue={data?.note || ""}
            placeholder="Ajouter une note concernant ce paiement de salaire..."
          />
        </div>
      </div>

      {(state as any).error && (
        <div className="text-red-500 text-sm">
          {(state as any).message || "Une erreur s'est produite"}
        </div>
      )}

      <button className="bg-gradient-to-r from-blue-600 to-blue-500 text-white p-3 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 font-semibold">
        {type === "create" ? "💾 Enregistrer" : "✏️ Modifier"}
      </button>
    </form>
  );
};

export default SalaryForm;
