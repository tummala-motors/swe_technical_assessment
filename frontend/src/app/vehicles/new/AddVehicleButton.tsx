'use client';

import { useState } from "react";
import AddVehicleModal from "./AddVehicleModal";
import styles from "../vehicles.module.css";

export default function AddVehicleButton() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <button className={styles.primaryButton} onClick={() => setIsModalOpen(true)}>
        <span className={styles.plus} aria-hidden>
          +
        </span>
        Add New Vehicle
      </button>
      <AddVehicleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}

