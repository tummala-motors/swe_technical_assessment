"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./new.module.css";
import { api } from "@/lib/api";

function isValidUrl(s: string) {
  try {
    new URL(s);
    return true;
  } catch {
    return false;
  }
}

export default function NewVehiclePage() {
  const router = useRouter();

  const [vin, setVin] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [description, setDescription] = useState("");

  const [imgInput, setImgInput] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit = useMemo(() => {
    return (
      vin.trim() &&
      manufacturer.trim() &&
      model.trim() &&
      description.trim()
    );
  }, [vin, manufacturer, model, description]);

  function addImage() {
    const s = imgInput.trim();
    if (!s) return;

    const candidates = s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

    const valid = candidates.filter(isValidUrl);
    if (valid.length === 0) {
      setError("Image URL must be a valid URL.");
      return;
    }

    setError(null);
    setImageUrls((prev) => [...prev, ...valid]);
    setImgInput("");
  }

  function removeImage(url: string) {
    setImageUrls((prev) => prev.filter((x) => x !== url));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Fill VIN, manufacturer, model, and description.");
      return;
    }

    setSubmitting(true);
    try {
      await api.createVehicle({
        vin: vin.trim(),
        manufacturer: manufacturer.trim(),
        model: model.trim(),
        description: description.trim(),
        image_urls: imageUrls,
      });
      router.push("/vehicles");
      router.refresh();
    } catch (err: any) {
      setError(err?.message ?? "Failed to create vehicle.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="new-vehicle-title">
        <header className={styles.modalHeader}>
          <div>
            <h1 id="new-vehicle-title" className={styles.modalTitle}>Add New Vehicle</h1>
            <p className={styles.modalSubtitle}>
              Enter the details of the vehicle you want to add to the inventory.
            </p>
          </div>
  
          <Link className={styles.closeButton} href="/vehicles" aria-label="Close">
            ×
          </Link>
        </header>
  
        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.grid}>
            <label className={styles.labelWide}>
              VIN <span className={styles.req}>*</span>
              <input
                className={styles.input}
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="e.g., 1HGBH41JXMN109186"
              />
            </label>
  
            <label className={styles.label}>
              Manufacturer <span className={styles.req}>*</span>
              <input
                className={styles.input}
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="e.g., Honda"
              />
            </label>
  
            <label className={styles.label}>
              Model <span className={styles.req}>*</span>
              <input
                className={styles.input}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g., Accord"
              />
            </label>
  
            <label className={styles.labelWide}>
              Description <span className={styles.req}>*</span>
              <textarea
                className={styles.textarea}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Enter a brief description about the car..."
              />
            </label>
  
            <div className={styles.labelWide}>
              <div className={styles.rowHeader}>
                <span>
                  Image Links <span className={styles.req}>*</span>
                </span>
  
                <button type="button" className={styles.addInline} onClick={addImage}>
                  + Add Image
                </button>
              </div>
  
              <input
                className={styles.input}
                value={imgInput}
                onChange={(e) => setImgInput(e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
  
              {imageUrls.length > 0 && (
                <ul className={styles.imageList}>
                  {imageUrls.map((u) => (
                    <li key={u} className={styles.imageItem}>
                      <span className={styles.mono}>{u}</span>
                      <button type="button" className={styles.linkButton} onClick={() => removeImage(u)}>
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
  
          {error && <div className={styles.error}>{error}</div>}
  
          <footer className={styles.footer}>
            <Link className={styles.cancelButton} href="/vehicles">
              Cancel
            </Link>
  
            <button className={styles.primaryButton} type="submit" disabled={submitting || !canSubmit}>
              {submitting ? "Adding…" : "Add Vehicle"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );  
}
