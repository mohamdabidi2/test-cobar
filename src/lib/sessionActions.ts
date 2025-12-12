"use server";

// Session Management Actions

import { SessionSchema, PackSchema } from "./formValidationSchemas";
import prisma from "./prisma";

type CurrentState = { success: boolean; error: boolean };

export const createSession = async (
    currentState: CurrentState,
    data: SessionSchema
) => {
    try {
        // Get current user ID from context (you'll need to pass this from the form)
        const createdBy = data.createdBy || "system";

        await prisma.session.create({
            data: {
                name: data.name,
                startDate: data.startDate,
                endDate: data.endDate,
                status: data.status,
                createdBy,
            },
        });

        return { success: true, error: false };
    } catch (err: any) {
        console.log(err);
        return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
    }
};

export const updateSession = async (
    currentState: CurrentState,
    data: SessionSchema
) => {
    if (!data.id) {
        return { success: false, error: true };
    }
    try {
        await prisma.session.update({
            where: { id: data.id },
            data: {
                name: data.name,
                startDate: data.startDate,
                endDate: data.endDate,
                status: data.status,
            },
        });

        return { success: true, error: false };
    } catch (err: any) {
        console.log(err);
        return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
    }
};

export const deleteSession = async (
    currentState: CurrentState,
    data: FormData
) => {
    const id = data.get("id") as string;
    try {
        await prisma.session.delete({
            where: { id: parseInt(id) },
        });

        return { success: true, error: false };
    } catch (err: any) {
        console.log(err);
        return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
    }
};

// Pack Management Actions

export const createPack = async (
    currentState: CurrentState,
    data: PackSchema
) => {
    try {
        await prisma.pack.create({
            data: {
                packName: data.packName,
                description: data.description || null,
                amount: data.amount,
                sessionId: data.sessionId,
                ...(data.classIds && data.classIds.length > 0
                    ? { classes: { connect: data.classIds.map((id) => ({ id })) } }
                    : {}),
            },
        });

        return { success: true, error: false };
    } catch (err: any) {
        console.log(err);
        return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
    }
};

export const updatePack = async (
    currentState: CurrentState,
    data: PackSchema
) => {
    if (!data.id) {
        return { success: false, error: true };
    }
    try {
        await prisma.pack.update({
            where: { id: data.id },
            data: {
                packName: data.packName,
                description: data.description || null,
                amount: data.amount,
                sessionId: data.sessionId,
                ...(data.classIds
                    ? { classes: { set: data.classIds.map((id) => ({ id })) } }
                    : {}),
            },
        });

        return { success: true, error: false };
    } catch (err: any) {
        console.log(err);
        return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
    }
};

export const deletePack = async (
    currentState: CurrentState,
    data: FormData
) => {
    const id = data.get("id") as string;
    try {
        await prisma.pack.delete({
            where: { id: parseInt(id) },
        });

        return { success: true, error: false };
    } catch (err: any) {
        console.log(err);
        return { success: false, error: true, message: err?.message || 'Erreur serveur' } as any;
    }
};
