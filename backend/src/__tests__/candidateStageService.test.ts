const mockCandidateFindUnique = jest.fn();
const mockApplicationFindFirst = jest.fn();
const mockInterviewStepFindFirst = jest.fn();
const mockApplicationUpdate = jest.fn();
const mockInterviewUpdateMany = jest.fn();
const mockInterviewFindMany = jest.fn();
const mockInterviewCreate = jest.fn();

const txClient = {
    application: { update: (...args: any[]) => mockApplicationUpdate(...args) },
    interview: {
        updateMany: (...args: any[]) => mockInterviewUpdateMany(...args),
        create: (...args: any[]) => mockInterviewCreate(...args),
    },
};

jest.mock('@prisma/client', () => ({
    PrismaClient: jest.fn(() => ({
        candidate: { findUnique: (...args: any[]) => mockCandidateFindUnique(...args) },
        application: {
            findFirst: (...args: any[]) => mockApplicationFindFirst(...args),
            update: (...args: any[]) => mockApplicationUpdate(...args),
        },
        interviewStep: { findFirst: (...args: any[]) => mockInterviewStepFindFirst(...args) },
        interview: {
            findMany: (...args: any[]) => mockInterviewFindMany(...args),
            updateMany: (...args: any[]) => mockInterviewUpdateMany(...args),
            create: (...args: any[]) => mockInterviewCreate(...args),
        },
        $transaction: (fn: any) => fn(txClient),
    })),
}));

import { updateCandidateInterviewStage } from '../application/services/candidateService';

describe('candidateService - updateCandidateInterviewStage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('cuando el candidato no existe', () => {
        it('debe lanzar error 404', async () => {
            mockCandidateFindUnique.mockResolvedValue(null);

            await expect(updateCandidateInterviewStage(999, 1, 3))
                .rejects.toEqual({ statusCode: 404, message: 'Candidate not found' });

            expect(mockApplicationFindFirst).not.toHaveBeenCalled();
        });
    });

    describe('cuando la application no existe', () => {
        it('debe lanzar error 404', async () => {
            mockCandidateFindUnique.mockResolvedValue({ id: 1 });
            mockApplicationFindFirst.mockResolvedValue(null);

            await expect(updateCandidateInterviewStage(1, 999, 3))
                .rejects.toEqual({ statusCode: 404, message: 'Application not found for this candidate and position' });

            expect(mockInterviewStepFindFirst).not.toHaveBeenCalled();
        });
    });

    describe('cuando el candidato ya está en esa etapa', () => {
        it('debe lanzar error 400', async () => {
            mockCandidateFindUnique.mockResolvedValue({ id: 1 });
            mockApplicationFindFirst.mockResolvedValue({
                id: 5,
                currentInterviewStep: 3,
                interviewStep: { id: 3, name: 'Technical Interview' },
                position: { interviewFlowId: 1 },
            });

            await expect(updateCandidateInterviewStage(1, 1, 3))
                .rejects.toEqual({ statusCode: 400, message: 'Candidate is already in this interview stage' });

            expect(mockInterviewStepFindFirst).not.toHaveBeenCalled();
        });
    });

    describe('cuando la etapa no pertenece al flujo de la posición', () => {
        it('debe lanzar error 400', async () => {
            mockCandidateFindUnique.mockResolvedValue({ id: 1 });
            mockApplicationFindFirst.mockResolvedValue({
                id: 5,
                currentInterviewStep: 2,
                interviewStep: { id: 2, name: 'HR Interview' },
                position: { interviewFlowId: 1 },
            });
            mockInterviewStepFindFirst.mockResolvedValue(null);

            await expect(updateCandidateInterviewStage(1, 1, 99))
                .rejects.toEqual({ statusCode: 400, message: "Interview step does not belong to the position's interview flow" });
        });
    });

    describe('cuando la actualización es exitosa', () => {
        const applicationMock = {
            id: 5,
            currentInterviewStep: 2,
            interviewStep: { id: 2, name: 'HR Interview' },
            position: { interviewFlowId: 1 },
        };
        const newStepMock = { id: 3, name: 'Technical Interview', interviewFlowId: 1 };

        beforeEach(() => {
            mockCandidateFindUnique.mockResolvedValue({ id: 10 });
            mockApplicationFindFirst.mockResolvedValue(applicationMock);
            mockInterviewStepFindFirst.mockResolvedValue(newStepMock);
            mockApplicationUpdate.mockResolvedValue({});
        });

        it('debe retornar el resultado con etapa anterior y nueva', async () => {
            const result = await updateCandidateInterviewStage(10, 1, 3);

            expect(result).toEqual({
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 10,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            });
        });

        it('debe llamar a application.update con los parámetros correctos', async () => {
            await updateCandidateInterviewStage(10, 1, 3);

            expect(mockApplicationUpdate).toHaveBeenCalledWith({
                where: { id: 5 },
                data: { currentInterviewStep: 3 },
            });
        });

        it('debe validar la etapa contra el flujo correcto de la posición', async () => {
            await updateCandidateInterviewStage(10, 1, 3);

            expect(mockInterviewStepFindFirst).toHaveBeenCalledWith({
                where: { id: 3, interviewFlowId: 1 },
            });
        });

        it('no debe llamar a interview.findMany si no se envía score', async () => {
            await updateCandidateInterviewStage(10, 1, 3);

            expect(mockInterviewFindMany).not.toHaveBeenCalled();
            expect(mockInterviewUpdateMany).not.toHaveBeenCalled();
            expect(mockInterviewCreate).not.toHaveBeenCalled();
        });
    });

    describe('cuando se envía score con entrevistas previas existentes', () => {
        const applicationMock = {
            id: 5,
            currentInterviewStep: 2,
            interviewStep: { id: 2, name: 'HR Interview' },
            position: { interviewFlowId: 1 },
        };
        const newStepMock = { id: 3, name: 'Technical Interview', interviewFlowId: 1 };

        beforeEach(() => {
            mockCandidateFindUnique.mockResolvedValue({ id: 10 });
            mockApplicationFindFirst.mockResolvedValue(applicationMock);
            mockInterviewStepFindFirst.mockResolvedValue(newStepMock);
            mockApplicationUpdate.mockResolvedValue({});
            mockInterviewFindMany.mockResolvedValue([{ id: 1 }]);
            mockInterviewUpdateMany.mockResolvedValue({ count: 1 });
        });

        it('debe actualizar el score en las entrevistas del paso anterior', async () => {
            await updateCandidateInterviewStage(10, 1, 3, 85);

            expect(mockInterviewFindMany).toHaveBeenCalledWith({
                where: { applicationId: 5, interviewStepId: 2 },
            });
            expect(mockInterviewUpdateMany).toHaveBeenCalledWith({
                where: { applicationId: 5, interviewStepId: 2 },
                data: { score: 85 },
            });
            expect(mockInterviewCreate).not.toHaveBeenCalled();
        });

        it('debe actualizar el score con valor 0', async () => {
            await updateCandidateInterviewStage(10, 1, 3, 0);

            expect(mockInterviewUpdateMany).toHaveBeenCalledWith({
                where: { applicationId: 5, interviewStepId: 2 },
                data: { score: 0 },
            });
        });

        it('debe retornar el resultado correctamente cuando se envía score', async () => {
            const result = await updateCandidateInterviewStage(10, 1, 3, 85);

            expect(result).toEqual({
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 10,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            });
        });
    });

    describe('cuando se envía score sin entrevistas previas', () => {
        const applicationMock = {
            id: 5,
            currentInterviewStep: 2,
            interviewStep: { id: 2, name: 'HR Interview' },
            position: { interviewFlowId: 1 },
        };
        const newStepMock = { id: 3, name: 'Technical Interview', interviewFlowId: 1 };

        beforeEach(() => {
            mockCandidateFindUnique.mockResolvedValue({ id: 10 });
            mockApplicationFindFirst.mockResolvedValue(applicationMock);
            mockInterviewStepFindFirst.mockResolvedValue(newStepMock);
            mockApplicationUpdate.mockResolvedValue({});
            mockInterviewFindMany.mockResolvedValue([]);
        });

        it('debe crear un nuevo Interview si se envía employeeId', async () => {
            mockInterviewCreate.mockResolvedValue({ id: 99 });

            await updateCandidateInterviewStage(10, 1, 3, 85, 1);

            expect(mockInterviewCreate).toHaveBeenCalledWith({
                data: {
                    applicationId: 5,
                    interviewStepId: 2,
                    employeeId: 1,
                    interviewDate: expect.any(Date),
                    score: 85,
                },
            });
            expect(mockInterviewUpdateMany).not.toHaveBeenCalled();
        });

        it('debe lanzar error 400 si falta employeeId', async () => {
            await expect(updateCandidateInterviewStage(10, 1, 3, 85))
                .rejects.toEqual({
                    statusCode: 400,
                    message: 'employeeId is required when scoring a step without previous interviews',
                });

            expect(mockInterviewCreate).not.toHaveBeenCalled();
        });

        it('debe crear Interview con score 0 y employeeId', async () => {
            mockInterviewCreate.mockResolvedValue({ id: 100 });

            await updateCandidateInterviewStage(10, 1, 3, 0, 1);

            expect(mockInterviewCreate).toHaveBeenCalledWith({
                data: {
                    applicationId: 5,
                    interviewStepId: 2,
                    employeeId: 1,
                    interviewDate: expect.any(Date),
                    score: 0,
                },
            });
        });
    });

    describe('cuando Prisma lanza un error', () => {
        it('debe propagar la excepción', async () => {
            const dbError = new Error('Connection refused');
            mockCandidateFindUnique.mockRejectedValue(dbError);

            await expect(updateCandidateInterviewStage(1, 1, 3))
                .rejects.toThrow('Connection refused');
        });
    });
});
