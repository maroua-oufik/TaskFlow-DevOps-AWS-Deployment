import { useEffect, useMemo, useState } from "react";
import { Check, CheckCircle2, Circle, ClipboardList, Plus, Trash2, ListTodo, LoaderCircle } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "/api";

async function request(url, options = {}) {
  const response = await fetch(`${API}${url}`, {
    headers: { "Content-Type": "application/json" }, ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Une erreur est survenue.");
  return data;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Chargement initial : tout le setState se fait après un "await" (pas de setState synchrone dans l'effet)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await request("/tasks");
        if (!cancelled) { setTasks(data); setError(""); }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  async function addTask(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setBusy(true);
    try {
      const created = await request("/tasks", { method: "POST", body: JSON.stringify({ title, description }) });
      setTasks(current => [created, ...current]);
      setTitle(""); setDescription("");
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function toggleTask(task) {
    try {
      const updated = await request(`/tasks/${task.id}/status`, {
        method: "PATCH", body: JSON.stringify({ status: task.status === "done" ? "todo" : "done" })
      });
      setTasks(current => current.map(t => t.id === task.id ? updated : t));
    } catch (e) { setError(e.message); }
  }

  async function deleteTask(id) {
    try {
      await request(`/tasks/${id}`, { method: "DELETE" });
      setTasks(current => current.filter(t => t.id !== id));
    } catch (e) { setError(e.message); }
  }

  const filtered = useMemo(() => tasks.filter(t =>
    filter === "all" || (filter === "todo" ? t.status === "todo" : t.status === "done")
  ), [tasks, filter]);
  const completed = tasks.filter(t => t.status === "done").length;
  const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  return <main className="page">
    <header className="topbar"><div className="brand"><span className="brand-icon"><ClipboardList size={21}/></span><span>Task<span className="brand-accent">Flow</span></span></div><span className="top-label">ORGANISEZ VOTRE QUOTIDIEN</span></header>
    <section className="hero">
      <div><div className="eyebrow">VOTRE ESPACE DE TRAVAIL</div><h1>Faites avancer<br/><span>vos projets.</span></h1><p>Une chose à la fois. Gardez le cap et accomplissez vos objectifs.</p></div>
      <div className="progress-card"><div className="progress-top"><span>Votre progression</span><CheckCircle2 size={19}/></div><div className="progress-number">{percent}<small>%</small></div><div className="progress-track"><span style={{width:`${percent}%`}}/></div><div className="progress-bottom"><span>{completed} terminée{completed > 1 ? "s" : ""}</span><span>{tasks.length} tâche{tasks.length > 1 ? "s" : ""} au total</span></div></div>
    </section>
    <section className="content">
      <div className="section-heading"><div><div className="eyebrow">PLANIFICATION</div><h2>Mes tâches</h2></div><span className="task-count">{tasks.length} tâche{tasks.length > 1 ? "s" : ""}</span></div>
      <form className="add-card" onSubmit={addTask}>
        <div className="form-title"><span className="plus-icon"><Plus size={18}/></span><div><strong>Ajouter une tâche</strong><small>Notez ce que vous souhaitez accomplir.</small></div></div>
        <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Ex. Préparer la présentation..." maxLength="180" required />
        <textarea value={description} onChange={e=>setDescription(e.target.value)} placeholder="Description (facultative)" rows="2"/>
        <button className="add-button" disabled={busy || !title.trim()}>{busy ? <LoaderCircle className="spin" size={17}/> : <Plus size={18}/>} Ajouter la tâche</button>
      </form>
      {error && <div className="error" role="alert">{error} <button onClick={()=>setError("")}>×</button></div>}
      <div className="filters">
        <div className="filter-tabs">
          {[["all","Toutes"],["todo","À faire"],["done","Terminées"]].map(([key,label])=><button key={key} className={filter===key?"active":""} onClick={()=>setFilter(key)}>{label}{key==="all" ? ` (${tasks.length})` : key==="todo" ? ` (${tasks.length-completed})` : ` (${completed})`}</button>)}
        </div>
        <span className="sort-label"><ListTodo size={15}/> Les plus récentes</span>
      </div>
      <div className="task-list">
        {loading ? <div className="empty"><LoaderCircle className="spin" size={24}/><p>Chargement des tâches...</p></div> :
         filtered.length === 0 ? <div className="empty"><div className="empty-icon"><CheckCircle2 size={25}/></div><strong>{filter==="done" ? "Aucune tâche terminée" : filter==="todo" ? "Tout est à jour !" : "Votre liste est vide"}</strong><p>Ajoutez une tâche pour commencer votre journée.</p></div> :
         filtered.map(task=><article className={`task ${task.status==="done"?"is-done":""}`} key={task.id}>
           <button className="check-button" onClick={()=>toggleTask(task)} aria-label={task.status==="done"?"Marquer à faire":"Marquer terminée"}>{task.status==="done"?<span className="checked"><Check size={15}/></span>:<Circle size={21}/>}</button>
           <div className="task-body"><strong>{task.title}</strong>{task.description && <p>{task.description}</p>}<span className={`status ${task.status}`}>{task.status==="done"?"Terminée":"À faire"}</span></div>
           <button className="delete-button" onClick={()=>deleteTask(task.id)} aria-label="Supprimer la tâche" title="Supprimer"><Trash2 size={17}/></button>
         </article>)}
      </div>
    </section>
    <footer>TaskFlow <span>·</span> Simplement organisé.</footer>
  </main>;
}
