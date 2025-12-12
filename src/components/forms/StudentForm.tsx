"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import InputField from "../InputField";
import Image from "next/image";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import {
  studentSchema,
  StudentSchema,
} from "@/lib/formValidationSchemas";
import { useFormState } from "react-dom";
import {
  createStudent,
  updateStudent,
} from "@/lib/actions";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { CldUploadWidget } from "next-cloudinary";

const StudentForm = ({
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
    watch,
    setValue,
    formState: { errors },
  } = useForm<StudentSchema>({
    resolver: zodResolver(studentSchema),
  });

  const [img, setImg] = useState<any>();

  const [state, formAction] = useFormState(
    type === "create" ? createStudent : updateStudent,
    {
      success: false,
      error: false,
    }
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Collect checked session IDs
    const sessionCheckboxes = document.querySelectorAll('input[name="sessionIds"]:checked');
    const sessionIds = Array.from(sessionCheckboxes).map((cb: any) => parseInt(cb.value));

    // Collect checked pack IDs  
    const packCheckboxes = document.querySelectorAll('input[name="packIds"]:checked');
    const packIds = Array.from(packCheckboxes).map((cb: any) => parseInt(cb.value));

    // Validate that at least one session is selected
    if (sessionIds.length === 0) {
      alert('Veuillez sélectionner au moins une session');
      return;
    }

    // Get form data
    const formData = new FormData(e.target as HTMLFormElement);
    const data: any = {};
    formData.forEach((value, key) => {
      if (key !== 'sessionIds' && key !== 'packIds') {
        data[key] = value;
      }
    });

    // Convert numeric fields
    if (data.gradeId) data.gradeId = parseInt(data.gradeId as string);
    if (data.classId) data.classId = parseInt(data.classId as string);

    // Convert date field - handle empty birthday
    if (data.birthday && data.birthday !== '') {
      data.birthday = new Date(data.birthday as string);
    }

    // Fix img value - avoid $undefined serialization
    const imgValue = img?.secure_url ? img.secure_url : "";

    console.log('Submitting:', { ...data, sessionIds, packIds, img: imgValue });

    formAction({
      ...data,
      img: imgValue,
      sessionIds,
      packIds: packIds.length > 0 ? packIds : undefined,
    });
  };

  const router = useRouter();

  useEffect(() => {
    if (state.success) {
      toast(
        `L'élève a été ${type === "create" ? "créé" : "modifié"} !`
      );
      setOpen(false);
      router.refresh();
    }
  }, [state, router, type, setOpen]);

  const { grades, classes, parents, sessions } = relatedData;
  const selectedGradeId = watch("gradeId");

  return (
    <form className="form-card" onSubmit={onSubmit}>
      <h1 className="text-2xl font-semibold text-slate-900">
        {type === "create"
          ? "Créer un nouvel élève"
          : "Modifier l'élève"}
      </h1>
      <span className="form-section-label">
        Informations d&apos;authentification
      </span>
      <div className="form-grid">
        <InputField
          label="Nom d&apos;utilisateur"
          name="username"
          defaultValue={data?.username}
          register={register}
          error={errors?.username}
        />
        <InputField
          label="Email"
          name="email"
          defaultValue={data?.email}
          register={register}
          error={errors?.email}
        />
        <InputField
          label="Mot de passe"
          name="password"
          type="password"
          defaultValue={data?.password}
          register={register}
          error={errors?.password}
        />
      </div>
      <span className="form-section-label">
        Informations personnelles
      </span>
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 flex items-center justify-center ring-1 ring-slate-200">
          {img?.secure_url || data?.img ? (
            <Image src={img?.secure_url || data?.img} alt="avatar" width={80} height={80} className="object-cover w-20 h-20" />
          ) : (
            <Image src="/noAvatar.png" alt="avatar" width={40} height={40} />
          )}
        </div>
        <CldUploadWidget
          uploadPreset="school"
          onSuccess={(result, { widget }) => {
            setImg(result.info);
            widget.close();
          }}
        >
          {({ open }) => (
            <button type="button" className="form-secondary-btn" onClick={() => open()}>
              Télécharger une photo
            </button>
          )}
        </CldUploadWidget>
      </div>
      <div className="form-grid">
        <InputField
          label="Prénom"
          name="name"
          defaultValue={data?.name}
          register={register}
          error={errors.name}
        />
        <InputField
          label="Nom"
          name="surname"
          defaultValue={data?.surname}
          register={register}
          error={errors.surname}
        />
        <InputField
          label="Téléphone"
          name="phone"
          defaultValue={data?.phone}
          register={register}
          error={errors.phone}
        />
        <InputField
          label="Adresse"
          name="address"
          defaultValue={data?.address}
          register={register}
          error={errors.address}
        />
        {/* blood type removed */}
        <InputField
          label="Date de naissance"
          name="birthday"
          defaultValue={
            data?.birthday
              ? data?.birthday.toISOString().split("T")[0]
              : undefined
          }
          register={register}
          error={errors.birthday}
          type="date"
        />
        {/* Parent selection now as a select list */}
        <div className="form-field md:w-1/3">
          <label className="input-label">Parent</label>
          <select
            className="form-select"
            {...register("parentId")}
            defaultValue={data?.parentId}
          >
            <option value="">Sélectionner un parent</option>
            {parents?.map((parent: { id: string; name: string; surname: string }) => (
              <option value={parent.id} key={parent.id}>
                {parent.name} {parent.surname} ({parent.id})
              </option>
            ))}
          </select>
          {errors.parentId?.message && (
            <p className="text-xs font-medium text-red-500">
              {errors.parentId.message.toString()}
            </p>
          )}
        </div>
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
        <div className="form-field md:w-1/4">
          <label className="input-label">Sexe</label>
          <select
            className="form-select"
            {...register("sex")}
            defaultValue={data?.sex}
          >
            <option value="MALE">Masculin</option>
            <option value="FEMALE">Féminin</option>
          </select>
          {errors.sex?.message && (
            <p className="text-xs font-medium text-red-500">
              {errors.sex.message.toString()}
            </p>
          )}
        </div>
        <div className="form-field md:w-1/4">
          <label className="input-label">Classe</label>
          <select
            className="form-select"
            {...register("classId")}
            defaultValue={data?.classId || ""}
            onChange={(e) => {
              const selectedClass = classes.find((c: any) => c.id == parseInt(e.target.value));
              if (selectedClass) {
                setValue('gradeId', selectedClass.gradeId);
              }
            }}
          >
            <option value="">Sélectionner une classe</option>
            {classes
              .slice()
              .sort((a: any, b: any) => String(a.name).localeCompare(String(b.name), 'fr'))
              .map(
                (classItem: {
                  id: number;
                  name: string;
                  capacity: number;
                  _count: { students: number };
                  gradeId?: number;
                }) => {
                  const isFull = classItem._count.students >= classItem.capacity;
                  const currentStudents = classItem._count.students;
                  const capacity = classItem.capacity;

                  return (
                    <option
                      value={classItem.id}
                      key={classItem.id}
                      disabled={isFull}
                      style={isFull ? { color: 'red', fontWeight: 'bold' } : {}}
                    >
                      {classItem.name} - {currentStudents}/{capacity} {isFull ? '(COMPLET)' : ''}
                    </option>
                  );
                }
              )}
          </select>
          {errors.classId?.message && (
            <p className="text-xs font-medium text-red-500">
              {errors.classId.message.toString()}
            </p>
          )}
        </div>
        <div className="form-field md:w-full">
          <label className="input-label">Sessions</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 border border-slate-200 rounded-xl bg-slate-50">
            {sessions?.filter((s: any) => s.status === "ACTIVE").map((session: { id: number; name: string; status: string }) => (
              <label key={session.id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 hover:border-primary-400 hover:bg-primary-50 cursor-pointer transition-all duration-200">
                <input
                  type="checkbox"
                  name="sessionIds"
                  value={session.id}
                  defaultChecked={data?.sessions?.some((s: any) => s.id === session.id)}
                  className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                />
                <div className="flex-1">
                  <span className="font-medium text-slate-900">{session.name}</span>
                  <span className="ml-2 text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full font-medium">Active</span>
                </div>
              </label>
            ))}
            {sessions?.filter((s: any) => s.status !== "ACTIVE").map((session: { id: number; name: string }) => (
              <label key={session.id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 hover:border-slate-300 cursor-pointer transition-all duration-200 opacity-60">
                <input
                  type="checkbox"
                  name="sessionIds"
                  value={session.id}
                  defaultChecked={data?.sessions?.some((s: any) => s.id === session.id)}
                  className="w-4 h-4 text-slate-400 border-slate-300 rounded focus:ring-slate-400"
                />
                <div className="flex-1">
                  <span className="font-medium text-slate-600">{session.name}</span>
                  <span className="ml-2 text-xs px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full">Inactive</span>
                </div>
              </label>
            ))}
          </div>
          {(errors as any)?.sessionIds?.message && (
            <p className="text-xs font-medium text-red-500 mt-2">
              {(errors as any).sessionIds.message.toString()}
            </p>
          )}
        </div>
        {/* Hidden field for gradeId - auto-filled from class selection */}
        <input type="hidden" {...register("gradeId")} />
        <div className="form-field md:w-full">
          <label className="input-label">Packs de paiement</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 border border-slate-200 rounded-xl bg-slate-50">
            {relatedData?.packs?.length > 0 ? (
              relatedData.packs.map((pack: { id: number; packName: string; amount: number; session: { name: string } }) => (
                <label key={pack.id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-200 hover:border-primary-400 hover:bg-primary-50 cursor-pointer transition-all duration-200">
                  <input
                    type="checkbox"
                    name="packIds"
                    value={pack.id}
                    defaultChecked={data?.packs?.some((p: any) => p.id === pack.id)}
                    className="w-4 h-4 text-primary-600 border-slate-300 rounded focus:ring-primary-500"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-slate-900">{pack.packName}</div>
                    <div className="text-sm text-slate-600 mt-0.5">
                      <span className="font-semibold text-primary-600">{pack.amount} TND</span>
                      <span className="mx-2">•</span>
                      <span>{pack.session.name}</span>
                    </div>
                  </div>
                </label>
              ))
            ) : (
              <p className="text-sm text-slate-500 col-span-2 text-center py-4">
                Aucun pack disponible. Créez des packs dans la gestion des packs.
              </p>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Sélectionnez les packs de paiement pour cet élève
          </p>
          {(errors as any)?.packIds?.message && (
            <p className="text-xs font-medium text-red-500 mt-2">
              {(errors as any).packIds.message.toString()}
            </p>
          )}
        </div>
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

export default StudentForm;
