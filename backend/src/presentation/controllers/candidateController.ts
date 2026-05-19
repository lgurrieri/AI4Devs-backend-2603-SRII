import { Request, Response } from 'express';
import { addCandidate, findCandidateById, updateCandidateInterviewStage } from '../../application/services/candidateService';

export const addCandidateController = async (req: Request, res: Response) => {
    try {
        const candidateData = req.body;
        const candidate = await addCandidate(candidateData);
        res.status(201).json({ message: 'Candidate added successfully', data: candidate });
    } catch (error: unknown) {
        if (error instanceof Error) {
            res.status(400).json({ message: 'Error adding candidate', error: error.message });
        } else {
            res.status(400).json({ message: 'Error adding candidate', error: 'Unknown error' });
        }
    }
};

export const getCandidateById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid ID format' });
        }
        const candidate = await findCandidateById(id);
        if (!candidate) {
            return res.status(404).json({ error: 'Candidate not found' });
        }
        res.json(candidate);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};

export { addCandidate };

export const updateCandidateStage = async (req: Request, res: Response) => {
    try {
        const candidateId = parseInt(req.params.id);
        if (isNaN(candidateId)) {
            return res.status(400).json({ error: 'Invalid candidate ID format' });
        }

        const { positionId, interviewStepId, score, employeeId } = req.body;

        if (positionId === undefined || positionId === null) {
            return res.status(400).json({ error: 'positionId is required' });
        }
        if (interviewStepId === undefined || interviewStepId === null) {
            return res.status(400).json({ error: 'interviewStepId is required' });
        }
        if (!Number.isInteger(positionId)) {
            return res.status(400).json({ error: 'Invalid positionId format' });
        }
        if (!Number.isInteger(interviewStepId)) {
            return res.status(400).json({ error: 'Invalid interviewStepId format' });
        }
        if (score !== undefined && score !== null && !Number.isInteger(score)) {
            return res.status(400).json({ error: 'Invalid score format' });
        }
        if (employeeId !== undefined && employeeId !== null && !Number.isInteger(employeeId)) {
            return res.status(400).json({ error: 'Invalid employeeId format' });
        }

        const result = await updateCandidateInterviewStage(
            candidateId, positionId, interviewStepId,
            score ?? undefined, employeeId ?? undefined
        );
        res.json(result);
    } catch (error: any) {
        if (error.statusCode) {
            return res.status(error.statusCode).json({ error: error.message });
        }
        res.status(500).json({ error: 'Internal Server Error' });
    }
};