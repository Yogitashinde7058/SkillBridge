import { useEffect, useState } from "react";
import { Briefcase, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { loadCareer, saveCareer } from "../services/careerService";
import "../career.css";

const initial = {
  company: "",
  position: "",
  date: "",
  status: "Applied"
};

const statuses = [
  "Applied",
  "Shortlisted",
  "Interview",
  "Selected",
  "Rejected"
];

export default function JobTracker() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(initial);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    loadCareer("jobs")
      .then(data => {
        setJobs(data);
        setReady(true);
      })
      .catch(() => toast.error("Unable to load applications"));
  }, []);

  async function update(next) {
    setBusy(true);

    try {
      await saveCareer("jobs", next);
      setJobs(next);
      toast.success("Applications updated");
      return true;
    } catch {
      toast.error("Unable to save applications");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addJob(e) {
    e.preventDefault();

    if (!ready || busy) return;

    const saved = await update([
      ...jobs,
      {...form, id: crypto.randomUUID()}
    ]);

    if (saved) setForm(initial);
  }

  return (
    <div className="career-page">
      <h1>Job Application Tracker</h1>
      <p>Manage your applications and interview opportunities.</p>

      <div className="career-stats">
        {["Total", "Interview", "Selected", "Rejected"].map(status => (
          <div className="career-panel" key={status}>
            <p>{status}</p>
            <h2>
              {status === "Total"
                ? jobs.length
                : jobs.filter(j => j.status === status).length}
            </h2>
          </div>
        ))}
      </div>

      <form className="career-panel career-form" onSubmit={addJob}>
        <input
          placeholder="Company Name"
          value={form.company}
          onChange={e => setForm({...form, company: e.target.value})}
          required
        />

        <input
          placeholder="Job Position"
          value={form.position}
          onChange={e => setForm({...form, position: e.target.value})}
          required
        />

        <input
          type="date"
          aria-label="Interview date"
          value={form.date}
          onChange={e => setForm({...form, date: e.target.value})}
        />

        <button disabled={!ready || busy}>
          <Briefcase size={18} /> Add Application
        </button>
      </form>

      <div className="career-panel career-table-wrap">
        <table className="career-table">
          <thead>
            <tr>
              <th>Company</th>
              <th>Position</th>
              <th>Interview Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {jobs.map(job => (
              <tr key={job.id}>
                <td>{job.company}</td>
                <td>{job.position}</td>
                <td>{job.date || "-"}</td>
                <td>
                  <select
                    value={job.status}
                    disabled={busy}
                    onChange={e => update(jobs.map(j =>
                      j.id === job.id
                        ? {...j, status: e.target.value}
                        : j
                    ))}
                  >
                    {statuses.map(s => <option key={s}>{s}</option>)}
                  </select>
                </td>

                <td>
                  <button
                    className="career-danger"
                    disabled={busy}
                    aria-label="Delete application"
                    onClick={() => update(jobs.filter(j => j.id !== job.id))}
                  >
                    <Trash2 size={17} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {jobs.length === 0 && <p>No applications added yet.</p>}
      </div>
    </div>
  );
}