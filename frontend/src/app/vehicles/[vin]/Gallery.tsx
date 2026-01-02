'use client';

import React, { useMemo, useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import styles from "./listing.module.css";

export default function Gallery({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const safe = useMemo(() => images?.filter(Boolean) ?? [], [images]);
  const [active, setActive] = useState(0);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const thumbRowRef = useRef<HTMLDivElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const zoomContainerRef = useRef<HTMLDivElement>(null);

  const hero = safe[active];

  useEffect(() => {
    const activeThumb = thumbRefs.current[active];
    if (activeThumb && thumbRowRef.current) {
      activeThumb.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [active]);

  const goToPrevious = useCallback(() => {
    setActive((prev) => (prev === 0 ? safe.length - 1 : prev - 1));
  }, [safe.length]);

  const goToNext = useCallback(() => {
    setActive((prev) => (prev === safe.length - 1 ? 0 : prev + 1));
  }, [safe.length]);


  const handleTouchStart = (e: React.TouchEvent) => {
    const clientX = e.touches[0].clientX;
    const clientY = e.touches[0].clientY;
    touchStartX.current = clientX;
    touchStartY.current = clientY;
    setIsSwiping(true);
    setSwipeOffset(0);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    
    const clientX = e.touches[0].clientX;
    const clientY = e.touches[0].clientY;
    
    const deltaX = clientX - touchStartX.current;
    const deltaY = clientY - touchStartY.current;
    
    // Only handle horizontal swipes (ignore if vertical movement is greater)
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
      e.preventDefault();
      setSwipeOffset(deltaX);
    }
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    
    const threshold = 50;
    
    if (Math.abs(swipeOffset) > threshold) {
      if (swipeOffset > 0) {
        goToPrevious();
      } else {
        goToNext();
      }
    }
    
    setSwipeOffset(0);
    setIsSwiping(false);
    touchStartX.current = null;
    touchStartY.current = null;
  };


  useEffect(() => {
    if (safe.length <= 1) return;

    const container = containerRef.current;
    if (!container) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNext();
      } else if (e.key === 'Escape' && isZoomed) {
        e.preventDefault();
        setIsZoomed(false);
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }, [safe.length, goToPrevious, goToNext, isZoomed]);

  // Handle zoom modal keyboard navigation
  useEffect(() => {
    if (!isZoomed) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsZoomed(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrevious();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isZoomed, goToPrevious, goToNext]);

  // Prevent body scroll when zoomed
  useEffect(() => {
    if (isZoomed) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isZoomed]);

  return (
    <div className={styles.gallery} role="region" aria-label="Vehicle image gallery">
      <div 
        className={styles.heroContainer}
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        tabIndex={0}
        role="img"
        aria-label={`${alt}, image ${active + 1} of ${safe.length}`}
        aria-live="polite"
      >
        {hero ? (
          <img
            key={`${hero}-${active}`}
            className={`${styles.heroImg} ${styles.heroImgFadeIn} ${isSwiping ? styles.heroImgSwiping : ''}`}
            src={hero}
            alt={`${alt}, image ${active + 1} of ${safe.length}`}
            loading="eager"
            style={{
              transform: `translateX(${swipeOffset}px)`,
              transition: isSwiping ? 'none' : 'transform 0.3s ease, opacity 0.3s ease',
            }}
            draggable={false}
          />
        ) : (
          <div className={styles.heroPlaceholder} role="img" aria-label="No image available">No image</div>
        )}
        {safe.length > 1 && (
          <>
            <button
              type="button"
              className={styles.navButton}
              onClick={goToPrevious}
              aria-label={`Previous image, currently showing image ${active + 1} of ${safe.length}`}
              style={{ left: '16px' }}
            >
              <span aria-hidden="true">‹</span>
            </button>
            <button
              type="button"
              className={styles.navButton}
              onClick={goToNext}
              aria-label={`Next image, currently showing image ${active + 1} of ${safe.length}`}
              style={{ right: '16px' }}
            >
              <span aria-hidden="true">›</span>
            </button>
          </>
        )}
        {hero && (
          <>
            <button
              type="button"
              className={styles.zoomButton}
              onClick={() => setIsZoomed(true)}
              aria-label="Zoom image"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16ZM18 18l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            {safe.length > 1 && (
              <div className={styles.imageCounter}>
                {active + 1}/{safe.length}
              </div>
            )}
          </>
        )}
      </div>

      {safe.length > 1 && (
        <div className={styles.thumbRow} role="tablist" aria-label="Image thumbnails" ref={thumbRowRef}>
          {safe.map((u, idx) => (
            <button
              key={u}
              type="button"
              ref={(el) => { thumbRefs.current[idx] = el; }}
              className={`${styles.thumbBtn} ${idx === active ? styles.thumbActive : ""}`}
              onClick={() => setActive(idx)}
              aria-label={`View image ${idx + 1} of ${safe.length}`}
              role="tab"
              aria-selected={idx === active}
              aria-controls={`image-${idx}`}
            >
              <img className={styles.thumbImg} src={u} alt={`Thumbnail ${idx + 1} of ${safe.length}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {isZoomed && hero && typeof window !== 'undefined' && createPortal(
        <div 
          className={styles.zoomOverlay}
          onClick={() => setIsZoomed(false)}
          ref={zoomContainerRef}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed image view"
        >
          <div className={styles.zoomContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.zoomImageContainer}>
              <button
                type="button"
                className={styles.zoomCloseButton}
                onClick={() => setIsZoomed(false)}
                aria-label="Close zoom"
              >
                ×
              </button>
              {safe.length > 1 && (
                <>
                  <button
                    type="button"
                    className={styles.zoomNavButton}
                    onClick={goToPrevious}
                    aria-label="Previous image"
                    style={{ left: '20px' }}
                  >
                    <span aria-hidden="true">‹</span>
                  </button>
                  <button
                    type="button"
                    className={styles.zoomNavButton}
                    onClick={goToNext}
                    aria-label="Next image"
                    style={{ right: '20px' }}
                  >
                    <span aria-hidden="true">›</span>
                  </button>
                  <div className={styles.zoomCounter}>
                    {active + 1}/{safe.length}
                  </div>
                </>
              )}
              <img
                src={hero}
                alt={`${alt}, image ${active + 1} of ${safe.length} (zoomed)`}
                className={styles.zoomImage}
                draggable={false}
              />
            </div>
            {safe.length > 1 && (
              <div className={styles.zoomThumbnails}>
                {safe.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    className={`${styles.zoomThumbnail} ${idx === active ? styles.zoomThumbnailActive : ''}`}
                    onClick={() => setActive(idx)}
                    aria-label={`View image ${idx + 1} of ${safe.length}`}
                  >
                    <img 
                      className={styles.zoomThumbnailImg} 
                      src={url} 
                      alt={`Thumbnail ${idx + 1}`} 
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
