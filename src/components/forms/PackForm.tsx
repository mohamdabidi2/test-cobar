"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import { packSchema, PackSchema } from "@/lib/formValidationSchemas";
import { createPack, updatePack } from "@/lib/sessionActions";
import { useFormState } from "react-dom";
import { Dispatch, SetStateAction, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

const PackForm = ({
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
    } = useForm<PackSchema>({
        resolver: zodResolver(packSchema),
    });

    const [state, formAction] = useFormState(
        type === "create" ? createPack : updatePack,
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
                `Le pack a été ${type === "create" ? "créé" : "modifié"} !`
            );
            setOpen(false);
            router.refresh();
        }
    }, [state, router, type, setOpen]);

    const { sessions, classes } = relatedData || {};

    return (
        <form className="form-card" onSubmit={onSubmit}>
            <h1 className="text-2xl font-semibold text-slate-900">
                {type === "create"
                    ? "Créer un nouveau pack"
                    : "Modifier le pack"}
            </h1>

            <div className="form-grid">
                <InputField
                    label="Nom du pack"
                    name="packName"
                    defaultValue={data?.packName}
                    register={register}
                    error={errors?.packName}
                    placeholder="Ex: Pack Standard"
                />
                <InputField
                    label="Montant (TND)"
                    name="amount"
                    type="number"
                    step="0.01"
                    defaultValue={data?.amount}
                    register={register}
                    error={errors?.amount}
                    placeholder="0.00"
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

            <div className="form-field">
                <label className="input-label">Description (optionnel)</label>
                <textarea
                    className="form-input"
                    rows={3}
                    {...register("description")}
                    defaultValue={data?.description}
                    placeholder="Description du pack..."
                />
                {errors.description?.message && (
                    <p className="text-xs font-medium text-red-500">
                        {errors.description.message.toString()}
                    </p>
                )}
            </div>

            <div className="form-field md:w-1/2">
                <label className="input-label">Session</label>
                <select
                    className="form-select"
                    {...register("sessionId")}
                    defaultValue={data?.sessionId || ""}
                >
                    <option value="">Sélectionner une session</option>
                    {sessions?.map((session: { id: number; name: string; status: string }) => (
                        <option value={session.id} key={session.id}>
                            {session.name} {session.status === "ACTIVE" ? "(Active)" : ""}
                        </option>
                    ))}
                </select>
                {errors.sessionId?.message && (
                    <p className="text-xs font-medium text-red-500">
                        {errors.sessionId.message.toString()}
                    </p>
                )}
            </div>

            <div className="form-field">
                <label className="input-label">Classes applicables (optionnel)</label>
                <select
                    multiple
                    className="form-select h-36"
                    {...register("classIds")}
                    defaultValue={data?.classes?.map((c: any) => c.id) || []}
                >
                    {classes?.map((classItem: { id: number; name: string }) => (
                        <option value={classItem.id} key={classItem.id}>
                            {classItem.name}
                        </option>
                    ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                    Maintenez Ctrl (ou Cmd) pour sélectionner plusieurs classes
                </p>
                {errors.classIds?.message && (
                    <p className="text-xs font-medium text-red-500">
                        {(errors.classIds as any).message.toString()}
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

export default PackForm;
