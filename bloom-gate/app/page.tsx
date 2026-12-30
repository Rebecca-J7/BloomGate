"use client";

import { FormEvent, useEffect, useState } from "react";

type Opportunity = {
  name: string;
  deadline: string;
  description: string;
  flower: "orange" | "pink" | "purple" | "olive" | "gray";
  plantedBy?: string;
  saved?: number;
  applied?: number;
  url?: string;
  eligibility?: string;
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
    url: "https://example.org/sample-scholarship",
    eligibility: "Undergraduate computer science students",
  },
  {
    name: "Internship",
    deadline: "Closes in 12 days",
    description: "A summer engineering internship with mentorship and project ownership.",
    flower: "pink",
    url: "https://example.org/summer-internship",
    eligibility: "Students in a relevant engineering major",
  },
  {
    name: "Conference",
    deadline: "Closes in 30 days",
    description: "Travel and registration support for a student technology conference.",
    flower: "purple",
    url: "https://example.org/student-conference",
    eligibility: "Undergraduate and graduate students",
  },
  {
    name: "Hackathon",
    deadline: "New seed",
    description: "Join a team, build a prototype, and share it with the campus community.",
    flower: "olive",
    url: "https://example.org/campus-hackathon",
    eligibility: "Open to all students",
  },
  {
    name: "Fellowship",
    deadline: "Closed · returns next cycle",
    description: "A year-long fellowship for students leading community-focused projects.",
    flower: "gray",
    url: "https://example.org/community-fellowship",
    eligibility: "Students leading community projects",
  },
];

type PlantStatus = "idle" | "queued" | "running" | "review";

export default function Home() {
  const [garden, setGarden] = useState(opportunities);
  const [selected, setSelected] = useState(opportunities[0]);
  const [saved, setSaved] = useState(false);
  const [applied, setApplied] = useState(false);
  const [view, setView] = useState<"garden" | "list">("garden");
  const [plantOpen, setPlantOpen] = useState(false);
  const [plantStatus, setPlantStatus] = useState<PlantStatus>("idle");
  const [plantUrl, setPlantUrl] = useState("");
  const [extractedTitle, setExtractedTitle] = useState("Community Innovation Award");
  const [extractedDeadline, setExtractedDeadline] = useState("Closes in 21 days");
  const [extractedEligibility, setExtractedEligibility] = useState("Undergraduate students in all majors");
  const [duplicateName, setDuplicateName] = useState<string | null>(null);
  const [liveNotice, setLiveNotice] = useState("");

  function selectOpportunity(opportunity: Opportunity) {
    setSelected(opportunity);
    setSaved(false);
    setApplied(false);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && plantOpen) {
        setPlantOpen(false);
        setPlantStatus("idle");
        setPlantUrl("");
        setDuplicateName(null);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [plantOpen]);

  function closePlantDialog() {
    setPlantOpen(false);
    setPlantStatus("idle");
    setPlantUrl("");
    setDuplicateName(null);
  }

  function submitLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!plantUrl.trim()) return;

    const normalizedUrl = plantUrl.trim().replace(/\/$/, "").toLowerCase();
    const duplicate = garden.find(
      (opportunity) =>
        opportunity.url &&
        opportunity.url.replace(/\/$/, "").toLowerCase() === normalizedUrl,
    );

    setDuplicateName(duplicate?.name ?? null);
    setPlantStatus("queued");

    window.setTimeout(() => setPlantStatus("running"), 650);
    window.setTimeout(() => setPlantStatus("review"), 1700);
  }

  function confirmPlant() {
    if (duplicateName) {
      const existing = garden.find((opportunity) => opportunity.name === duplicateName);
      if (existing) selectOpportunity(existing);
      closePlantDialog();
      return;
    }

    const flowerColors: Opportunity["flower"][] = ["orange", "pink", "purple", "olive"];
    const opportunity: Opportunity = {
      name: extractedTitle,
      deadline: extractedDeadline,
      description: `${extractedEligibility}. Confirmed from the opportunity page.`,
      flower: flowerColors[garden.length % flowerColors.length],
      plantedBy: "you",
      saved: 0,
      applied: 0,
      url: plantUrl.trim(),
      eligibility: extractedEligibility,
    };

    setGarden((current) => [...current, opportunity]);
    setSelected(opportunity);
    setSaved(false);
    setApplied(false);
    closePlantDialog();
  }

  function toggleSaved() {
    setSaved((current) => {
      const next = !current;
      setGarden((items) =>
        items.map((item) =>
          item.name === selected.name
            ? { ...item, saved: Math.max(0, (item.saved ?? 0) + (next ? 1 : -1)) }
            : item,
        ),
      );
      setSelected((item) =>
        item.name === selected.name
          ? { ...item, saved: Math.max(0, (item.saved ?? 0) + (next ? 1 : -1)) }
          : item,
      );
      setLiveNotice(next ? "Saved — reminder set" : "Removed from saved");
      window.setTimeout(() => setLiveNotice(""), 2200);
      return next;
    });
  }

  function toggleApplied() {
    setApplied((current) => {
      const next = !current;
      setGarden((items) =>
        items.map((item) =>
          item.name === selected.name
            ? { ...item, applied: Math.max(0, (item.applied ?? 0) + (next ? 1 : -1)) }
            : item,
        ),
      );
      setSelected((item) =>
        item.name === selected.name
          ? { ...item, applied: Math.max(0, (item.applied ?? 0) + (next ? 1 : -1)) }
          : item,
        );
      setLiveNotice(next ? "Application marked" : "Application mark removed");
      window.setTimeout(() => setLiveNotice(""), 2200);
      return next;
    });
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
          <button
            className="plant-button"
            type="button"
            onClick={() => {
              setPlantStatus("idle");
              setPlantOpen(true);
            }}
          >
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
              {garden.map((opportunity, index) => (
                <button
                  key={opportunity.name}
                  className={`plant plant-${index} ${index > 4 ? "plant-extra" : ""} ${selected.name === opportunity.name ? "selected" : ""}`}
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
            {garden.map((opportunity) => (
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
            onClick={toggleSaved}
          >
            {saved ? "Saved — reminder set" : "Save and remind me"}
          </button>
          <button
            className={`applied-button ${applied ? "active" : ""}`}
            type="button"
            onClick={toggleApplied}
          >
            {applied ? "Marked as applied" : "I applied"}
          </button>
        </aside>
      </section>

      {plantOpen && (
        <div
          className="modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePlantDialog();
          }}
        >
          <section
            className="plant-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="plant-dialog-title"
          >
            <button className="dialog-close" type="button" onClick={closePlantDialog} aria-label="Close">
              ×
            </button>
            <span className="dialog-kicker">Add to the garden</span>
            <h2 id="plant-dialog-title">Plant an opportunity link</h2>

            {(plantStatus === "queued" || plantStatus === "running") && (
              <div className="processing-state" aria-live="polite">
                <div className={`spinner ${plantStatus === "running" ? "running" : ""}`} aria-hidden="true" />
                <strong>{plantStatus === "queued" ? "Queued for extraction" : "Reading the page…"}</strong>
                <span>Checking deadline, eligibility and duplicates.</span>
              </div>
            )}

            {plantStatus === "review" && (
              <>
                {duplicateName ? (
                  <div className="duplicate-alert" role="status">
                    <strong>No duplicate plants</strong>
                    <span>This link matches “{duplicateName}” already in the garden.</span>
                  </div>
                ) : (
                  <div className="extracted-fields">
                    <label>
                      Opportunity
                      <input value={extractedTitle} onChange={(event) => setExtractedTitle(event.target.value)} />
                    </label>
                    <label>
                      Deadline
                      <input value={extractedDeadline} onChange={(event) => setExtractedDeadline(event.target.value)} />
                    </label>
                    <label>
                      Eligibility
                      <textarea
                        value={extractedEligibility}
                        onChange={(event) => setExtractedEligibility(event.target.value)}
                        rows={3}
                      />
                    </label>
                  </div>
                )}
                <button className="confirm-button" type="button" onClick={confirmPlant}>
                  {duplicateName ? "Show existing plant" : "Confirm and plant"}
                </button>
              </>
            )}

            {plantStatus === "idle" && (
              <form onSubmit={submitLink}>
                <label className="url-label" htmlFor="opportunity-url">Opportunity URL</label>
                <input
                  id="opportunity-url"
                  className="url-input"
                  type="url"
                  required
                  placeholder="https://"
                  value={plantUrl}
                  onChange={(event) => setPlantUrl(event.target.value)}
                  autoFocus
                />
                <p className="dialog-help">We’ll extract the details, then ask you to confirm them.</p>
                <button className="confirm-button" type="submit">Plant link</button>
              </form>
            )}
          </section>
        </div>
      )}

      {liveNotice && (
        <div className="live-toast" role="status" aria-live="polite">
          <span aria-hidden="true">●</span> {liveNotice}
        </div>
      )}
    </main>
  );
}
