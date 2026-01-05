"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";
type ListRow = { VIN: string };

type FormState = {
  VIN: string;
  Description: string;
  Make: string;
  Model: string;
  PhotoURLsText: string; 
};

export default function DashboardPage() {
  const [cars, setCars] = useState<ListRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>({
    VIN: "",
    Description: "",
    Make: "",
    Model: "",
    PhotoURLsText: "",
  });

  const indexedCars = useMemo(
    () => cars.map((c, idx) => ({ ...c, index: idx + 1 })),
    [cars]
  );

  async function loadCars() {
    setLoading(true);
    setError(null);

    const res = await fetch("/api/cars", { cache: "no-store" });
    const json = await res.json();
    console.log(json);
    if (!res.ok) {
      setError(json?.error ?? "Failed to load cars");
      setCars([]);
      setLoading(false);
      return;
    }

    setCars(Array.isArray(json) ? json : []);
    setLoading(false);
  }

  useEffect(() => {
    loadCars();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const VIN = form.VIN.trim();
    const Description = form.Description.trim();
    const Make = form.Make.trim();
    const Model = form.Model.trim();

    const PhotoURLs = form.PhotoURLsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);


    console.log(PhotoURLs);

    if (!VIN || !Description || !Make || !Model) {
      setError("Please fill VIN, Description, Make, and Model.");
      setSubmitting(false);
      return;
    }
    if (PhotoURLs.length === 0) {
      setError("Please provide at least 1 photo URL (one per line).");
      setSubmitting(false);
      return;
    }

    const res = await fetch("/api/cars", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ VIN, Description, Make, Model, PhotoURLs }),
    });
    const json = await res.json();

    if (!res.ok) {
      setError(json?.error ?? "Failed to create car");
      setSubmitting(false);
      return;
    }

    setForm({ VIN: "", Description: "", Make: "", Model: "", PhotoURLsText: "" });
    setShowForm(false);
    await loadCars();
    setSubmitting(false);
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 style={{ fontSize: 28, margin: 0 }}>Inventory Dashboard</h1>
          <p style={{ margin: "6px 0 0", opacity: 0.75 }}>
            Table: Index · VIN · Detail
          </p>
        </div>

        <button onClick={() => setShowForm((v) => !v)} className={styles.button}>
          {showForm ? "Close" : "Add Vehicle"}
        </button>
      </header>

      {error && <pre className={styles.error}>{error}</pre>}

      {showForm && (
        <section className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Add New Vehicle</h2>
          </div>

          <form onSubmit={onSubmit} className={styles.formGrid}>
            <label className={styles.label}>
              <span className={styles.labelText}>VIN</span>
              <input
                value={form.VIN}
                onChange={(e) => setForm((f) => ({ ...f, VIN: e.target.value }))}
                className={styles.input}
                required
              />
            </label>

            <label className={styles.label}>
              <span className={styles.labelText}>Make</span>
              <input
                value={form.Make}
                onChange={(e) => setForm((f) => ({ ...f, Make: e.target.value }))}
                className={styles.input}
                required
              />
            </label>

            <label className={styles.label}>
              <span className={styles.labelText}>Model</span>
              <input
                value={form.Model}
                onChange={(e) => setForm((f) => ({ ...f, Model: e.target.value }))}
                className={styles.input}
                required
              />
            </label>

            <label className={`${styles.label} ${styles.fullRow}`}>
              <span className={styles.labelText}>Description</span>
              <textarea
                value={form.Description}
                onChange={(e) => setForm((f) => ({ ...f, Description: e.target.value }))}
                className={`${styles.input} ${styles.vertical}`}
                required
              />
            </label>

            <label className={`${styles.label} ${styles.fullRow}`}>
              <span className={styles.labelText}>Photo URLs (one per line)</span>
              <textarea
                value={form.PhotoURLsText}
                onChange={(e) => setForm((f) => ({ ...f, PhotoURLsText: e.target.value }))}
                className={`${styles.input} ${styles.vertical}`}
                placeholder={"https://...\nhttps://..."}
                required
              />
            </label>

            <div className={styles.action}>
              <button type="button" onClick={() => setShowForm(false)} style={secondaryButtonStyle}>
                Cancel
              </button>
              <button type="submit" disabled={submitting} style={primaryButtonStyle(submitting)}>
                {submitting ? "Adding…" : "Submit"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className={styles.card}>
        <div className={styles.cardHeader}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Cars</h2>
          <button onClick={loadCars} disabled={loading} style={secondaryButtonStyle}>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "rgba(0,0,0,0.03)", textAlign: "left" }}>
                <th className={styles.cell}>#</th>
                <th className={styles.cell}>VIN</th>
                <th className={styles.cell}>Detail</th>
              </tr>
            </thead>
            <tbody>
              {indexedCars.length === 0 && !loading ? (
                <tr>
                  <td className={styles.cell} colSpan={3}>No cars yet.</td>
                </tr>
              ) : (
                indexedCars.map((c) => (
                  <tr key={c.VIN} style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}>
                    <td className={styles.cell}>{c.index}</td>
                    <td className={styles.cell}><span className={styles.mono}>{c.VIN}</span></td>
                    <td className={styles.cell}>
                      <a
                        href={`/dashboard/cars/${encodeURIComponent(c.VIN)}`}
                        style={{ fontWeight: 700, textDecoration: "none" }}
                      >
                        Detail →
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}


const secondaryButtonStyle: React.CSSProperties = {
  border: "1px solid rgba(0,0,0,0.15)",
  borderRadius: 10,
  padding: "8px 12px",
  background: "white",
  cursor: "pointer",
};

const primaryButtonStyle = (disabled: boolean): React.CSSProperties => ({
  border: "1px solid rgba(0,0,0,0.15)",
  borderRadius: 10,
  padding: "10px 14px",
  background: "black",
  color: "white",
  cursor: disabled ? "not-allowed" : "pointer",
  opacity: disabled ? 0.7 : 1,
  fontWeight: 700,
});

