
import styles from "./vehicles.module.css";
import { api } from "@/lib/api";
import AddVehicleButton from "./new/AddVehicleButton";
import AppHeader from "@/components/AppHeader";
import VehiclesPageClient from "./VehiclesPageClient";

export default async function VehiclesPage() {
  const vehicles = await api.listVehicles();

  return (
    <>
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>
      <main className={styles.page} id="main-content" role="main">
        <AppHeader />
        <div className={styles.container}>
          <header className={styles.header}>
            <div>
              <h1 className={styles.title}>Vehicle Inventory</h1>
              <p className={styles.subtitle}>Manage and browse all vehicles in your dealership</p>
            </div>

            <AddVehicleButton />
          </header>

          {vehicles.length === 0 ? (
            <section 
              className={styles.tableCard}
              aria-label="Vehicle inventory table"
            >
              <div className={styles.empty} role="status" aria-live="polite">
                <p className={styles.emptyTitle}>No vehicles yet</p>
                <p className={styles.emptyHint}>Add your first vehicle to start building inventory.</p>
                <AddVehicleButton />
              </div>
            </section>
          ) : (
            <VehiclesPageClient vehicles={vehicles} />
          )}
        </div>
      </main>
    </>
  );
}
