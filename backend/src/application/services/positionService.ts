import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const getCandidatesByPosition = async (positionId: number) => {
    const position = await prisma.position.findUnique({
        where: { id: positionId },
        select: { id: true, title: true }
    });

    if (!position) {
        return null;
    }

    const applications = await prisma.application.findMany({
        where: { positionId },
        include: {
            candidate: {
                select: { id: true, firstName: true, lastName: true }
            },
            interviewStep: {
                select: { name: true }
            },
            interviews: {
                select: { score: true }
            }
        }
    });

    const candidates = applications.map(app => {
        const scores = app.interviews
            .map(i => i.score)
            .filter((s): s is number => s !== null);

        return {
            candidateId: app.candidate.id,
            fullName: `${app.candidate.firstName} ${app.candidate.lastName}`,
            currentInterviewStep: app.interviewStep.name,
            averageScore: scores.length > 0
                ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) / 100
                : null
        };
    });

    return {
        positionId: position.id,
        positionTitle: position.title,
        candidates
    };
};
