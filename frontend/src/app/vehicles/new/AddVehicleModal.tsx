'use client';

import { useMemo, useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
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

interface AddVehicleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddVehicleModal({ isOpen, onClose }: AddVehicleModalProps) {
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);

  const [vin, setVin] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [model, setModel] = useState("");
  const [description, setDescription] = useState("");

  const [imageUrls, setImageUrls] = useState<string[]>([""]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        firstInputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !success) {
        onClose();
      }
    };

    const getFocusableElements = (): HTMLElement[] => {
      if (!modalRef.current) return [];
      
      const focusableSelectors = [
        'button:not([disabled])',
        'input:not([disabled])',
        'textarea:not([disabled])',
        'select:not([disabled])',
        'a[href]',
        '[tabindex]:not([tabindex="-1"])',
      ].join(', ');
      
      return Array.from(modalRef.current.querySelectorAll<HTMLElement>(focusableSelectors))
        .filter(el => {
          const style = window.getComputedStyle(el);
          return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
        });
    };

    const handleTabKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      
      const focusableElements = getFocusableElements();
      if (focusableElements.length === 0) return;

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement as HTMLElement;

      if (!modalRef.current?.contains(activeElement)) {
        e.preventDefault();
        firstElement.focus();
        return;
      }

      if (e.shiftKey && activeElement === firstElement) {
        e.preventDefault();
        lastElement.focus();
        return;
      }

      if (!e.shiftKey && activeElement === lastElement) {
        e.preventDefault();
        firstElement.focus();
        return;
      }
    };

    document.addEventListener('keydown', handleEscape);
    document.addEventListener('keydown', handleTabKey);
    // Prevent body scroll when modal is open
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('keydown', handleTabKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, submitting, success, onClose]);

  const canSubmit = useMemo(() => {
    const validImageUrls = imageUrls.filter(url => url.trim() && isValidUrl(url.trim()));
    return (
      vin.trim() &&
      manufacturer.trim() &&
      model.trim() &&
      description.trim() &&
      validImageUrls.length > 0
    );
  }, [vin, manufacturer, model, description, imageUrls]);

  function addImageField() {
    setImageUrls((prev) => [...prev, ""]);
  }

  function updateImageUrl(index: number, value: string) {
    setImageUrls((prev) => {
      const updated = [...prev];
      updated[index] = value;
      return updated;
    });
  }

  function removeImage(index: number) {
    setImageUrls((prev) => prev.filter((_, i) => i !== index));
  }

  function handleClose() {

    setVin("");
    setManufacturer("");
    setModel("");
    setDescription("");
    setImageUrls([""]);
    setError(null);
    setSuccess(false);
    onClose();
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Fill VIN, manufacturer, model, and description.");
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(false);
    try {
      await api.createVehicle({
        vin: vin.trim(),
        manufacturer: manufacturer.trim(),
        model: model.trim(),
        description: description.trim(),
        image_urls: imageUrls.map(url => url.trim()).filter(Boolean),
      });
      setSuccess(true);
      router.refresh();
      setTimeout(() => {
        handleClose();
      }, 1500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to create vehicle.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!isOpen) return null;

  return (
    <div 
      className={styles.overlay} 
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        ref={modalRef}
        className={styles.modal} 
        role="dialog" 
        aria-modal="true" 
        aria-labelledby="new-vehicle-title"
        aria-describedby="new-vehicle-subtitle"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.modalHeader}>
          <div>
            <h1 id="new-vehicle-title" className={styles.modalTitle}>Add New Vehicle</h1>
            <p id="new-vehicle-subtitle" className={styles.modalSubtitle}>
              Enter the details of the vehicle you want to add to the inventory.
            </p>
          </div>

          <button className={styles.closeButton} onClick={handleClose} aria-label="Close" type="button">
            ×
          </button>
        </header>

        <form className={styles.form} onSubmit={onSubmit}>
          <div className={styles.grid}>
            <label className={styles.labelWide}>
              <span>VIN <span className={styles.req}>*</span></span>
              <input
                ref={firstInputRef}
                className={styles.input}
                value={vin}
                onChange={(e) => setVin(e.target.value)}
                placeholder="e.g., 1HGBH41JXMN109186"
                disabled={success}
                aria-required="true"
                autoComplete="off"
              />
            </label>

            <label className={styles.label}>
              <span>Manufacturer <span className={styles.req}>*</span></span>
              <input
                className={styles.input}
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="e.g., Honda"
                disabled={success}
              />
            </label>

            <label className={styles.label}>
              <span>Model <span className={styles.req}>*</span></span>
              <input
                className={styles.input}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g., Accord"
                disabled={success}
              />
            </label>

            <label className={styles.labelWide}>
              <span>Description <span className={styles.req}>*</span></span>
              <textarea
                className={styles.textarea}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Enter a brief description about the car..."
                disabled={success}
              />
            </label>

            <div className={styles.labelWide}>
              <div className={styles.rowHeader}>
                <span>
                  Image Links <span className={styles.req}>*</span>
                </span>

                <button type="button" className={styles.addInline} onClick={addImageField} disabled={success}>
                  + Add Image
                </button>
              </div>

              <div className={`${styles.imageLinksContainer} ${imageUrls.length > 7 ? styles.imageLinksScrollable : ''}`}>
                {imageUrls.map((url, index) => (
                  <div key={index} className={styles.imageInputRow}>
                    <input
                      className={styles.input}
                      value={url}
                      onChange={(e) => updateImageUrl(index, e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      disabled={success}
                    />
                    {index === 0 ? (
                      <div className={styles.removeButtonPlaceholder} aria-hidden="true" />
                    ) : (
                      <button
                        type="button"
                        className={styles.removeButton}
                        onClick={() => removeImage(index)}
                        aria-label="Remove image"
                        disabled={success}
                      >
                        ×
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className={styles.error} role="alert" aria-live="assertive">
              {error}
            </div>
          )}
          {success && (
            <div className={styles.success} role="status" aria-live="polite">
              Vehicle added successfully! <span aria-hidden="true">✓</span>
            </div>
          )}

          <footer className={styles.footer}>
            <button type="button" className={styles.cancelButton} onClick={handleClose}>
              Cancel
            </button>

            <button className={styles.primaryButton} type="submit" disabled={submitting || !canSubmit || success}>
              {submitting ? "Adding…" : success ? "Added!" : "Add Vehicle"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}

