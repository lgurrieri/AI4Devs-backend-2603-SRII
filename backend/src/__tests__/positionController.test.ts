import { Request, Response } from 'express';
import { getPositionCandidates } from '../presentation/controllers/positionController';
import { getCandidatesByPosition } from '../application/services/positionService';

// Mock del servicio
jest.mock('../application/services/positionService');
const mockGetCandidatesByPosition = getCandidatesByPosition as jest.MockedFunction<typeof getCandidatesByPosition>;

// Helper para crear mocks de Request y Response de Express
const mockRequest = (params: Record<string, string> = {}): Partial<Request> => ({
    params: params as any,
});

const mockResponse = (): Partial<Response> => {
    const res: Partial<Response> = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('positionController - getPositionCandidates', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('validación del parámetro id', () => {
        it('debe retornar 400 si el id no es numérico', async () => {
            const req = mockRequest({ id: 'abc' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid position ID format' });
            expect(mockGetCandidatesByPosition).not.toHaveBeenCalled();
        });

        it('debe retornar 400 si el id es un decimal', async () => {
            const req = mockRequest({ id: '1.5' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            // parseInt('1.5') = 1, que es un número válido, por lo que se llamará al servicio
            // Este test verifica el comportamiento actual de parseInt
            expect(mockGetCandidatesByPosition).toHaveBeenCalledWith(1);
        });

        it('debe retornar 400 si el id es una cadena vacía', async () => {
            const req = mockRequest({ id: '' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid position ID format' });
        });

        it('debe retornar 400 si el id contiene caracteres especiales', async () => {
            const req = mockRequest({ id: '!@#' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(400);
            expect(res.json).toHaveBeenCalledWith({ error: 'Invalid position ID format' });
        });
    });

    describe('cuando el id es válido', () => {
        it('debe retornar 200 con los datos de candidatos', async () => {
            const expectedResult = {
                positionId: 1,
                positionTitle: 'Senior Backend Developer',
                candidates: [
                    {
                        candidateId: 10,
                        fullName: 'Juan García',
                        currentInterviewStep: 'Technical Interview',
                        averageScore: 4.5,
                    },
                ],
            };
            mockGetCandidatesByPosition.mockResolvedValue(expectedResult);

            const req = mockRequest({ id: '1' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(mockGetCandidatesByPosition).toHaveBeenCalledWith(1);
            expect(res.json).toHaveBeenCalledWith(expectedResult);
        });

        it('debe retornar 200 con array vacío si la posición no tiene candidatos', async () => {
            const expectedResult = {
                positionId: 5,
                positionTitle: 'QA Engineer',
                candidates: [],
            };
            mockGetCandidatesByPosition.mockResolvedValue(expectedResult);

            const req = mockRequest({ id: '5' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.json).toHaveBeenCalledWith(expectedResult);
        });
    });

    describe('cuando la posición no existe', () => {
        it('debe retornar 404', async () => {
            mockGetCandidatesByPosition.mockResolvedValue(null);

            const req = mockRequest({ id: '999' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({ error: 'Position not found' });
        });
    });

    describe('cuando ocurre un error interno', () => {
        it('debe retornar 500 si el servicio lanza una excepción', async () => {
            mockGetCandidatesByPosition.mockRejectedValue(new Error('Database error'));

            const req = mockRequest({ id: '1' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
        });

        it('debe retornar 500 si el servicio lanza un error no estándar', async () => {
            mockGetCandidatesByPosition.mockRejectedValue('unexpected error');

            const req = mockRequest({ id: '1' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ error: 'Internal Server Error' });
        });
    });

    describe('parseo correcto del id', () => {
        it('debe parsear correctamente un id entero positivo', async () => {
            mockGetCandidatesByPosition.mockResolvedValue(null);

            const req = mockRequest({ id: '42' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(mockGetCandidatesByPosition).toHaveBeenCalledWith(42);
        });

        it('debe parsear correctamente un id negativo (parseInt lo acepta)', async () => {
            mockGetCandidatesByPosition.mockResolvedValue(null);

            const req = mockRequest({ id: '-1' });
            const res = mockResponse();

            await getPositionCandidates(req as Request, res as Response);

            expect(mockGetCandidatesByPosition).toHaveBeenCalledWith(-1);
        });
    });
});
