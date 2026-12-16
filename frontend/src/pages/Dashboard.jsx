import { BookOpen, Users, Coins, Layers } from "lucide-react";

export default function Dashboard({ skills, setPage }) {
  const stats = [
    { label: "Available Skills", value: skills.length, icon: BookOpen },
    { label: "Mentors", value: new Set(skills.map(s => s.mentor).filter(Boolean)).size, icon: Users },
    { label: "Listed Credits", value: skills.reduce((a,s) => a + s.credits, 0), icon: Coins },
    { label: "Categories", value: new Set(skills.map(s => s.category)).size, icon: Layers }
  ];

  return (
    <>
      <section className="hero">
        <span className="badge">YOUR FUTURE STARTS HERE</span>
        <h1>Build skills. Unlock opportunities.</h1>
        <p>Connect with mentors, share your knowledge and grow your career.</p>
        <button onClick={() => setPage("Marketplace")}>
          Explore Skills
        </button>
      </section>

      <h2>Platform Overview</h2>

      <div className="stats-grid">
        {stats.map(({ label, value, icon: Icon }) => (
          <div className="stat-card" key={label}>
            <Icon size={26}/>
            <p>{label}</p>
            <h2>{value}</h2>
          </div>
        ))}
      </div>

      <section className="panel">
        <h2>Start your learning journey</h2>
        <p>Discover new skills or publish your own expertise to the marketplace.</p>
        <button className="primary" onClick={() => setPage("Publish Skill")}>
          Publish Your First Skill
        </button>
      </section>
    </>
  );
}
