import { Request, Response } from 'express';
import { Student } from '../Models/Student';

export class GetStudent {
    public handleRequest(req: Request, res: Response): void {
        const rawId = req.params?.id ?? req.query?.id;
        const id = Number(rawId);

        if (rawId === undefined || rawId === null || Number.isNaN(id)) {
            res.status(400).json({ error: 'Invalid or missing id parameter' });
            return;
        }

        const student = Student.getStudentFromDb(id);
        if (!student) {
            res.status(404).json({ error: 'Student not found' });
            return;
        }

        res.status(200).json({
            id: student.getId(),
            name: student.getName(),
            email: student.getEmail(),
            age: student.getAge(),
            isActive: student.getIsActive()
        });
    }
}