import { Request, Response } from 'express';
import { updateCandidateStage } from '../presentation/controllers/candidateController';
import { updateCandidateInterviewStage } from '../application/services/candidateService';

jest.mock('../application/services/candidateService');
const mockUpdateStage = updateCandidateInterviewStage as jest.MockedFunction<typeof updateCandidateInterviewStage>;

const mockRequest = (params: Record<string, string> = {}, body: any = {}): Partial<Request> => ({
    params: params as any,
    body,
});

const mockResponse = (): Partial<Response> => {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('candidateController - updateCandidateStage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validación del parámetro id', () => {
        it('debe retornar 400 si el id no es numérico', async () => {
            const req = mockRequest({ id: 'abc' });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid candidate ID format' });
            expect(mockUpdateStage).not.toHaveBeenCalled();
        });

        it('debe truncar un id decimal con parseInt (1.5 → 1) y continuar', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5, candidateId: 1, positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1.5' }, { positionId: 1, interviewStepId: 3 });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            // parseInt('1.5') = 1, se llama al servicio con candidateId=1
            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, undefined, undefined);
        });

        it('debe retornar 400 si el id es una cadena vacía', async () => {
            const req = mockRequest({ id: '' });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid candidate ID format' });
        });
    });

    describe('validación del body', () => {
        it('debe retornar 400 si falta positionId', async () => {
            const req = mockRequest({ id: '1' }, { interviewStepId: 3 });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'positionId is required' });
        });

        it('debe retornar 400 si falta interviewStepId', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1 });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'interviewStepId is required' });
        });

        it('debe retornar 400 si positionId no es entero', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 'abc', interviewStepId: 3 });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid positionId format' });
        });

        it('debe retornar 400 si interviewStepId no es entero', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 1.5 });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid interviewStepId format' });
        });

        it('debe retornar 400 si score no es entero', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, score: 8.5 });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid score format' });
        });

        it('debe retornar 400 si score es un string', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, score: 'abc' });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid score format' });
        });

        it('debe retornar 400 si employeeId no es entero', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, employeeId: 1.5 });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid employeeId format' });
        });

        it('debe retornar 400 si employeeId es un string', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, employeeId: 'abc' });
            const res = mockResponse();

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid employeeId format' });
        });
    });

    describe('cuando el servicio lanza errores de negocio', () => {
        it('debe retornar 404 si el candidato no existe', async () => {
            const req = mockRequest({ id: '999' }, { positionId: 1, interviewStepId: 3 });
            const res = mockResponse();
            mockUpdateStage.mockRejectedValue({ statusCode: 404, message: 'Candidate not found' });

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({ error: 'Candidate not found' });
        });

        it('debe retornar 404 si la application no existe', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 999, interviewStepId: 3 });
            const res = mockResponse();
            mockUpdateStage.mockRejectedValue({ statusCode: 404, message: 'Application not found for this candidate and position' });

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({ error: 'Application not found for this candidate and position' });
        });

        it('debe retornar 400 si el candidato ya está en esa etapa', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 2 });
            const res = mockResponse();
            mockUpdateStage.mockRejectedValue({ statusCode: 400, message: 'Candidate is already in this interview stage' });

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Candidate is already in this interview stage' });
        });

        it('debe retornar 400 si la etapa no pertenece al flujo', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 99 });
            const res = mockResponse();
            mockUpdateStage.mockRejectedValue({ statusCode: 400, message: "Interview step does not belong to the position's interview flow" });

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: "Interview step does not belong to the position's interview flow" });
        });
    });

    describe('cuando la actualización es exitosa', () => {
        it('debe retornar 200 con el resultado del servicio', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 1,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3 });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            expect(res.json).toHaveBeenCalledWith(serviceResult);
            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, undefined, undefined);
        });

        it('debe pasar el score al servicio cuando se proporciona', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 1,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, score: 85 });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, 85, undefined);
            expect(res.json).toHaveBeenCalledWith(serviceResult);
        });

        it('debe pasar score y employeeId al servicio', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 1,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, score: 85, employeeId: 1 });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, 85, 1);
        });

        it('debe aceptar score con valor 0', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 1,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, score: 0 });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, 0, undefined);
        });

        it('debe tratar score null como undefined', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 1,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, score: null });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, undefined, undefined);
        });

        it('debe tratar employeeId null como undefined', async () => {
            const serviceResult = {
                message: 'Interview stage updated successfully',
                application: {
                    id: 5,
                    candidateId: 1,
                    positionId: 1,
                    previousInterviewStep: { id: 2, name: 'HR Interview' },
                    currentInterviewStep: { id: 3, name: 'Technical Interview' },
                },
            };
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3, employeeId: null });
            const res = mockResponse();
            mockUpdateStage.mockResolvedValue(serviceResult);

            await updateCandidateStage(req as Request, res as Response);

            expect(mockUpdateStage).toHaveBeenCalledWith(1, 1, 3, undefined, undefined);
        });
    });

    describe('cuando ocurre un error inesperado', () => {
        it('debe retornar 500 si el servicio lanza un Error genérico', async () => {
            const req = mockRequest({ id: '1' }, { positionId: 1, interviewStepId: 3 });
            const res = mockResponse();
            mockUpdateStage.mockRejectedValue(new Error('Unexpected'));

            await updateCandidateStage(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
        });
    });
});
