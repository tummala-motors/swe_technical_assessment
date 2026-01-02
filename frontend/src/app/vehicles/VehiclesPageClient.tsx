'use client';

import { useState } from "react";
import styles from "./vehicles.module.css";
import VehiclesTable from "./VehiclesTable";
import VehiclesGridView from "./VehiclesGridView";
import SearchFilterBar from "./SearchFilterBar";
import { VehicleListItem } from "@/lib/api";

interface VehiclesPageClientProps {
  vehicles: VehicleListItem[];
}

export default function VehiclesPageClient({ vehicles }: VehiclesPageClientProps) {
  const [filteredVehicles, setFilteredVehicles] = useState<VehicleListItem[]>(vehicles);
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  return (
    <>
      <SearchFilterBar 
        vehicles={vehicles} 
        onFilterChange={setFilteredVehicles}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />
      <section 
        className={viewMode === 'table' ? styles.tableCard : styles.gridCardContainer}
        aria-label={viewMode === 'table' ? "Vehicle inventory table" : "Vehicle inventory grid"}
      >
        {filteredVehicles.length === 0 ? (
          <div className={styles.empty} role="status" aria-live="polite">
            <p className={styles.emptyTitle}>No vehicles found</p>
            <p className={styles.emptyHint}>Try adjusting your search or filter criteria.</p>
          </div>
        ) : viewMode === 'table' ? (
          <VehiclesTable vehicles={filteredVehicles} />
        ) : (
          <VehiclesGridView vehicles={filteredVehicles} />
        )}
      </section>
    </>
  );
}

