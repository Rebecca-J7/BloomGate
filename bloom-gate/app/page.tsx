"use client";

import { useState } from "react";

type Opportunity = {
  name: string;
  deadline: string;
  description: string;
  flower: "orange" | "pink" | "purple" | "olive" | "gray";
  plantedBy?: string;
  saved?: number;
  applied?: number;
};

const opportunities: Opportunity[] = [
  {
    name: "Scholarship",
    deadline: "Closes in 3 days",
    description: "For undergraduate CS students. Requires a short essay and one reference.",
    flower: "orange",
    plantedBy: "a club member",
    saved: 12,
    applied: 4,
  },
  {
    name: "Internship",
    deadline: "Closes in 12 days",
    description: "A summer engineering internship with mentorship and project ownership.",
    flower: "pink",
  },
  {
    name: "Conference",
    deadline: "Closes in 30 days",
    description: "Travel and registration support for a student technology conference.",
    flower: "purple",
  },
  {
    name: "Hackathon",
    deadline: "New seed",
    description: "Join a team, build a prototype, and share it with the campus community.",
    flower: "olive",
  },
  {
    name: "Fellowship",
    deadline: "Closed · returns next cycle",
    description: "A year-long fellowship for students leading community-focused projects.",
    flower: "gray",
  },
];

export default function Home() {
  const [selected, setSelected] = useState(opportunities[0]);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [view, setView] = useState<"garden" | "list">("garden");

  function selectOpportunity(opportunity: Opportunity) {
    setSelected(opportunity);
    setSaved(false);
    setApplied(false);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <h1>BloomGate</h1>
        <div className="header-actions">
          <button
            className="outline-button"
            type="button"
            onClick={() => setView(view === "garden" ? "list" : "garden")}
          >
            {view === "garden" ? "List view" : "Garden view"}
          </button>
          <button className="plant-button" type="button">
            <span aria-hidden="true">+</span> Plant a link
          </button>
        </div>
      </header>

      <p className="subtitle">
        Sample garden <span>·</span> Taller flowers match you better. Color and label show the deadline.
      </p>

      <section className="content-grid">
        {view === "garden" ? (
          <div className="garden-card" aria-label="Opportunity garden">
            <div className="garden-bed" />
            <div className="garden-plants">
              {opportunities.map((opportunity, index) => (
                <button
                  key={opportunity.name}
                  className={`plant plant-${index} ${selected.name === opportunity.name ? "selected" : ""}`}
                  type="button"
                  onClick={() => selectOpportunity(opportunity)}
                  aria-label={`${opportunity.name}, ${opportunity.deadline}`}
                >
                  <span className="plant-label">
                    <strong>{opportunity.name}</strong>
                    <span>{opportunity.deadline}</span>
                  </span>
                  <span className={`flower flower-${opportunity.flower}`}>
                    <span className="flower-highlight" />
                  </span>
                  <span className="stem" />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="list-card">
            {opportunities.map((opportunity) => (
              <button
                className="list-row"
                type="button"
                key={opportunity.name}
                onClick={() => selectOpportunity(opportunity)}
              >
                <span className={`list-dot dot-${opportunity.flower}`} />
                <span>
                  <strong>{opportunity.name}</strong>
                  <small>{opportunity.deadline}</small>
                </span>
              </button>
            ))}
          </div>
        )}

        <aside className="details-card" aria-live="polite">
          <div className="deadline">{selected.deadline}</div>
          <h2>{selected.name === "Scholarship" ? "Sample Scholarship" : selected.name}</h2>
          <p className="description">{selected.description}</p>
          <div className="match-box">
            <strong>Why you see this:</strong> matches your major, year and interest in {selected.name === "Scholarship" ? "scholarships" : "opportunities"}.
          </div>
          {selected.plantedBy && (
            <p className="counts">
              Planted by {selected.plantedBy} · {selected.saved} saved · {selected.applied} applied
            </p>
          )}
          <button
            className={`save-button ${saved ? "active" : ""}`}
            type="button"
            onClick={() => setSaved(!saved)}
          >
            {saved ? "Saved — reminder set" : "Save and remind me"}
          </button>
          <button
            className={`applied-button ${applied ? "active" : ""}`}
            type="button"
            onClick={() => setApplied(!applied)}
          >
            {applied ? "Marked as applied" : "I applied"}
          </button>
        </aside>
      </section>
    </main>
  );
}
