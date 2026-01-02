import Link from "next/link";
import styles from "./AppHeader.module.css";

export default function AppHeader() {
  return (
    <div className={styles.appHeader}>
      <div className={styles.topbar}>
        <Link href="/vehicles" className={styles.brand}>
          <div className={styles.brandIcon} aria-hidden />
          <span className={styles.brandName}>AutoVault</span>
        </Link>
      </div>
    </div>
  );
}

