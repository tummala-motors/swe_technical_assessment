'use client';

import { useState, useMemo, useEffect } from "react";
import styles from "./vehicles.module.css";
import { VehicleListItem } from "@/lib/api";

interface SearchFilterBarProps {
  vehicles: VehicleListItem[];
  onFilterChange: (filteredVehicles: VehicleListItem[]) => void;
  viewMode?: 'table' | 'grid';
  onViewModeChange?: (mode: 'table' | 'grid') => void;
}

export default function SearchFilterBar({ vehicles, onFilterChange, viewMode = 'table', onViewModeChange }: SearchFilterBarProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedManufacturer, setSelectedManufacturer] = useState<string>("all");

  const manufacturers = useMemo(() => {
    const unique = Array.from(new Set(vehicles.map(v => v.manufacturer).filter(Boolean)));
    return unique.sort();
  }, [vehicles]);

  const filteredVehicles = useMemo(() => {
    let filtered = vehicles;

    if (selectedManufacturer !== "all") {
      filtered = filtered.filter(v => 
        v.manufacturer?.toLowerCase() === selectedManufacturer.toLowerCase()
      );
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(v => 
        v.vin.toLowerCase().includes(query) ||
        v.manufacturer?.toLowerCase().includes(query) ||
        v.model?.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [vehicles, searchQuery, selectedManufacturer]);

  useEffect(() => {
    onFilterChange(filteredVehicles);
  }, [filteredVehicles, onFilterChange]);

  const hasActiveFilters = searchQuery.trim() !== "" || selectedManufacturer !== "all";

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedManufacturer("all");
  };

  return (
    <div className={styles.searchFilterBar}>
      <div className={styles.searchInputWrapper}>
        <svg
          className={styles.searchIcon}
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16ZM18 18l-4.35-4.35"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search by VIN, manufacturer, or model..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search vehicles by VIN, manufacturer, or model"
        />
      </div>
      <div className={styles.filterWrapper}>
        <select
          className={styles.filterSelect}
          value={selectedManufacturer}
          onChange={(e) => setSelectedManufacturer(e.target.value)}
          aria-label="Filter by manufacturer"
        >
          <option value="all">All Manufacturers</option>
          {manufacturers.map((manufacturer) => (
            <option key={manufacturer} value={manufacturer}>
              {manufacturer}
            </option>
          ))}
        </select>
        <svg
          className={styles.chevronIcon}
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M4 6l4 4 4-4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {hasActiveFilters && (
        <button
          type="button"
          className={styles.clearFiltersButton}
          onClick={handleClearFilters}
          aria-label="Clear all filters"
        >
          Clear Filters
        </button>
      )}
      {onViewModeChange && (
        <div className={styles.viewToggle}>
          <button
            type="button"
            className={`${styles.viewToggleButton} ${viewMode === 'table' ? styles.viewToggleActive : ''}`}
            onClick={() => onViewModeChange('table')}
            aria-label="Table view"
            aria-pressed={viewMode === 'table'}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span className={styles.srOnly}>Table</span>
          </button>
          <button
            type="button"
            className={`${styles.viewToggleButton} ${viewMode === 'grid' ? styles.viewToggleActive : ''}`}
            onClick={() => onViewModeChange('grid')}
            aria-label="Grid view"
            aria-pressed={viewMode === 'grid'}
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="3" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="2"/>
              <rect x="11" y="3" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="2"/>
              <rect x="11" y="11" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <span className={styles.srOnly}>Grid</span>
          </button>
        </div>
      )}
    </div>
  );
}

