import { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

export class PostStudent {
    public handleRequest(req: Request, res: Response): void {
        const { name, email, age, isActive } = req.body;

        if (!name || !email || age === undefined) {
            res.status(400).json({ error: 'Missing required fields: name, email, age' });
            return;
        }

        const parsedAge = Number(age);
        if (Number.isNaN(parsedAge)) {
            res.status(400).json({ error: 'Invalid age' });
            return;
        }

        // candidate paths (handles running from src (ts-node) or dist (built))
        const candidates = [
            path.join(__dirname, 'data', 'students.json'),
            path.join(process.cwd(), 'src', 'Models', 'data', 'students.json'),
            path.join(process.cwd(), 'dist', 'Models', 'data', 'students.json')
        ];

        let filePath: string | null = null;
        for (const p of candidates) {
            if (fs.existsSync(p)) {
                filePath = p;
                break;
            }
        }

        // if file not found, default to src path and ensure directory exists
        if (!filePath) {
            filePath = candidates[1];
            fs.mkdirSync(path.dirname(filePath), { recursive: true });
            fs.writeFileSync(filePath, '[]', 'utf-8');
        }

        try {
            const raw = fs.readFileSync(filePath, 'utf-8');
            let students: any[] = [];
            try {
                students = JSON.parse(raw);
            } catch {
                students = [];
            }

            if (!Array.isArray(students)) students = [];

            const ids = students.map(s => Number(s.id) || 0);
            const nextId = ids.length ? Math.max(...ids) + 1 : 1;

            const newStudent = {
                id: nextId,
                name: String(name),
                email: String(email),
                age: parsedAge,
                isActive: Boolean(isActive ?? false)
            };

            students.push(newStudent);
            fs.writeFileSync(filePath, JSON.stringify(students, null, 2), 'utf-8');

            res.status(201).json(newStudent);
        } catch (err) {
            console.error('[PostStudent] error:', err);
            res.status(500).json({ error: 'Failed to save student' });
        }
    }
}