require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", async (_req, res) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ok", database: "connected", message: "API accessible" });
    } catch {
        res.status(503).json({ status: "error", database: "disconnected", message: "Connexion MySQL impossible" });
    }
});

app.get("/api/tasks", async (_req, res) => {
    try {
        const [rows] = await pool.query("SELECT id, title, description, status, created_at FROM tasks ORDER BY created_at DESC");
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Impossible de charger les tâches." });
    }
});

app.post("/api/tasks", async (req, res) => {
    const { title, description = "" } = req.body;
    if (!title || !String(title).trim()) return res.status(400).json({ error: "Le titre est obligatoire." });
    try {
        const [result] = await pool.execute(
        "INSERT INTO tasks (title, description, status) VALUES (?, ?, 'todo')",
        [String(title).trim(), String(description).trim()]
        );
        const [rows] = await pool.execute("SELECT id, title, description, status, created_at FROM tasks WHERE id = ?", [result.insertId]);
        res.status(201).json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Impossible de créer la tâche." });
    }
});

app.patch("/api/tasks/:id/status", async (req, res) => {
    const { status } = req.body;
    if (!["todo", "done"].includes(status)) return res.status(400).json({ error: "Statut invalide." });
    try {
        const [result] = await pool.execute("UPDATE tasks SET status = ? WHERE id = ?", [status, req.params.id]);
        if (!result.affectedRows) return res.status(404).json({ error: "Tâche introuvable." });
        const [rows] = await pool.execute("SELECT id, title, description, status, created_at FROM tasks WHERE id = ?", [req.params.id]);
        res.json(rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Impossible de modifier le statut." });
    }
});

app.delete("/api/tasks/:id", async (req, res) => {
    try {
        const [result] = await pool.execute("DELETE FROM tasks WHERE id = ?", [req.params.id]);
        if (!result.affectedRows) return res.status(404).json({ error: "Tâche introuvable." });
        res.json({ message: "Tâche supprimée." });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Impossible de supprimer la tâche." });
    }
});

// En production, Express sert aussi le build React.
if (process.env.NODE_ENV === "production") {
    const dist = path.join(__dirname, "../../frontend/dist");
    app.use(express.static(dist));
    app.get("*", (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

module.exports = app;
