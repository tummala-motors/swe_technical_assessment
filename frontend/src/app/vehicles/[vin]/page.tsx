import Link from "next/link";
import styles from "./listing.module.css";
import { notFound } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import Gallery from "./Gallery";
import AppHeader from "@/components/AppHeader";



export default async function VehicleListingPage({
  params,
}: {
  params: Promise<{ vin: string }> | { vin: string };
}) {
  const resolvedParams = params instanceof Promise ? await params : params;
  const vin = decodeURIComponent(resolvedParams.vin);

  let vehicle;
  try {
    vehicle = await api.getVehicle(vin);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }

  const images = vehicle.image_urls ?? [];
  const title = `${vehicle.manufacturer} ${vehicle.model}`;
  
  const yearMatch = vehicle.description.match(/\b(19|20)\d{2}\b/);
  const year = yearMatch ? yearMatch[0] : "2021";

  return (
    <div className={styles.shell}>
      <a href="#main-content" className={styles.skipLink}>
        Skip to main content
      </a>
      <AppHeader />
      <main className={styles.page} id="main-content" role="main">
        <nav className={styles.breadcrumb} aria-label="Breadcrumb navigation">
          <ol className={styles.breadcrumbList}>
            <li>
              <Link href="/vehicles" className={styles.breadcrumbLink}>
                Inventory
              </Link>
            </li>
            <li className={styles.breadcrumbSeparator} aria-hidden="true">›</li>
            <li className={styles.breadcrumbCurrent} aria-current="page">
              {vehicle.manufacturer} {vehicle.model}
            </li>
          </ol>
        </nav>

        <section className={styles.top} aria-label="Vehicle details">
          <div className={styles.leftCol}>
            <Gallery images={images} alt={title} />
            
            <section className={styles.specsSection} aria-labelledby="specifications-heading">
              <h2 id="specifications-heading" className={styles.sectionHeader}>
                <span className={styles.sectionIcon} aria-hidden="true">#</span>
                <span className={styles.sectionTitle}>Specifications</span>
              </h2>
              <dl className={styles.specsGrid} role="list">
                <div className={styles.specCard} role="listitem">
                  <dt className={styles.specLabel}>VIN</dt>
                  <dd className={styles.specValue} aria-label={`Vehicle Identification Number ${vehicle.vin}`}>{vehicle.vin}</dd>
                </div>
                <div className={styles.specCard} role="listitem">
                  <dt className={styles.specLabel}>Manufacturer</dt>
                  <dd className={styles.specValue}>{vehicle.manufacturer}</dd>
                </div>
                <div className={styles.specCard} role="listitem">
                  <dt className={styles.specLabel}>Model</dt>
                  <dd className={styles.specValue}>{vehicle.model}</dd>
                </div>
                <div className={styles.specCard} role="listitem">
                  <dt className={styles.specLabel}>Year</dt>
                  <dd className={styles.specValue}>{year}</dd>
                </div>
              </dl>
            </section>
          </div>

          <aside className={styles.detailsCard} aria-label="Vehicle information">
            <div className={styles.statusBadge} role="status" aria-label="Vehicle status: Available">
              <span className={styles.statusIndicator} aria-hidden="true"></span>
              <span>Available</span>
            </div>
            
            <div className={styles.titleSection}>
              <h1 className={styles.title}>{vehicle.manufacturer} {vehicle.model}</h1>
              <p className={styles.year} aria-label={`Year: ${year}`}>{year}</p>
            </div>

            <section className={styles.section} aria-labelledby="description-heading">
              <h2 id="description-heading" className={styles.sectionHeader}>
                <span className={styles.sectionTitle}>Description</span>
              </h2>
              <p className={styles.desc}>{vehicle.description}</p>
            </section>

            <button className={styles.contactButton} aria-label="Contact dealer about this vehicle">
              Contact Dealer
            </button>
          </aside>
          
        </section>
      </main>
    </div>
  );
}
