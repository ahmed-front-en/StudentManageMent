import express, { Request, Response, NextFunction } from 'express';
import { GetStudent } from './Routes/GetStudent';
import { PostStudent } from './Routes/PostStudent';

export class Server {
    private app: express.Express;
    private port: number;
    private getStudent: GetStudent;
    private postStudent: PostStudent;

    constructor(port: number = Number(process.env.PORT) || 3000) {
        this.app = express();
        this.port = port;
        this.getStudent = new GetStudent();
        this.postStudent = new PostStudent();

        this.configureMiddleware();
        this.setupRoutes();
        this.setupErrorHandling();
    }

    private configureMiddleware(): void {
        this.app.use(express.json());
        this.app.use(express.urlencoded({ extended: true }));
    }

    private setupRoutes(): void {
        // GET /students/:id -> handled by GetStudent
        this.app.get('/students/:id', this.getStudent.handleRequest.bind(this.getStudent));
        // POST /students -> handled by PostStudent
        this.app.post('/students', this.postStudent.handleRequest.bind(this.postStudent));
        
        // health route
        this.app.get('/health', (req: Request, res: Response) => {
            res.status(200).json({ status: 'ok' });
        });
    }

    private setupErrorHandling(): void {
        // basic error handler
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        this.app.use((err: any, req: Request, res: Response, next: NextFunction) => {
            console.error('Unhandled error:', err);
            res.status(500).json({ error: 'Internal Server Error' });
        });
    }

    public start(port?: number): void {
        const p = port ?? this.port;
        this.app.listen(p, () => {
            console.log(`Server listening on port ${p}`);
        });
    }

    public getApp(): express.Express {
        return this.app;
    }
}