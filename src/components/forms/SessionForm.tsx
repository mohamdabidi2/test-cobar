"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { sessionSchema, SessionSchema } from "@/lib/formValidationSchemas";
import { createSession, updateSession } from "@/lib/sessionActions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const SessionForm = ({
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
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SessionSchema>({
        resolver: zodResolver(sessionSchema),
    });

    const [state, formAction] = useFormState(
        type === "create" ? createSession : updateSession,
        {
            success: false,
            error: false,
        }
    );

    const onSubmit = handleSubmit((data) => {
        formAction(data);
    });

    const router = useRouter();

    useEffect(() => {
        if (state.success) {
            toast(
                `La session a été ${type === "create" ? "créée" : "modifiée"} !`
            );
            setOpen(false);
            router.refresh();
        }
    }, [state, router, type, setOpen]);

    return (
        <form className="form-card" onSubmit={onSubmit}>
            <h1 className="text-2xl font-semibold text-slate-900">
                {type === "create"
                    ? "Créer une nouvelle session"
                    : "Modifier la session"}
            </h1>

            <div className="form-grid">
                <InputField
                    label="Nom de la session"
                    name="name"
                    defaultValue={data?.name}
                    register={register}
                    error={errors?.name}
                    placeholder="Ex: 2024-2025"
                />
                {data && (
                    <InputField
                        label="Id"
                        name="id"
                        defaultValue={data?.id}
                        register={register}
                        error={errors?.id}
                        hidden
                    />
                )}
            </div>

            <div className="form-grid">
                <InputField
                    label="Date de début"
                    name="startDate"
                    type="date"
                    defaultValue={
                        data?.startDate
                            ? new Date(data.startDate).toISOString().split("T")[0]
                            : undefined
                    }
                    register={register}
                    error={errors?.startDate}
                />
                <InputField
                    label="Date de fin"
                    name="endDate"
                    type="date"
                    defaultValue={
                        data?.endDate
                            ? new Date(data.endDate).toISOString().split("T")[0]
                            : undefined
                    }
                    register={register}
                    error={errors?.endDate}
                />
            </div>

            <div className="form-field md:w-1/3">
                <label className="input-label">Statut</label>
                <select
                    className="form-select"
                    {...register("status")}
                    defaultValue={data?.status || "INACTIVE"}
                >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>
                {errors.status?.message && (
                    <p className="text-xs font-medium text-red-500">
                        {errors.status.message.toString()}
                    </p>
                )}
            </div>

            {state.error && (
                <span className="form-status">
                    {typeof (state as any).message === 'string' && (state as any).message
                        ? (state as any).message
                        : "Une erreur est survenue !"}
                </span>
            )}
            <button type="submit" className="form-primary-btn">
                {type === "create" ? "Créer" : "Modifier"}
            </button>
        </form>
    );
};

export default SessionForm;
