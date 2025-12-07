import * as fs from 'fs';
import * as path from 'path';

export class Student {
    private id: number;
    private name: string;
    private email: string;
    private age: number;
    private isActive: boolean;
    
    constructor(id: number, name: string, email: string, age: number, isActive: boolean) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.age = age;
        this.isActive = isActive;
    }
    
    // Getters
    public getId(): number { return this.id; }
    public getName(): string { return this.name; }
    public getEmail(): string { return this.email; }
    public getAge(): number { return this.age; }
    public getIsActive(): boolean { return this.isActive; }

    // Setters
    public setId(id: number): void { this.id = id; }
    public setName(name: string): void { this.name = name; }
    public setEmail(email: string): void { this.email = email; }
    public setAge(age: number): void { this.age = age; }
    public setIsActive(isActive: boolean): void { this.isActive = isActive; }

    public static getStudentFromDb(id: number): Student | null {
        // Candidate paths: when running from src (ts-node) vs running from dist (node dist)
        const candidates = [
            path.join(__dirname, 'data', 'students.json'),                         // e.g. src/Models/data/students.json or dist/Models/data/students.json
            path.join(process.cwd(), 'src', 'Models', 'data', 'students.json'),    // project root + src
            path.join(process.cwd(), 'dist', 'Models', 'data', 'students.json')    // project root + dist
        ];

        let filePath: string | null = null;
        for (const p of candidates) {
            if (fs.existsSync(p)) {
                filePath = p;
                break;
            }
        }

        console.log('[getStudentFromDb] looking for students.json. candidates:', candidates);
        console.log('[getStudentFromDb] using filePath:', filePath);

        if (!filePath) {
            return null;
        }

        let raw: string;
        try {
            raw = fs.readFileSync(filePath, 'utf-8');
        } catch (err) {
            console.error('[getStudentFromDb] readFileSync error:', err);
            return null;
        }

        let students: any[];
        try {
            students = JSON.parse(raw);
        } catch (err) {
            console.error('[getStudentFromDb] JSON.parse error:', err);
            return null;
        }

        if (!Array.isArray(students)) {
            console.error('[getStudentFromDb] parsed JSON is not an array');
            return null;
        }

        console.log(`[getStudentFromDb] searching id=${id} among ${students.length} students`);

        for (let i = 0; i < students.length; i++) {
            const s = students[i];
            if (!s) continue;
            const sid = Number(s.id);
            if (!Number.isNaN(sid) && sid === id) {
                return new Student(
                    sid,
                    String(s.name ?? ''),
                    String(s.email ?? ''),
                    Number(s.age ?? 0),
                    Boolean(s.isActive ?? false)
                );
            }
        }

        return null;
    }
}
