import { useEffect, useState } from "react";
import { Save, Printer } from "lucide-react";
import toast from "react-hot-toast";
import { loadCareer, saveCareer } from "../services/careerService";
import "../career.css";

const fields = [
  ["name", "Full Name"],
  ["email", "Email"],
  ["phone", "Phone Number"],
  ["location", "Location"],
  ["summary", "Professional Summary"],
  ["education", "Education"],
  ["skills", "Technical Skills"],
  ["projects", "Projects"],
  ["experience", "Experience / Internship"]
];

export default function ResumeBuilder() {
  const [resume, setResume] = useState({});
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadCareer("resume")
      .then(data => {
        setResume(data);
        setReady(true);
      })
      .catch(() => toast.error("Unable to load resume"));
  }, []);

  async function save() {
    setBusy(true);

    try {
      await saveCareer("resume", resume);
      toast.success("Resume saved successfully");
    } catch {
      toast.error("Unable to save resume");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="career-page">
      <h1>Professional Resume Builder</h1>
      <p>Create, preview and print your professional resume.</p>

      <div className="resume-layout">
        <div className="career-panel resume-editor">
          {fields.map(([key, label], index) => (
            <label key={key}>
              {label}

              {index < 4 ? (
                <input
                  value={resume[key] || ""}
                  disabled={!ready}
                  onChange={e => setResume({
                    ...resume,
                    [key]: e.target.value
                  })}
                />
              ) : (
                <textarea
                  rows={4}
                  value={resume[key] || ""}
                  disabled={!ready}
                  onChange={e => setResume({
                    ...resume,
                    [key]: e.target.value
                  })}
                />
              )}
            </label>
          ))}

          <button disabled={!ready || busy} onClick={save}>
            <Save size={18} /> Save Resume
          </button>

          <button disabled={!ready} onClick={() => window.print()}>
            <Printer size={18} /> Print / Save PDF
          </button>
        </div>

        <article className="resume-preview">
          <h1>{resume.name || "Your Name"}</h1>

          <p className="resume-contact">
            {[resume.email, resume.phone, resume.location]
              .filter(Boolean).join(" | ")}
          </p>

          {fields.slice(4).map(([key, label]) => (
            resume[key] && (
              <section key={key}>
                <h3>{label}</h3>
                <p>{resume[key]}</p>
              </section>
            )
          ))}
        </article>
      </div>
    </div>
  );
}