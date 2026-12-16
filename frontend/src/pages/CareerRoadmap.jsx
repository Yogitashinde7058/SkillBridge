import { useEffect, useState } from "react";
import { Target, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { loadCareer, saveCareer } from "../services/careerService";
import "../career.css";

export default function CareerRoadmap() {
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadCareer("roadmap")
      .then(data => {
        setGoals(data);
        setReady(true);
      })
      .catch(() => toast.error("Unable to load roadmap"));
  }, []);

  async function update(next) {
    setBusy(true);

    try {
      await saveCareer("roadmap", next);
      setGoals(next);
      toast.success("Roadmap updated");
      return true;
    } catch {
      toast.error("Unable to save roadmap");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addGoal(e) {
    e.preventDefault();

    if (!title.trim() || busy || !ready) return;

    const saved = await update([
      ...goals,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        deadline,
        completed: false
      }
    ]);

    if (saved) {
      setTitle("");
      setDeadline("");
    }
  }

  const completed = goals.filter(g => g.completed).length;

  const progress = goals.length
    ? Math.round(completed / goals.length * 100)
    : 0;

  return (
    <div className="career-page">
      <h1>Career Roadmap</h1>
      <p>Plan your learning journey and achieve your goals.</p>

      <div className="career-hero">
        <Target size={40} />
        <h2>Learning Progress: {progress}%</h2>
        <p>{completed} of {goals.length} goals completed</p>
        <progress value={progress} max="100" />
      </div>

      <form className="career-panel career-form" onSubmit={addGoal}>
        <input
          placeholder="Learning goal e.g. Learn Spring Boot"
          value={title}
          onChange={e => setTitle(e.target.value)}
          required
        />

        <input
          type="date"
          aria-label="Target date"
          value={deadline}
          onChange={e => setDeadline(e.target.value)}
        />

        <button disabled={!ready || busy}>
          <Plus size={18} /> Add Goal
        </button>
      </form>

      {!ready && <p>Roadmap data not loaded yet.</p>}

      {goals.map(goal => (
        <div className="career-panel career-row" key={goal.id}>
          <input
            type="checkbox"
            checked={goal.completed}
            disabled={busy}
            aria-label={`Complete ${goal.title}`}
            onChange={() => update(goals.map(g =>
              g.id === goal.id
                ? {...g, completed: !g.completed}
                : g
            ))}
          />

          <div className="career-grow">
            <strong>{goal.title}</strong>
            <p>Target: {goal.deadline || "Not specified"}</p>
          </div>

          <button
            className="career-danger"
            disabled={busy}
            onClick={() => update(goals.filter(g => g.id !== goal.id))}
            aria-label="Delete goal"
          >
            <Trash2 size={18} />
          </button>
        </div>
      ))}
    </div>
  );
}