import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function PublishSkill({ onAdd }) {
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: "",
    category: "Programming",
    description: "",
    credits: 10
  });

  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      await onAdd({
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),
        credits: Number(form.credits)
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="publish-skill-page">

      <h1>Publish a New Skill</h1>

      <p>Share your knowledge and earn credits.</p>

      <form className="publish-form" onSubmit={handleSubmit}>

        <label>Skill Title</label>

        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Enter your skill title"
          required
        />

        <label>Category</label>

        <select
          name="category"
          value={form.category}
          onChange={handleChange}
        >
          <option>Programming</option>
          <option>Artificial Intelligence</option>
          <option>Web Development</option>
          <option>Data Science</option>
          <option>Design</option>
          <option>Communication</option>
          <option>Marketing</option>
          <option>Business</option>
          <option>Other</option>
        </select>

        <label>Mentor Name</label>

        <input value={user?.name || ""} readOnly />

        <label>Description</label>

        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Describe what you can teach"
          rows={5}
          required
        />

        <label>Session Credits</label>

        <input
          type="number"
          name="credits"
          min="1"
          step="1"
          value={form.credits}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={loading}>
          {loading ? "Publishing..." : "Publish Skill"}
        </button>

      </form>
    </div>
  );
}