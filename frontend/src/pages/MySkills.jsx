import { useEffect, useState } from "react";
import { Pencil, Trash2, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";
import {
  getMySkills,
  updateSkill,
  deleteSkill
} from "../services/api";

export default function MySkills({ onRefresh, setPage }) {
  const [skills, setSkills] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const response = await getMySkills();
      setSkills(response.data);
    } catch {
      toast.error("Unable to load your skills");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function save(e) {
    e.preventDefault();
    setBusy(true);

    try {
      await updateSkill(editing.id, {
        title: editing.title.trim(),
        category: editing.category.trim(),
        description: editing.description.trim(),
        credits: Number(editing.credits)
      });

      toast.success("Skill updated successfully");
      setEditing(null);
      await load();
      await onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Update failed");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    if (!window.confirm("Delete this skill permanently?")) return;

    setBusy(true);

    try {
      await deleteSkill(id);
      toast.success("Skill deleted successfully");
      await load();
      await onRefresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Delete failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="my-skills-page">
      <div className="ms-header">
        <div>
          <h1>My Skills</h1>
          <p>Manage your published skills.</p>
        </div>

        <button onClick={() => setPage("Publish Skill")}>
          <PlusCircle size={18} /> Publish New Skill
        </button>
      </div>

      {loading && <p>Loading skills...</p>}

      {!loading && skills.length === 0 && (
        <div className="ms-card">
          <h3>No skills published yet</h3>
          <p>Publish your first skill to get started.</p>
        </div>
      )}

      <div className="ms-grid">
        {skills.map(skill => (
          <article className="ms-card" key={skill.id}>
            <span className="ms-category">{skill.category}</span>
            <h2>{skill.title}</h2>
            <p>{skill.description}</p>
            <strong>{skill.credits} Credits</strong>

            <div className="ms-actions">
              <button disabled={busy} onClick={() => setEditing({...skill})}>
                <Pencil size={16} /> Edit
              </button>

              <button disabled={busy} className="ms-delete"
                onClick={() => remove(skill.id)}>
                <Trash2 size={16} /> Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {editing && (
        <form className="publish-form" onSubmit={save}>
          <h2>Edit Skill</h2>

          <label>Title</label>
          <input required value={editing.title}
            onChange={e => setEditing({...editing, title: e.target.value})} />

          <label>Category</label>
          <input required value={editing.category}
            onChange={e => setEditing({...editing, category: e.target.value})} />

          <label>Description</label>
          <textarea required value={editing.description || ""}
            onChange={e => setEditing({...editing, description: e.target.value})} />

          <label>Credits</label>
          <input required type="number" min="1" step="1"
            value={editing.credits}
            onChange={e => setEditing({...editing, credits: e.target.value})} />

          <button disabled={busy} type="submit">
            {busy ? "Saving..." : "Save Changes"}
          </button>

          <button disabled={busy} type="button" onClick={() => setEditing(null)}>
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}