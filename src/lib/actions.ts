"use server";

import { revalidatePath } from "next/cache";
import {
  ClassSchema,
  ExamSchema,
  AssignmentSchema,
  ResultSchema,
  AttendanceSchema,
  LessonSchema,
  StudentSchema,
  SubjectSchema,
  TeacherSchema,
  AnnouncementSchema,
} from "./formValidationSchemas";
import prisma from "./prisma";
import { clerkClient } from "@clerk/nextjs/server";
import { v4 as uuidv4 } from 'uuid';
import { notifyClassStudents, notifyStudentAndParent, notifyAdmins, createNotification } from "./notifications";
import { notifyStudentAbsence, notifyPaymentOverdue, notifyPaymentReceived, notifyTeacherAbsenceRequest, notifyTeacherAbsenceApproved, notifyTeacherAbsenceRejected, notifyStudentsOfTeacherAbsence } from "./notificationHelpers";
type CurrentState = { success: boolean; error: boolean };
// Messaging Actions
export const sendMessage = async (
  currentState: CurrentState,
  data: { subject: string; content: string; recipientId: string; senderId: string }
) => {
  try {
    await prisma.message.create({
      data: {
        subject: data.subject,
        content: data.content,
        recipientId: data.recipientId,
        senderId: data.senderId,
      }
    });
    // revalidatePath('/list/messages');
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const markMessageRead = async (
  currentState: CurrentState,
  data: { id: number }
) => {
  try {
    await prisma.message.update({ where: { id: data.id }, data: { read: true } });
    // revalidatePath('/list/messages');
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteMessage = async (
  currentState: CurrentState,
  data: { id: number }
) => {
  try {
    await prisma.message.delete({ where: { id: data.id } });
    // revalidatePath('/list/messages');
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};
export const createParent = async (
  currentState: CurrentState,
  data: import("./formValidationSchemas").ParentSchema
) => {
  try {
    // Create Clerk user account
    if (!data.password || data.password === "") {
      return { success: false, error: true, message: "Le mot de passe est requis pour créer un compte !" };
    }

    const user = await clerkClient.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      emailAddress: data.email ? [data.email] : undefined,
      publicMetadata: { role: "parent" }
    });

    // Create parent in database using Clerk user ID
    await prisma.parent.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone,
        address: data.address,
        createdAt: data.createdAt || undefined,
        // students: handled separately if needed
      },
    });
    // revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateParent = async (
  currentState: CurrentState,
  data: import("./formValidationSchemas").ParentSchema
) => {
  if (!data.id) {
    return { success: false, error: true };
  }
  try {
    // Update Clerk user account
    await clerkClient.users.updateUser(data.id, {
      username: data.username,
      ...(data.password && data.password !== "" && { password: data.password }),
      firstName: data.name,
      lastName: data.surname,
      // Email update is handled via Clerk email APIs; we keep DB email in sync below.
    });

    // Update parent in database
    await prisma.parent.update({
      where: {
        id: data.id,
      },
      data: {
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone,
        address: data.address,
        // createdAt: not typically updated
      },
    });
    // revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteParent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    // Delete Clerk user account
    try {
      await clerkClient.users.deleteUser(id);
    } catch (authErr) {
      console.warn("Clerk delete failed, proceeding with DB deletion", authErr);
    }

    // Delete parent from database
    await prisma.parent.delete({
      where: {
        id,
      },
    });
    // revalidatePath("/list/parents");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const createSubject = async (
  currentState: CurrentState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.create({
      data: {
        name: data.name,
        hoursCount: data.hoursCount,
        teachers: {
          connect: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateSubject = async (
  currentState: CurrentState,
  data: SubjectSchema
) => {
  try {
    await prisma.subject.update({
      where: {
        id: data.id,
      },
      data: {
        name: data.name,
        hoursCount: data.hoursCount,
        teachers: {
          set: data.teachers.map((teacherId) => ({ id: teacherId })),
        },
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteSubject = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.subject.delete({
      where: {
        id: parseInt(id),
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const createClass = async (
  currentState: CurrentState,
  data: ClassSchema
) => {
  try {
    // Ensure a valid gradeId exists
    let targetGradeId = data.gradeId;
    const existingById = await prisma.grade.findUnique({ where: { id: data.gradeId } });
    if (!existingById) {
      const byLevel = await prisma.grade.findFirst({ where: { level: data.gradeId } });
      if (byLevel) {
        targetGradeId = byLevel.id;
      } else {
        const created = await prisma.grade.create({ data: { level: data.gradeId } });
        targetGradeId = created.id;
      }
    }

    // Get session info for name generation
    const session = await prisma.session.findUnique({
      where: { id: data.sessionId },
      select: { name: true },
    });

    if (!session) {
      return { success: false, error: true, message: "Session introuvable" } as any;
    }

    // Find existing classes for this grade and session to determine next letter
    const existingClasses = await prisma.class.findMany({
      where: {
        gradeId: targetGradeId,
        sessionId: data.sessionId,
      },
      select: { name: true },
    });

    // Determine next letter (A, B, C, etc.)
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let nextLetter = "A";

    if (existingClasses.length > 0) {
      // Extract letters from existing class names
      const usedLetters = existingClasses
        .map(c => {
          const match = c.name.match(/^\d+-([A-Z])/);
          return match ? match[1] : null;
        })
        .filter(Boolean);

      // Find first unused letter
      for (let i = 0; i < letters.length; i++) {
        if (!usedLetters.includes(letters[i])) {
          nextLetter = letters[i];
          break;
        }
      }
    }

    // Generate class name: {niveau}-{letter}({session})
    const className = `${targetGradeId}-${nextLetter}(${session.name})`;

    await prisma.class.create({
      data: {
        name: className,
        capacity: data.capacity,
        gradeId: targetGradeId,
        sessionId: data.sessionId,
      },
    });

    // revalidatePath("/list/class");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateClass = async (
  currentState: CurrentState,
  data: ClassSchema
) => {
  try {
    await prisma.class.update({
      where: { id: data.id! },
      data: {
        name: data.name,
        capacity: data.capacity,
        gradeId: data.gradeId,
        sessionId: data.sessionId,
      },
    });

    // revalidatePath("/list/class");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteClass = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.class.delete({
      where: {
        id: parseInt(id),
      },
    });

    // revalidatePath("/list/class");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createTeacher = async (
  currentState: CurrentState,
  data: TeacherSchema
) => {
  try {
    const user = await clerkClient.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      publicMetadata: { role: "teacher" }
    });

    await prisma.teacher.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          connect: data.subjects?.map((subjectId: string) => ({
            id: parseInt(subjectId),
          })),
        },
      },
    });

    // revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateTeacher = async (
  currentState: CurrentState,
  data: TeacherSchema
) => {
  if (!data.id) {
    return { success: false, error: true };
  }
  try {
    const user = await clerkClient.users.updateUser(data.id, {
      username: data.username,
      ...(data.password !== "" && { password: data.password }),
      firstName: data.name,
      lastName: data.surname,
    });

    await prisma.teacher.update({
      where: {
        id: data.id,
      },
      data: {
        ...(data.password !== "" && { password: data.password }),
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        sex: data.sex,
        birthday: data.birthday,
        subjects: {
          set: data.subjects?.map((subjectId: string) => ({
            id: parseInt(subjectId),
          })),
        },
      },
    });
    // revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteTeacher = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await clerkClient.users.deleteUser(id);

    await prisma.teacher.delete({
      where: {
        id: id,
      },
    });

    // revalidatePath("/list/teachers");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const createStudent = async (
  currentState: CurrentState,
  data: StudentSchema
) => {
  console.log(data);
  try {
    const classItem = await prisma.class.findUnique({
      where: { id: data.classId },
      include: { _count: { select: { students: true } } },
    });

    if (classItem && classItem.capacity === classItem._count.students) {
      return { success: false, error: true };
    }

    const user = await clerkClient.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      publicMetadata: { role: "student" }
    });

    await prisma.student.create({
      data: {
        id: user.id,
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,
        sessions: {
          connect: data.sessionIds.map((id) => ({ id })),
        },
        ...(data.packIds && data.packIds.length > 0
          ? { packs: { connect: data.packIds.map((id) => ({ id })) } }
          : {}),
      },
    });

    // revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateStudent = async (
  currentState: CurrentState,
  data: StudentSchema
) => {
  if (!data.id) {
    return { success: false, error: true };
  }
  try {
    const user = await clerkClient.users.updateUser(data.id, {
      username: data.username,
      ...(data.password !== "" && { password: data.password }),
      firstName: data.name,
      lastName: data.surname,
    });

    await prisma.student.update({
      where: {
        id: data.id,
      },
      data: {
        ...(data.password !== "" && { password: data.password }),
        username: data.username,
        name: data.name,
        surname: data.surname,
        email: data.email || null,
        phone: data.phone || null,
        address: data.address,
        img: data.img || null,
        sex: data.sex,
        birthday: data.birthday,
        gradeId: data.gradeId,
        classId: data.classId,
        parentId: data.parentId,
        sessions: {
          set: data.sessionIds.map((id) => ({ id })),
        },
        ...(data.packIds
          ? { packs: { set: data.packIds.map((id) => ({ id })) } }
          : {}),
      },
    });
    // revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteStudent = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    // Try to delete auth user; if it fails, proceed with DB cleanup
    try {
      await clerkClient.users.deleteUser(id);
    } catch (authErr) {
      console.warn("Clerk delete failed, proceeding with DB deletion", authErr);
    }

    // Remove dependent records first to satisfy FK constraints
    await prisma.$transaction([
      prisma.payment.deleteMany({ where: { studentId: id } }),
      prisma.result.deleteMany({ where: { studentId: id } }),
      prisma.attendance.deleteMany({ where: { studentId: id } }),
      prisma.student.delete({ where: { id } }),
    ]);

    // revalidatePath("/list/students");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const createExam = async (
  currentState: CurrentState,
  data: ExamSchema
) => {
  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    let lessonId = (data as any).lessonId as number | undefined;
    const subjectId = (data as any).subjectId as number | undefined;
    const classId = (data as any).classId as number | undefined;

    // Try to find existing lesson by subject + class
    if (!lessonId && subjectId && classId) {
      const found = await prisma.lesson.findFirst({
        where: { subjectId, classId },
        select: { id: true },
      });
      if (found) lessonId = found.id;
    }

    // If still none, auto-create a minimal lesson so exams can exist without prior lesson setup
    if (!lessonId) {
      if (!subjectId || !classId) {
        return { success: false, error: true, message: "Sélectionnez une matière et une classe valides." } as any;
      }

      const subject = await prisma.subject.findUnique({ where: { id: subjectId }, select: { id: true, name: true, teachers: { select: { id: true } } } });
      const klass = await prisma.class.findUnique({ where: { id: classId }, select: { id: true, name: true, supervisorId: true, teachers: { select: { id: true } } } });

      if (!subject || !klass) {
        return { success: false, error: true, message: "Matière ou classe introuvable." } as any;
      }

      // Determine teacher: use provided teacherId if valid, else intersection
      let teacherId: string | undefined = (data as any).teacherId as string | undefined;
      const subjectTeacherIds = new Set((subject.teachers || []).map((t) => t.id));
      const classTeacherIds = new Set((klass.teachers || []).map((t) => t.id));
      // Avoid spread on Set for older TS/target compatibility
      const intersection = Array.from(subjectTeacherIds).find((id) => classTeacherIds.has(id));
      if (!teacherId && intersection) teacherId = intersection;

      // Strict requirement: must have a teacher who teaches both the subject and the class
      if (!teacherId) {
        return { success: false, error: true, message: "Aucun enseignant n'enseigne cette matière dans cette classe." } as any;
      }

      // Map JS weekday (0-6) to Prisma Day enum (MONDAY..FRIDAY). Use exam startTime to infer.
      const jsDay = (data as any).startTime ? new Date(data.startTime as any).getDay() : 1;
      const dayEnum = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][jsDay];
      const normalizedDay = (dayEnum === "SUNDAY" || dayEnum === "SATURDAY") ? "MONDAY" : dayEnum;

      const createdLesson = await prisma.lesson.create({
        data: {
          name: `${subject.name} - Session`,
          day: normalizedDay as any,
          startTime: data.startTime as any,
          endTime: data.endTime as any,
          subjectId,
          classId,
          teacherId,
        },
        select: { id: true },
      });
      lessonId = createdLesson.id;
    }

    const exam = await prisma.exam.create({
      data: {
        title: data.title,
        startTime: data.startTime,
        endTime: data.endTime,
        lessonId: lessonId,
      },
      include: {
        lesson: {
          include: {
            subject: { select: { name: true } },
            class: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Notify students and parents
    try {
      await notifyClassStudents({
        classId: exam.lesson.class.id,
        title: "Nouvel examen",
        message: `Un nouvel examen "${data.title}" a été programmé pour ${exam.lesson.subject.name} le ${new Date(data.startTime).toLocaleDateString('fr-FR')}`,
        type: "info",
        priority: "high",
        actionUrl: `/list/exams`,
      });
    } catch (notifErr) {
      console.error("Error sending exam notification:", notifErr);
    }

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateExam = async (
  currentState: CurrentState,
  data: ExamSchema
) => {
  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    // if (role === "teacher") {
    //   const teacherLesson = await prisma.lesson.findFirst({
    //     where: {
    //       teacherId: userId!,
    //       id: data.lessonId,
    //     },
    //   });

    //   if (!teacherLesson) {
    //     return { success: false, error: true };
    //   }
    // }

    // Ensure we have a lessonId; if not provided, try to resolve by subject/class or create one
    let lessonId = data.lessonId as number | undefined;
    const subjectId = (data as any).subjectId as number | undefined;
    const classId = (data as any).classId as number | undefined;

    if (!lessonId && subjectId && classId) {
      const found = await prisma.lesson.findFirst({
        where: { subjectId, classId },
        select: { id: true },
      });
      if (found) lessonId = found.id;
    }

    if (!lessonId && subjectId && classId) {
      const subject = await prisma.subject.findUnique({ where: { id: subjectId }, select: { id: true, name: true, teachers: { select: { id: true } } } });
      const klass = await prisma.class.findUnique({ where: { id: classId }, select: { id: true, name: true, supervisorId: true, teachers: { select: { id: true } } } });
      if (subject && klass) {
        let teacherId: string | undefined;
        const subjectTeacherIds = new Set((subject.teachers || []).map((t) => t.id));
        const classTeacherIds = new Set((klass.teachers || []).map((t) => t.id));
        const intersection = Array.from(subjectTeacherIds).find((id) => classTeacherIds.has(id));
        if (intersection) teacherId = intersection;
        if (teacherId) {
          const jsDay = (data as any).startTime ? new Date(data.startTime as any).getDay() : 1;
          const dayEnum = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][jsDay];
          const normalizedDay = (dayEnum === "SUNDAY" || dayEnum === "SATURDAY") ? "MONDAY" : dayEnum;
          const createdLesson = await prisma.lesson.create({
            data: {
              name: `${subject.name} - Session`,
              day: normalizedDay as any,
              startTime: data.startTime,
              endTime: data.endTime,
              subjectId,
              classId,
              teacherId,
            },
            select: { id: true },
          });
          lessonId = createdLesson.id;
        } else {
          return { success: false, error: true, message: "Aucun enseignant n'enseigne cette matière dans cette classe." } as any;
        }
      }
    }

    const updatedExam = await prisma.exam.update({
      where: {
        id: data.id,
      },
      data: {
        title: data.title,
        startTime: data.startTime,
        endTime: data.endTime,
        ...(lessonId ? { lessonId } : {}),
      },
      include: {
        lesson: {
          include: {
            subject: { select: { name: true } },
            class: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Sync lesson timing/day to match the exam duration
    const finalLessonId = lessonId ?? data.lessonId;
    if (finalLessonId) {
      const jsDay = (data as any).startTime ? new Date(data.startTime as any).getDay() : 1;
      const dayEnum = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][jsDay];
      const normalizedDay = (dayEnum === "SUNDAY" || dayEnum === "SATURDAY") ? "MONDAY" : dayEnum;
      await prisma.lesson.update({
        where: { id: finalLessonId },
        data: {
          day: normalizedDay as any,
          startTime: data.startTime,
          endTime: data.endTime,
        },
      });
    }

    // Notify students and parents about exam update
    try {
      await notifyClassStudents({
        classId: updatedExam.lesson.class.id,
        title: "Examen modifié",
        message: `L'examen "${data.title}" pour ${updatedExam.lesson.subject.name} a été modifié`,
        type: "warning",
        priority: "medium",
        actionUrl: `/list/exams`,
      });
    } catch (notifErr) {
      console.error("Error sending exam update notification:", notifErr);
    }

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const deleteExam = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;

  // const { userId, sessionClaims } = auth();
  // const role = (sessionClaims?.metadata as { role?: string })?.role;

  try {
    await prisma.exam.delete({
      where: {
        id: parseInt(id),
        // ...(role === "teacher" ? { lesson: { teacherId: userId! } } : {}),
      },
    });

    // revalidatePath("/list/subjects");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

// Assignment Actions
export const createAssignment = async (
  currentState: CurrentState,
  data: AssignmentSchema
) => {
  try {
    let lessonId = data.lessonId as number | undefined;
    const subjectId = (data as any).subjectId as number | undefined;
    const classId = (data as any).classId as number | undefined;

    if (!lessonId && subjectId && classId) {
      const found = await prisma.lesson.findFirst({ where: { subjectId, classId }, select: { id: true } });
      if (found) lessonId = found.id;
    }

    if (!lessonId) {
      if (!subjectId || !classId) {
        return { success: false, error: true, message: "Sélectionnez une matière et une classe valides." } as any;
      }
      const subject = await prisma.subject.findUnique({ where: { id: subjectId }, select: { id: true, name: true, teachers: { select: { id: true } } } });
      const klass = await prisma.class.findUnique({ where: { id: classId }, select: { id: true, name: true, supervisorId: true, teachers: { select: { id: true } } } });
      if (!subject || !klass) {
        return { success: false, error: true, message: "Matière ou classe introuvable." } as any;
      }

      let teacherId: string | undefined = (data as any).teacherId as string | undefined;
      const subjectTeacherIds = new Set((subject.teachers || []).map((t) => t.id));
      const classTeacherIds = new Set((klass.teachers || []).map((t) => t.id));
      const intersection = Array.from(subjectTeacherIds).find((id) => classTeacherIds.has(id));
      if (!teacherId && intersection) teacherId = intersection;
      if (!teacherId) {
        return { success: false, error: true, message: "Aucun enseignant n'enseigne cette matière dans cette classe." } as any;
      }

      const jsDay = (data as any).startDate ? new Date(data.startDate as any).getDay() : 1;
      const dayEnum = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][jsDay];
      const normalizedDay = (dayEnum === "SUNDAY" || dayEnum === "SATURDAY") ? "MONDAY" : dayEnum;
      const createdLesson = await prisma.lesson.create({
        data: {
          name: `${subject.name} - Session`,
          day: normalizedDay as any,
          startTime: data.startDate as any,
          endTime: data.dueDate as any,
          subjectId,
          classId,
          teacherId,
        },
        select: { id: true },
      });
      lessonId = createdLesson.id;
    }

    const assignment = await prisma.assignment.create({
      data: {
        title: data.title,
        content: data.content || null,
        startDate: data.startDate,
        dueDate: data.dueDate,
        lessonId: lessonId!,
      },
      include: {
        lesson: {
          include: {
            subject: { select: { name: true } },
            class: { select: { id: true, name: true } },
          },
        },
      },
    });

    // Notify students and parents
    try {
      await notifyClassStudents({
        classId: assignment.lesson.class.id,
        title: "Nouveau devoir",
        message: `Un nouveau devoir "${data.title}" a été assigné pour ${assignment.lesson.subject.name}. À rendre le ${new Date(data.dueDate).toLocaleDateString('fr-FR')}`,
        type: "info",
        priority: "high",
        actionUrl: `/list/assignments`,
      });
    } catch (notifErr) {
      console.error("Error sending assignment notification:", notifErr);
    }

    // revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateAssignment = async (
  currentState: CurrentState,
  data: AssignmentSchema
) => {
  try {
    let lessonId = data.lessonId as number | undefined;
    const subjectId = (data as any).subjectId as number | undefined;
    const classId = (data as any).classId as number | undefined;

    if (!lessonId && subjectId && classId) {
      const found = await prisma.lesson.findFirst({ where: { subjectId, classId }, select: { id: true } });
      if (found) lessonId = found.id;
    }
    if (!lessonId && subjectId && classId) {
      const subject = await prisma.subject.findUnique({ where: { id: subjectId }, select: { id: true, name: true, teachers: { select: { id: true } } } });
      const klass = await prisma.class.findUnique({ where: { id: classId }, select: { id: true, name: true, supervisorId: true, teachers: { select: { id: true } } } });
      if (subject && klass) {
        let teacherId: string | undefined;
        const subjectTeacherIds = new Set((subject.teachers || []).map((t) => t.id));
        const classTeacherIds = new Set((klass.teachers || []).map((t) => t.id));
        const intersection = Array.from(subjectTeacherIds).find((id) => classTeacherIds.has(id));
        if (intersection) teacherId = intersection;
        if (teacherId) {
          const jsDay = (data as any).startDate ? new Date(data.startDate as any).getDay() : 1;
          const dayEnum = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][jsDay];
          const normalizedDay = (dayEnum === "SUNDAY" || dayEnum === "SATURDAY") ? "MONDAY" : dayEnum;
          const createdLesson = await prisma.lesson.create({
            data: {
              name: `${subject.name} - Session`,
              day: normalizedDay as any,
              startTime: data.startDate as any,
              endTime: data.dueDate as any,
              subjectId,
              classId,
              teacherId,
            },
            select: { id: true },
          });
          lessonId = createdLesson.id;
        } else {
          return { success: false, error: true, message: "Aucun enseignant n'enseigne cette matière dans cette classe." } as any;
        }
      }
    }

    await prisma.assignment.update({
      where: { id: data.id! },
      data: {
        title: data.title,
        content: data.content || null,
        startDate: data.startDate,
        dueDate: data.dueDate,
        ...(lessonId ? { lessonId } : {}),
      },
    });

    // Sync lesson timing/day
    const finalLessonId = lessonId ?? data.lessonId;
    if (finalLessonId) {
      const jsDay = (data as any).startDate ? new Date(data.startDate as any).getDay() : 1;
      const dayEnum = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"][jsDay];
      const normalizedDay = (dayEnum === "SUNDAY" || dayEnum === "SATURDAY") ? "MONDAY" : dayEnum;
      await prisma.lesson.update({
        where: { id: finalLessonId },
        data: {
          day: normalizedDay as any,
          startTime: data.startDate as any,
          endTime: data.dueDate as any,
        },
      });
    }
    // revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteAssignment = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.assignment.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/assignments");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Result Actions
export const createResult = async (
  currentState: CurrentState,
  data: ResultSchema
) => {
  try {
    const result = await prisma.result.create({
      data: {
        score: data.score,
        studentId: data.studentId,
        examId: data.examId ?? null,
        assignmentId: data.assignmentId ?? null,
      },
      include: {
        exam: { select: { title: true } },
        assignment: { select: { title: true } },
      },
    });

    // Notify student and parent about new result
    try {
      const evaluationTitle = result.exam?.title || result.assignment?.title || "Évaluation";
      await notifyStudentAndParent({
        studentId: data.studentId,
        title: "Nouveau résultat",
        message: `Vous avez obtenu ${data.score}/20 pour "${evaluationTitle}"`,
        type: data.score >= 10 ? "success" : "warning",
        priority: "high",
        actionUrl: `/list/results?studentId=${data.studentId}`,
      });
    } catch (notifErr) {
      console.error("Error sending result notification:", notifErr);
    }

    // revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateResult = async (
  currentState: CurrentState,
  data: ResultSchema
) => {
  try {
    await prisma.result.update({
      where: { id: data.id! },
      data: {
        score: data.score,
        studentId: data.studentId,
        examId: data.examId ?? null,
        assignmentId: data.assignmentId ?? null,
      },
    });
    // revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteResult = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.result.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/results");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Lesson Actions
export const createLesson = async (
  currentState: CurrentState,
  data: LessonSchema
) => {
  try {
    // Convert time strings to Date objects
    // Use the day of week to create a proper date
    const dayMap: Record<string, number> = {
      MONDAY: 1,
      TUESDAY: 2,
      WEDNESDAY: 3,
      THURSDAY: 4,
      FRIDAY: 5,
    };

    const today = new Date();
    const currentDay = today.getDay();
    const targetDay = dayMap[data.day as keyof typeof dayMap];
    const daysUntilTarget = (targetDay - currentDay + 7) % 7;

    const lessonDate = new Date(today);
    lessonDate.setDate(today.getDate() + daysUntilTarget);

    // Parse time strings (HH:MM format)
    const [startHour, startMinute] = data.startTime.split(':').map(Number);
    const [endHour, endMinute] = data.endTime.split(':').map(Number);

    const startDateTime = new Date(lessonDate);
    startDateTime.setHours(startHour, startMinute, 0, 0);

    const endDateTime = new Date(lessonDate);
    endDateTime.setHours(endHour, endMinute, 0, 0);

    await prisma.lesson.create({
      data: {
        name: data.name,
        day: data.day as any,
        startTime: startDateTime,
        endTime: endDateTime,
        subjectId: data.subjectId,
        classId: data.classId,
        teacherId: data.teacherId,
      },
    });
    // revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateLesson = async (
  currentState: CurrentState,
  data: LessonSchema
) => {
  try {
    // Convert time strings to Date objects
    const dayMap: Record<string, number> = {
      MONDAY: 1,
      TUESDAY: 2,
      WEDNESDAY: 3,
      THURSDAY: 4,
      FRIDAY: 5,
    };

    const today = new Date();
    const currentDay = today.getDay();
    const targetDay = dayMap[data.day as keyof typeof dayMap];
    const daysUntilTarget = (targetDay - currentDay + 7) % 7;

    const lessonDate = new Date(today);
    lessonDate.setDate(today.getDate() + daysUntilTarget);

    // Parse time strings (HH:MM format)
    const [startHour, startMinute] = data.startTime.split(':').map(Number);
    const [endHour, endMinute] = data.endTime.split(':').map(Number);

    const startDateTime = new Date(lessonDate);
    startDateTime.setHours(startHour, startMinute, 0, 0);

    const endDateTime = new Date(lessonDate);
    endDateTime.setHours(endHour, endMinute, 0, 0);

    await prisma.lesson.update({
      where: { id: data.id! },
      data: {
        name: data.name,
        day: data.day as any,
        startTime: startDateTime,
        endTime: endDateTime,
        subjectId: data.subjectId,
        classId: data.classId,
        teacherId: data.teacherId,
      },
    });
    // revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteLesson = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.lesson.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/lessons");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Announcement Actions
export const createAnnouncement = async (
  currentState: CurrentState,
  data: AnnouncementSchema
) => {
  try {
    const announcement = await prisma.announcement.create({
      data: {
        title: data.title,
        description: data.description,
        date: data.date,
        classId: data.classId ?? null,
      },
    });

    // Notify students and parents
    try {
      if (data.classId) {
        await notifyClassStudents({
          classId: data.classId,
          title: "Nouvelle annonce",
          message: data.title,
          type: "info",
          priority: "medium",
          actionUrl: `/list/announcements`,
        });
      }
    } catch (notifErr) {
      console.error("Error sending announcement notification:", notifErr);
    }

    // revalidatePath("/list/announcements");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateAnnouncement = async (
  currentState: CurrentState,
  data: AnnouncementSchema
) => {
  try {
    await prisma.announcement.update({
      where: { id: data.id! },
      data: {
        title: data.title,
        description: data.description,
        date: data.date,
        classId: data.classId ?? null,
      },
    });
    // revalidatePath("/list/announcements");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteAnnouncement = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.announcement.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/announcements");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Payment Actions
export const createPayment = async (
  currentState: CurrentState,
  data: { studentId: string; amount: number; trancheNumber?: number }
) => {
  try {
    // Vérifier si l'étudiant a un paiement complet et s'il essaie d'ajouter un autre paiement
    const student = await prisma.student.findUnique({
      where: { id: data.studentId },
      include: { payments: true }
    });

    if (student?.paymentType === 'complete' && student.payments.length > 0) {
      return { success: false, error: true, message: "Un seul paiement autorisé pour ce type de paiement" };
    }

    // Calculate due date for installment payments
    let dueDate = null;
    if (student?.paymentType === 'tranche' && student.installmentType && data.trancheNumber) {
      const now = new Date();
      if (student.installmentType === 'MONTHLY') {
        dueDate = new Date(now.getTime() + (data.trancheNumber * 30 * 24 * 60 * 60 * 1000));
      } else if (student.installmentType === 'TRIMESTER') {
        dueDate = new Date(now.getTime() + (data.trancheNumber * 90 * 24 * 60 * 60 * 1000));
      }
    }

    await prisma.payment.create({
      data: {
        amount: data.amount,
        trancheNumber: data.trancheNumber || null,
        studentId: data.studentId,
        dueDate: dueDate,
        isOverdue: false,
        paid: true
      },
    });

    revalidatePath("/list/students");
    revalidatePath("/list/payments");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const getStudentPayments = async (studentId: string) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { studentId },
      orderBy: { date: 'desc' }
    });
    return payments;
  } catch (err) {
    console.log(err);
    return [];
  }
};

export const updateStudentPaymentType = async (
  currentState: CurrentState,
  data: { studentId: string; paymentType: 'complete' | 'tranche' }
) => {
  try {
    await prisma.student.update({
      where: { id: data.studentId },
      data: { paymentType: data.paymentType }
    });

    revalidatePath("/list/students");
    revalidatePath("/list/payments");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const updateStudentPaymentInfo = async (
  currentState: CurrentState,
  data: {
    studentId: string;
    paymentType: 'complete' | 'tranche';
    totalAmount?: number | null;
    installmentType?: 'TRIMESTER' | 'MONTHLY' | null;
    installmentCount?: number | null;
    firstInstallmentAmount?: number | null;
  }
) => {
  try {
    await prisma.student.update({
      where: { id: data.studentId },
      data: {
        paymentType: data.paymentType,
        totalAmount: data.totalAmount,
        installmentType: data.installmentType,
        installmentCount: data.installmentCount,
        firstInstallmentAmount: data.firstInstallmentAmount
      }
    });

    revalidatePath("/list/students");
    revalidatePath("/list/payments");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const getOverduePayments = async () => {
  try {
    const now = new Date();
    const overduePayments = await prisma.payment.findMany({
      where: {
        paid: false,
        dueDate: { lt: now },
        isOverdue: false
      },
      include: {
        student: {
          include: {
            class: true
          }
        }
      }
    });

    // Update overdue status
    for (const payment of overduePayments) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { isOverdue: true }
      });
    }

    return overduePayments;
  } catch (err) {
    console.log(err);
    return [];
  }
};

// Expense Actions
export const createExpense = async (
  currentState: CurrentState,
  data: { title: string; description?: string; amount: number; createdBy: string }
) => {
  try {
    await prisma.expense.create({
      data: {
        title: data.title,
        description: data.description || null,
        amount: data.amount,
        createdBy: data.createdBy,
      },
    });

    revalidatePath("/list/depenses");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

export const getAllExpenses = async () => {
  try {
    const expenses = await prisma.expense.findMany({
      orderBy: { date: 'desc' }
    });
    return expenses;
  } catch (err) {
    console.log(err);
    return [];
  }
};

export const updateExpenseStatus = async (
  currentState: CurrentState,
  data: { expenseId: number; status: 'PENDING' | 'APPROVED' | 'REJECTED' }
) => {
  try {
    await prisma.expense.update({
      where: { id: data.expenseId },
      data: { status: data.status }
    });

    revalidatePath("/validation");
    revalidatePath("/list/depenses");
    return { success: true, error: false };
  } catch (err) {
    console.log(err);
    return { success: false, error: true };
  }
};

// Attendance Actions
export const createAttendance = async (
  currentState: CurrentState,
  data: AttendanceSchema
) => {
  try {
    const attendance = await prisma.attendance.create({
      data: {
        date: data.date,
        present: data.present,
        studentId: data.studentId,
        lessonId: data.lessonId,
      },
      include: {
        lesson: {
          select: { name: true },
        },
      },
    });

    // Notify student and parent if absent
    if (!data.present) {
      try {
        await notifyStudentAbsence(
          data.studentId,
          data.date,
          attendance.lesson?.name
        );
      } catch (notifErr) {
        console.error("Error sending absence notification:", notifErr);
      }
    }

    // revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateAttendance = async (
  currentState: CurrentState,
  data: AttendanceSchema
) => {
  try {
    await prisma.attendance.update({
      where: { id: data.id! },
      data: {
        date: data.date,
        present: data.present,
        studentId: data.studentId,
        lessonId: data.lessonId,
      },
    });
    // revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteAttendance = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.attendance.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/attendance");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Teacher Absence Actions
export const createTeacherAbsence = async (
  currentState: CurrentState,
  data: { date: Date; reason?: string | null; teacherId: string }
) => {
  try {
    await prisma.teacherAbsence.create({
      data: {
        date: data.date,
        reason: data.reason || null,
        teacherId: data.teacherId,
        status: 'PENDING', // Default status for new absences
      },
    });
    // revalidatePath("/list/absences");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateTeacherAbsence = async (
  currentState: CurrentState,
  data: { id: number; date: Date; reason?: string | null; teacherId: string }
) => {
  try {
    await prisma.teacherAbsence.update({
      where: { id: data.id },
      data: {
        date: data.date,
        reason: data.reason || null,
        teacherId: data.teacherId,
      },
    });
    // revalidatePath("/list/absences");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteTeacherAbsence = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.teacherAbsence.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/absences");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Approve or Reject Teacher Absence
export const updateTeacherAbsenceStatus = async (
  currentState: CurrentState,
  data: { id: number; status: 'APPROVED' | 'REJECTED' }
) => {
  try {
    const absence = await prisma.teacherAbsence.findUnique({
      where: { id: data.id },
      include: { teacher: true }
    });

    if (!absence) {
      return { success: false, error: true, message: 'Absence non trouvée' } as any;
    }

    // Update absence status
    await prisma.teacherAbsence.update({
      where: { id: data.id },
      data: { status: data.status }
    });

    // If approved, create an announcement for the day after the absence
    if (data.status === 'APPROVED') {
      const absenceDate = new Date(absence.date);
      const announcementDate = new Date(absenceDate);
      announcementDate.setDate(announcementDate.getDate() + 1);

      const title = `Absence de ${absence.teacher.name} ${absence.teacher.surname}`;
      const description = absence.reason
        ? `${absence.teacher.name} ${absence.teacher.surname} sera absent(e) le ${absenceDate.toLocaleDateString('fr-FR')}. Raison: ${absence.reason}`
        : `${absence.teacher.name} ${absence.teacher.surname} sera absent(e) le ${absenceDate.toLocaleDateString('fr-FR')}.`;

      await prisma.announcement.create({
        data: {
          title,
          description,
          date: announcementDate,
          classId: null, // Announcement for all classes
        }
      });
    }

    revalidatePath('/list/absences');
    revalidatePath('/list/announcements');
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Salary Payment Actions
export const createSalaryPayment = async (
  currentState: CurrentState,
  data: { amount: number; date?: Date; note?: string | null; teacherId?: string; staffId?: number }
) => {
  try {
    // Validate that either teacherId or staffId is provided
    if (!data.teacherId && !data.staffId) {
      return { success: false, error: true, message: 'Sélectionnez un enseignant ou un membre du personnel' } as any;
    }

    await prisma.salaryPayment.create({
      data: {
        amount: data.amount,
        date: data.date || new Date(),
        note: data.note || null,
        teacherId: data.teacherId || undefined,
        staffId: data.staffId || undefined,
      },
    });
    // revalidatePath("/list/salaries");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateSalaryPayment = async (
  currentState: CurrentState,
  data: { id: number; amount: number; date?: Date; note?: string | null; teacherId?: string; staffId?: number }
) => {
  try {
    // Validate that either teacherId or staffId is provided
    if (!data.teacherId && !data.staffId) {
      return { success: false, error: true, message: 'Sélectionnez un enseignant ou un membre du personnel' } as any;
    }

    await prisma.salaryPayment.update({
      where: { id: data.id },
      data: {
        amount: data.amount,
        date: data.date || new Date(),
        note: data.note || null,
        teacherId: data.teacherId || undefined,
        staffId: data.staffId || undefined,
      },
    });
    // revalidatePath("/list/salaries");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteSalaryPayment = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get("id") as string;
  try {
    await prisma.salaryPayment.delete({ where: { id: parseInt(id) } });
    // revalidatePath("/list/salaries");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Staff (Finance/Admin) user creation
export const createStaffUser = async (
  currentState: CurrentState,
  data: { username: string; password: string; role: 'finance' | 'administration' | 'administrateur' | 'directeur'; name: string; surname: string; email?: string; phone?: string; img?: string; salary?: number }
) => {
  try {
    const user = await clerkClient.users.createUser({
      username: data.username,
      password: data.password,
      firstName: data.name,
      lastName: data.surname,
      emailAddress: data.email ? [data.email] : undefined,
      publicMetadata: { role: data.role },
    });
    // Optionally mirror in a local Admin table for administration role
    const roleEnum = data.role === 'finance' ? 'FINANCE' : 'ADMINISTRATION';
    await prisma.staffUser.create({ data: { username: data.username, name: data.name, surname: data.surname, email: data.email || null, phone: data.phone || null, img: data.img || null, salary: data.salary ?? null, role: roleEnum as any, clerkId: user.id } });
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateStaffUser = async (
  currentState: CurrentState,
  data: { id: number; username: string; password?: string; role: 'finance' | 'administration' | 'administrateur' | 'directeur'; clerkId?: string; name: string; surname: string; email?: string | null; phone?: string | null; img?: string | null; salary?: number | null }
) => {
  try {
    if (data.clerkId) {
      await clerkClient.users.updateUser(data.clerkId, {
        username: data.username,
        ...(data.password ? { password: data.password } : {}),
        firstName: data.name,
        lastName: data.surname,
        publicMetadata: { role: data.role },
      });
    }
    const roleEnum = data.role === 'finance' ? 'FINANCE' : 'ADMINISTRATION';
    await prisma.staffUser.update({ where: { id: data.id }, data: { username: data.username, name: data.name, surname: data.surname, email: data.email || null, phone: data.phone || null, img: data.img || null, salary: data.salary ?? null, role: roleEnum as any } });
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteStaffUser = async (
  currentState: CurrentState,
  data: FormData
) => {
  const id = data.get('id') as string;
  try {
    const staff = await prisma.staffUser.findUnique({ where: { id: parseInt(id) } });
    if (staff?.clerkId) {
      try { await clerkClient.users.deleteUser(staff.clerkId); } catch { }
    }
    await prisma.staffUser.delete({ where: { id: parseInt(id) } });
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

// Event Actions
export const createEvent = async (
  currentState: CurrentState,
  data: { title: string; description: string; startTime: Date; endTime: Date; classId?: number | null }
) => {
  try {
    const event = await prisma.event.create({
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        classId: data.classId,
      },
    });

    // Notify students and parents
    try {
      if (data.classId) {
        await notifyClassStudents({
          classId: data.classId,
          title: "Nouvel événement",
          message: `${data.title} - ${new Date(data.startTime).toLocaleDateString('fr-FR')}`,
          type: "info",
          priority: "medium",
          actionUrl: `/list/events`,
        });
      }
    } catch (notifErr) {
      console.error("Error sending event notification:", notifErr);
    }

    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const updateEvent = async (
  currentState: CurrentState,
  data: { id: number; title: string; description: string; startTime: Date; endTime: Date; classId?: number | null }
) => {
  try {
    await prisma.event.update({
      where: { id: data.id },
      data: {
        title: data.title,
        description: data.description,
        startTime: data.startTime,
        endTime: data.endTime,
        classId: data.classId,
      },
    });
    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};

export const deleteEvent = async (
  currentState: CurrentState,
  data: { id: number }
) => {
  try {
    await prisma.event.delete({
      where: { id: data.id },
    });
    revalidatePath("/list/events");
    return { success: true, error: false };
  } catch (err: any) {
    console.log(err);
    return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
  }
};
