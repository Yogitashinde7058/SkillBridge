import { useState } from "react";

import {
  Search,
  BookOpen,
  User,
  Coins,
  CalendarDays,
  Trash2
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import BookingModal from "../components/booking/BookingModal";

export default function Marketplace({
  skills = [],
  onDelete,
  onBooked,
  userId
}) {
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedSkill, setSelectedSkill] = useState(null);

  const categories = [
    "All",
    ...new Set(skills.map(skill => skill.category))
  ];

  const filtered = skills.filter(skill => {
    const text = `${skill.title} ${skill.description || ""} ${skill.mentor || ""}`;

    return (
      text.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All" || skill.category === category)
    );
  });

  return (
    <div className="sb-marketplace">

      <div className="sb-market-header">
        <h1>Skill Marketplace</h1>
        <p>Discover skills, connect with mentors and grow your career.</p>
      </div>

      <div className="sb-market-filters">
        <div className="sb-search">
          <Search size={20} />

          <input
            placeholder="Search skills or mentors..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {categories.map(item => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      <div className="sb-market-grid">

        {filtered.map(skill => {
          const ownSkill =
            userId != null && skill.ownerId === userId;

          return (
            <article className="sb-skill-card" key={skill.id}>

              <div className="sb-skill-top">
                <div className="sb-skill-icon">
                  <BookOpen size={26} />
                </div>

                <span className="sb-category">
                  {skill.category}
                </span>
              </div>

              <h2>{skill.title}</h2>

              <p className="sb-description">
                {skill.description || "Explore this skill."}
              </p>

              <div className="sb-skill-info">
                <span>
                  <User size={18} />
                  {skill.mentor}
                </span>

                <span>
                  <Coins size={18} />
                  {skill.credits} Credits
                </span>
              </div>

              <button
                className="sb-book-button"
                disabled={!skill.ownerId || ownSkill || userId == null}
                onClick={() => setSelectedSkill(skill)}
              >
                <CalendarDays size={18} />

                {!skill.ownerId
                  ? "Booking Unavailable"
                  : ownSkill
                  ? "Your Skill"
                  : userId == null
                  ? "Checking Account..."
                  : "Book Session"}
              </button>

              {user?.role === "ADMIN" && (
                <button
                  className="sb-delete-button"
                  onClick={() => {
                    if (window.confirm("Delete this skill?")) {
                      onDelete(skill.id);
                    }
                  }}
                >
                  <Trash2 size={16} />
                  Delete Skill
                </button>
              )}

            </article>
          );
        })}

      </div>

      {filtered.length === 0 && (
        <div className="booking-empty">
          <Search size={40} />
          <h3>No skills found</h3>
          <p>Try another search or category.</p>
        </div>
      )}

      {selectedSkill && (
        <BookingModal
          skill={selectedSkill}
          onClose={() => setSelectedSkill(null)}
          onSuccess={onBooked}
        />
      )}

    </div>
  );
}