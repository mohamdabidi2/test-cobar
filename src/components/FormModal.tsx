"use client";

import {
  deleteClass,
  deleteExam,
  deleteStudent,
  deleteSubject,
  deleteParent,
  deleteTeacher,
  deleteLesson,
  deleteAssignment,
  deleteResult,
  deleteAttendance,
  deleteAnnouncement,
  deleteEvent,
  deleteTeacherAbsence,
  deleteSalaryPayment,
  deleteStaffUser,
} from "@/lib/actions";
import { deleteSession, deletePack } from "@/lib/sessionActions";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Dispatch, SetStateAction, useEffect, useRef, useState, ReactNode } from "react";
import { createPortal } from "react-dom";
import { useFormState } from "react-dom";
import { toast } from "react-toastify";
import { FormContainerProps } from "./FormContainer";
import BulkAttendance from "./attendance/BulkAttendance";

// Dictionnaire des actions de suppression pour chaque table
const deleteActionMap = {
  subject: deleteSubject,
  class: deleteClass,
  teacher: deleteTeacher,
  student: deleteStudent,
  exam: deleteExam,
  parent: deleteParent,
  lesson: deleteLesson,
  assignment: deleteAssignment,
  result: deleteResult,
  attendance: deleteAttendance,
  event: deleteEvent,
  announcement: deleteAnnouncement,
  teacherAbsence: deleteTeacherAbsence,
  salaryPayment: deleteSalaryPayment,
  staff: deleteStaffUser,
  session: deleteSession,
  pack: deletePack,
};

// Chargement dynamique (lazy loading) des formulaires
const TeacherForm = dynamic(() => import("./forms/TeacherForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const StudentForm = dynamic(() => import("./forms/StudentForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const SubjectForm = dynamic(() => import("./forms/SubjectForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const ClassForm = dynamic(() => import("./forms/ClassForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const ExamForm = dynamic(() => import("./forms/ExamForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const ParentForm = dynamic(() => import("./forms/parentForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const LessonForm = dynamic(() => import("./forms/LessonForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const AssignmentForm = dynamic(() => import("./forms/AssignmentForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const ResultForm = dynamic(() => import("./forms/ResultForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const AttendanceForm = dynamic(() => import("./forms/AttendanceForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const AnnouncementForm = dynamic(() => import("./forms/AnnouncementForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const EventForm = dynamic(() => import("./forms/EventForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const InstructorAbsenceForm = dynamic(() => import("./forms/InstructorAbsenceForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const SalaryForm = dynamic(() => import("./forms/SalaryForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const StaffForm = dynamic(() => import("./forms/StaffForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const SessionForm = dynamic(() => import("./forms/SessionForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});
const PackForm = dynamic(() => import("./forms/PackForm"), {
  loading: () => <div className="flex items-center justify-center p-8"><div className="spinner"></div></div>,
});

// Dictionnaire des composants de formulaire selon la table
const formComponentMap: Record<string, React.ComponentType<any>> = {
  subject: SubjectForm,
  class: ClassForm,
  teacher: TeacherForm,
  student: StudentForm,
  exam: ExamForm,
  parent: ParentForm,
  lesson: LessonForm,
  assignment: AssignmentForm,
  result: ResultForm,
  attendance: AttendanceForm,
  announcement: AnnouncementForm,
  event: EventForm,
  teacherAbsence: InstructorAbsenceForm,
  salaryPayment: SalaryForm,
  staff: StaffForm,
  session: SessionForm,
  pack: PackForm,
};

const FormStyleWrapper = ({ children }: { children: ReactNode }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const form = root.querySelector("form");
    if (!form) return;

    form.classList.add("form-card", "styled-form");
    form.classList.remove("flex", "flex-col", "gap-8");

    form.querySelectorAll("span.text-xs.text-gray-400.font-medium").forEach((el) => {
      el.classList.add("form-section-label");
      el.classList.remove("text-gray-400");
    });

    form.querySelectorAll("button.bg-blue-400").forEach((btn) => {
      btn.classList.add("form-primary-btn");
    });

    form
      .querySelectorAll("p.text-xs.text-red-400, p.text-xs.text-red-500")
      .forEach((el) => el.classList.add("text-xs", "font-medium", "text-red-500"));

    form.querySelectorAll("span.text-red-500").forEach((el) => el.classList.add("form-status"));

    const inputs = form.querySelectorAll<HTMLInputElement>(
      "input:not([type='hidden']):not([type='checkbox']):not([type='radio'])"
    );
    inputs.forEach((input) => input.classList.add("form-input"));

    const selects = form.querySelectorAll<HTMLSelectElement>("select");
    selects.forEach((select) => select.classList.add("form-select"));

    const textareas = form.querySelectorAll<HTMLTextAreaElement>("textarea");
    textareas.forEach((textarea) => textarea.classList.add("form-textarea"));
  }, [children]);

  return <div ref={containerRef}>{children}</div>;
};

const FormModal = ({
  table,
  type,
  data,
  id,
  relatedData,
}: FormContainerProps & { relatedData?: any }) => {
  const buttonConfig = {
    create: {
      size: "w-9 h-9",
      gradient: "from-green-500 to-emerald-600",
      icon: "/create.png",
      label: "Créer"
    },
    update: {
      size: "w-8 h-8",
      gradient: "from-blue-500 to-cyan-600",
      icon: "/update.png",
      label: "Modifier"
    },
    delete: {
      size: "w-8 h-8",
      gradient: "from-red-500 to-pink-600",
      icon: "/delete.png",
      label: "Supprimer"
    }
  };

  const config = buttonConfig[type];
  const [ouvert, setOuvert] = useState(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const original = document.body.style.overflow;
    if (ouvert) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = original;
    };
  }, [ouvert]);

  // Composant interne pour le contenu du formulaire
  const Formulaire = () => {
    const deleteAction = deleteActionMap[table] as unknown as (
      state: any,
      formData: FormData
    ) => Promise<any>;

    const [etat, actionFormulaire] = useFormState(deleteAction, {
      success: false,
      error: false,
    });

    const router = useRouter();

    useEffect(() => {
      if (etat.success) {
        toast.success(`${table} supprimé avec succès !`, {
          position: "bottom-right",
          autoClose: 3000,
        });
        setOuvert(false);
        router.refresh();
      } else if (etat.error) {
        toast.error(`Erreur lors de la suppression de ${table}`, {
          position: "bottom-right",
          autoClose: 3000,
        });
      }
    }, [etat, router]);

    if (type === "delete" && id) {
      return (
        <form action={actionFormulaire} className="p-6 flex flex-col gap-6">
          <input type="text" name="id" value={id} hidden />
          <div className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold font-display text-slate-900 mb-2">Confirmer la suppression</h3>
            <p className="text-slate-600 font-medium">
              Toutes les données seront perdues. Êtes-vous sûr de vouloir supprimer ce/cette {table} ?
            </p>
          </div>
          <div className="flex gap-3 justify-center">
            <button
              type="button"
              onClick={() => setOuvert(false)}
              className="px-6 py-3 rounded-xl border-2 border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-all duration-200"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-red-500 to-pink-600 text-white font-bold shadow-medium hover:shadow-large transition-all duration-200 hover:-translate-y-0.5"
            >
              Supprimer
            </button>
          </div>
        </form>
      );
    }

    if ((type === "create" || type === "update") && formComponentMap[table]) {
      if (table === 'attendance' && type === 'create') {
        return (
          <div className="p-4">
            <h2 className="text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Marquage en masse
            </h2>
            <BulkAttendance onDone={() => setOuvert(false)} />
          </div>
        );
      }
      const FormComponent = formComponentMap[table];
      return (
        <FormStyleWrapper>
          <FormComponent
            type={type}
            data={data}
            setOpen={setOuvert}
            relatedData={relatedData}
          />
        </FormStyleWrapper>
      );
    }

    return <div className="p-8 text-center text-slate-600">Formulaire introuvable !</div>;
  };

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <button
        className={`${config.size} flex items-center justify-center rounded-xl bg-gradient-to-br ${config.gradient} shadow-soft hover:shadow-medium transition-all duration-200 hover:-translate-y-0.5 group relative overflow-hidden`}
        onClick={() => setOuvert(true)}
        title={config.label}
      >
        <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
        {type === "create" && (
          <svg className="w-4 h-4 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        )}
        {type === "update" && (
          <svg className="w-4 h-4 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        )}
        {type === "delete" && (
          <svg className="w-4 h-4 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        )}
      </button>
      {ouvert && mounted && createPortal(
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 animate-fade-in">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto overflow-x-hidden rounded-3xl border border-slate-200 bg-white shadow-large animate-scale-in">
            <Formulaire />
            <button
              className="absolute top-4 right-4 cursor-pointer rounded-xl bg-slate-100 p-2.5 hover:bg-slate-200 transition-all duration-200 hover:rotate-90 group"
              onClick={() => setOuvert(false)}
            >
              <Image src="/close.png" alt="Fermer" width={16} height={16} className="group-hover:scale-110 transition-transform" />
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default FormModal;
