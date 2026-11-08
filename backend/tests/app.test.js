// Le pool MySQL est remplacé par un faux : les tests ne dépendent d'aucune base de données.
jest.mock("../src/db", () => ({
    query: jest.fn(),
    execute: jest.fn(),
}));

const request = require("supertest");
const pool = require("../src/db");
const app = require("../src/app");

const sampleTask = {
    id: 1,
    title: "Préparer la présentation",
    description: "",
    status: "todo",
    created_at: "2026-01-01T10:00:00.000Z",
};

beforeEach(() => {
    jest.resetAllMocks();
    // Les routes en erreur appellent console.error : on garde la sortie propre.
    jest.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
    jest.restoreAllMocks();
});

describe("GET /api/health", () => {
    test("renvoie 200 quand MySQL répond", async () => {
        pool.query.mockResolvedValue([[{ 1: 1 }]]);

        const response = await request(app).get("/api/health");

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("ok");
        expect(response.body.database).toBe("connected");
    });

    test("renvoie 503 quand MySQL est injoignable", async () => {
        pool.query.mockRejectedValue(new Error("ECONNREFUSED"));

        const response = await request(app).get("/api/health");

        expect(response.status).toBe(503);
        expect(response.body.database).toBe("disconnected");
    });
});

describe("GET /api/tasks", () => {
    test("renvoie la liste des tâches", async () => {
        pool.query.mockResolvedValue([[sampleTask]]);

        const response = await request(app).get("/api/tasks");

        expect(response.status).toBe(200);
        expect(response.body).toEqual([sampleTask]);
    });

    test("renvoie 500 si la base échoue", async () => {
        pool.query.mockRejectedValue(new Error("boom"));

        const response = await request(app).get("/api/tasks");

        expect(response.status).toBe(500);
        expect(response.body.error).toBeDefined();
    });
});

describe("POST /api/tasks", () => {
    test("refuse une tâche sans titre", async () => {
        const response = await request(app).post("/api/tasks").send({ title: "   " });

        expect(response.status).toBe(400);
        expect(pool.execute).not.toHaveBeenCalled();
    });

    test("crée une tâche et renvoie 201", async () => {
        pool.execute
            .mockResolvedValueOnce([{ insertId: 1 }])
            .mockResolvedValueOnce([[sampleTask]]);

        const response = await request(app)
            .post("/api/tasks")
            .send({ title: "  Préparer la présentation  " });

        expect(response.status).toBe(201);
        expect(response.body).toEqual(sampleTask);
        // Le titre est nettoyé avant l'insertion
        expect(pool.execute.mock.calls[0][1]).toEqual(["Préparer la présentation", ""]);
    });
});

describe("PATCH /api/tasks/:id/status", () => {
    test("refuse un statut invalide", async () => {
        const response = await request(app).patch("/api/tasks/1/status").send({ status: "nope" });

        expect(response.status).toBe(400);
        expect(pool.execute).not.toHaveBeenCalled();
    });

    test("renvoie 404 si la tâche n'existe pas", async () => {
        pool.execute.mockResolvedValueOnce([{ affectedRows: 0 }]);

        const response = await request(app).patch("/api/tasks/99/status").send({ status: "done" });

        expect(response.status).toBe(404);
    });

    test("met à jour le statut", async () => {
        const done = { ...sampleTask, status: "done" };
        pool.execute
            .mockResolvedValueOnce([{ affectedRows: 1 }])
            .mockResolvedValueOnce([[done]]);

        const response = await request(app).patch("/api/tasks/1/status").send({ status: "done" });

        expect(response.status).toBe(200);
        expect(response.body.status).toBe("done");
    });
});

describe("DELETE /api/tasks/:id", () => {
    test("renvoie 404 si la tâche n'existe pas", async () => {
        pool.execute.mockResolvedValueOnce([{ affectedRows: 0 }]);

        const response = await request(app).delete("/api/tasks/99");

        expect(response.status).toBe(404);
    });

    test("supprime la tâche", async () => {
        pool.execute.mockResolvedValueOnce([{ affectedRows: 1 }]);

        const response = await request(app).delete("/api/tasks/1");

        expect(response.status).toBe(200);
        expect(response.body.message).toBeDefined();
    });
});
