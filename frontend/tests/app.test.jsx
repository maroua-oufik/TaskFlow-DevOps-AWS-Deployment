import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import App from "../src/App.jsx";

const makeTask = (overrides = {}) => ({
    id: 1,
    title: "Préparer la présentation",
    description: "",
    status: "todo",
    created_at: "2026-01-01T10:00:00.000Z",
    ...overrides,
});

// Faux fetch : chaque test fournit ses réponses via un petit "routeur"
function mockApi(handler) {
    const fetchMock = vi.fn(async (url, options = {}) => {
        const { status = 200, body = {} } = handler(url, options);
        return { ok: status >= 200 && status < 300, status, json: async () => body };
    });
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
}

beforeEach(() => {
    vi.unstubAllGlobals();
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("TaskFlow Frontend", () => {
    test("affiche le titre et l'état vide quand il n'y a aucune tâche", async () => {
        mockApi(() => ({ body: [] }));
        render(<App />);

        expect(screen.getByRole("heading", { level: 2, name: "Mes tâches" })).toBeInTheDocument();
        expect(await screen.findByText("Votre liste est vide")).toBeInTheDocument();
    });

    test("affiche les tâches reçues de l'API avec leur statut", async () => {
        mockApi(() => ({
            body: [makeTask(), makeTask({ id: 2, title: "Envoyer le rapport", status: "done" })],
        }));
        render(<App />);

        expect(await screen.findByText("Préparer la présentation")).toBeInTheDocument();
        expect(screen.getByText("Envoyer le rapport")).toBeInTheDocument();
        expect(screen.getByText("À faire", { selector: "span.status" })).toBeInTheDocument();
        expect(screen.getByText("Terminée", { selector: "span.status" })).toBeInTheDocument();
    });

    test("affiche un message d'erreur si l'API est en panne", async () => {
        mockApi(() => ({ status: 500, body: { error: "Impossible de charger les tâches." } }));
        render(<App />);

        expect(await screen.findByRole("alert")).toHaveTextContent("Impossible de charger les tâches.");
    });

    test("ajoute une tâche via l'API", async () => {
        const created = makeTask({ id: 5, title: "Nouvelle tâche" });
        const fetchMock = mockApi((url, options) =>
            options.method === "POST" ? { status: 201, body: created } : { body: [] }
        );
        render(<App />);
        await screen.findByText("Votre liste est vide");

        fireEvent.change(screen.getByPlaceholderText(/Préparer la présentation/), {
            target: { value: "Nouvelle tâche" },
        });
        fireEvent.click(screen.getByRole("button", { name: /Ajouter la tâche/ }));

        expect(await screen.findByText("Nouvelle tâche")).toBeInTheDocument();
        const post = fetchMock.mock.calls.find(([, options]) => options?.method === "POST");
        expect(post[0]).toMatch(/\/tasks$/);
        expect(JSON.parse(post[1].body).title).toBe("Nouvelle tâche");
    });

    test("termine une tâche (PATCH du statut)", async () => {
        const fetchMock = mockApi((url, options) =>
            options.method === "PATCH"
                ? { body: makeTask({ status: "done" }) }
                : { body: [makeTask()] }
        );
        render(<App />);
        await screen.findByText("Préparer la présentation");

        fireEvent.click(screen.getByRole("button", { name: "Marquer terminée" }));

        await waitFor(() =>
            expect(screen.getByText("Terminée", { selector: "span.status" })).toBeInTheDocument()
        );
        const patch = fetchMock.mock.calls.find(([, options]) => options?.method === "PATCH");
        expect(patch[0]).toMatch(/\/tasks\/1\/status$/);
        expect(JSON.parse(patch[1].body)).toEqual({ status: "done" });
    });

    test("supprime une tâche (DELETE)", async () => {
        const fetchMock = mockApi((url, options) =>
            options.method === "DELETE" ? { body: { message: "ok" } } : { body: [makeTask()] }
        );
        render(<App />);
        await screen.findByText("Préparer la présentation");

        fireEvent.click(screen.getByRole("button", { name: "Supprimer la tâche" }));

        await waitFor(() =>
            expect(screen.queryByText("Préparer la présentation")).not.toBeInTheDocument()
        );
        expect(fetchMock.mock.calls.some(([, options]) => options?.method === "DELETE")).toBe(true);
    });
});
