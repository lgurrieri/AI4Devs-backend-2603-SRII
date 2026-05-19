import { Request, Response } from 'express';
import { getCandidatesByPosition } from '../../application/services/positionService';

export const getPositionCandidates = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            return res.status(400).json({ error: 'Invalid position ID format' });
        }
        const result = await getCandidatesByPosition(id);
        if (!result) {
            return res.status(404).json({ error: 'Position not found' });
        }
        res.json(result);
    } catch (error) {
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
