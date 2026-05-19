// Mock de PrismaClient - usar var para que se hoistee junto con jest.mock
const mockPositionFindUnique = jest.fn();
const mockApplicationFindMany = jest.fn();

jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn(() => ({
        position: { findUnique: (...args: any[]) => mockPositionFindUnique(...args) },
        application: { findMany: (...args: any[]) => mockApplicationFindMany(...args) },
    })),
}));

import { getCandidatesByPosition } from '../application/services/positionService';

describe('positionService - getCandidatesByPosition', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('cuando la posición no existe', () => {
        it('debe retornar null', async () => {
            mockPositionFindUnique.mockResolvedValue(null);

            const result = await getCandidatesByPosition(999);

            expect(result).toBeNull();
            expect(mockPositionFindUnique).toHaveBeenCalledWith({
                where: { id: 999 },
                select: { id: true, title: true },
            });
            expect(mockApplicationFindMany).not.toHaveBeenCalled();
        });
    });

    describe('cuando la posición existe pero no tiene candidatos', () => {
        it('debe retornar la posición con un array de candidatos vacío', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 5, title: 'QA Engineer' });
            mockApplicationFindMany.mockResolvedValue([]);

            const result = await getCandidatesByPosition(5);

            expect(result).toEqual({
                positionId: 5,
                positionTitle: 'QA Engineer',
                candidates: [],
            });
        });
    });

    describe('cuando la posición tiene candidatos con scores', () => {
        it('debe calcular correctamente el averageScore', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Senior Backend Developer' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 10, firstName: 'Juan', lastName: 'García' },
                    interviewStep: { name: 'Technical Interview' },
                    interviews: [
                        { score: 4 },
                        { score: 5 },
                        { score: 3 },
                    ],
                },
            ]);

            const result = await getCandidatesByPosition(1);

            expect(result).toEqual({
                positionId: 1,
                positionTitle: 'Senior Backend Developer',
                candidates: [
                    {
                        candidateId: 10,
                        fullName: 'Juan García',
                        currentInterviewStep: 'Technical Interview',
                        averageScore: 4,
                    },
                ],
            });
        });

        it('debe redondear el averageScore a 2 decimales', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Dev' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 1, firstName: 'Ana', lastName: 'Ruiz' },
                    interviewStep: { name: 'HR Interview' },
                    interviews: [
                        { score: 3 },
                        { score: 4 },
                        { score: 5 },
                    ],
                },
            ]);

            const result = await getCandidatesByPosition(1);

            expect(result!.candidates[0].averageScore).toBe(4);
        });

        it('debe manejar un score de valor 0 correctamente (no confundirlo con null)', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Dev' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 1, firstName: 'Pedro', lastName: 'Díaz' },
                    interviewStep: { name: 'Technical' },
                    interviews: [
                        { score: 0 },
                        { score: 4 },
                    ],
                },
            ]);

            const result = await getCandidatesByPosition(1);

            expect(result!.candidates[0].averageScore).toBe(2);
        });
    });

    describe('cuando el candidato no tiene scores', () => {
        it('debe retornar averageScore como null si no hay entrevistas', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Dev' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 15, firstName: 'María', lastName: 'López' },
                    interviewStep: { name: 'HR Interview' },
                    interviews: [],
                },
            ]);

            const result = await getCandidatesByPosition(1);

            expect(result!.candidates[0].averageScore).toBeNull();
        });

        it('debe retornar averageScore como null si todas las entrevistas tienen score null', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Dev' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 20, firstName: 'Carlos', lastName: 'Pérez' },
                    interviewStep: { name: 'Technical' },
                    interviews: [
                        { score: null },
                        { score: null },
                    ],
                },
            ]);

            const result = await getCandidatesByPosition(1);

            expect(result!.candidates[0].averageScore).toBeNull();
        });
    });

    describe('cuando hay scores mixtos (algunos null)', () => {
        it('debe calcular el promedio solo con los scores no nulos', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 1, title: 'Dev' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 30, firstName: 'Laura', lastName: 'Martín' },
                    interviewStep: { name: 'Final' },
                    interviews: [
                        { score: 4 },
                        { score: null },
                        { score: 6 },
                    ],
                },
            ]);

            const result = await getCandidatesByPosition(1);

            expect(result!.candidates[0].averageScore).toBe(5);
        });
    });

    describe('cuando hay múltiples candidatos', () => {
        it('debe retornar todos los candidatos con sus datos correctos', async () => {
            mockPositionFindUnique.mockResolvedValue({ id: 2, title: 'Frontend Developer' });
            mockApplicationFindMany.mockResolvedValue([
                {
                    candidate: { id: 10, firstName: 'Juan', lastName: 'García' },
                    interviewStep: { name: 'Technical Interview' },
                    interviews: [{ score: 4 }, { score: 5 }],
                },
                {
                    candidate: { id: 15, firstName: 'María', lastName: 'López' },
                    interviewStep: { name: 'HR Interview' },
                    interviews: [],
                },
                {
                    candidate: { id: 20, firstName: 'Pedro', lastName: 'Sánchez' },
                    interviewStep: { name: 'Final Review' },
                    interviews: [{ score: 3 }, { score: null }, { score: 5 }],
                },
            ]);

            const result = await getCandidatesByPosition(2);

            expect(result).toEqual({
                positionId: 2,
                positionTitle: 'Frontend Developer',
                candidates: [
                    {
                        candidateId: 10,
                        fullName: 'Juan García',
                        currentInterviewStep: 'Technical Interview',
                        averageScore: 4.5,
                    },
                    {
                        candidateId: 15,
                        fullName: 'María López',
                        currentInterviewStep: 'HR Interview',
                        averageScore: null,
                    },
                    {
                        candidateId: 20,
                        fullName: 'Pedro Sánchez',
                        currentInterviewStep: 'Final Review',
                        averageScore: 4,
                    },
                ],
            });
        });
    });

    describe('cuando Prisma lanza un error', () => {
        it('debe propagar la excepción', async () => {
            mockPositionFindUnique.mockRejectedValue(new Error('Database connection failed'));

            await expect(getCandidatesByPosition(1)).rejects.toThrow('Database connection failed');
        });
    });
});
