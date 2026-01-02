'use client';

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { TablePagination } from "@mui/material";
import styles from "./vehicles.module.css";
import { VehicleListItem } from "@/lib/api";

interface VehiclesGridViewProps {
  vehicles: VehicleListItem[];
}

function GridCardImage({ vehicle }: { vehicle: VehicleListItem }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const imageUrls = vehicle.image_urls && vehicle.image_urls.length > 0 
    ? vehicle.image_urls 
    : (vehicle.image_url ? [vehicle.image_url] : []);

  useEffect(() => {
    if (!isHovering || imageUrls.length <= 1) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    setCurrentImageIndex((prev) => (prev + 1) % imageUrls.length);

    intervalRef.current = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % imageUrls.length);
    }, 3000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [imageUrls, isHovering]);

  if (imageUrls.length === 0) {
    return (
      <div className={styles.gridImagePlaceholder}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    );
  }

  const handleMouseEnter = () => {
    setIsHovering(true);
    setCurrentImageIndex(0);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setCurrentImageIndex(0);
  };

  return (
    <div
      className={styles.gridImageContainer}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div 
        className={styles.gridImageSlider}
        style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
      >
        {imageUrls.map((url, index) => (
          <img
            key={`${vehicle.vin}-${index}`}
            src={url}
            alt={`${vehicle.manufacturer} ${vehicle.model} - Image ${index + 1} of ${imageUrls.length}`}
            className={styles.gridImage}
            loading="lazy"
          />
        ))}
      </div>
    </div>
  );
}

export default function VehiclesGridView({ vehicles }: VehiclesGridViewProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(12);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const paginatedVehicles = vehicles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <div>
      <div className={styles.gridContainer}>
        {paginatedVehicles.map((vehicle, i) => (
          <div 
            key={vehicle.vin} 
            className={styles.gridCard}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <Link href={vehicle.listing_path} className={styles.gridCardLink}>
              <div className={styles.gridImageWrapper}>
                <GridCardImage vehicle={vehicle} />
              </div>
              <div className={styles.gridCardContent}>
                <h3 className={styles.gridCardTitle}>{vehicle.manufacturer} {vehicle.model}</h3>
                <p className={styles.gridCardVin} aria-label={`Vehicle Identification Number ${vehicle.vin}`}>
                  {vehicle.vin}
                </p>
                {vehicle.description && (
                  <p className={styles.gridCardDescription}>
                    {vehicle.description.length > 120 
                      ? `${vehicle.description.substring(0, 120)}...` 
                      : vehicle.description}
                  </p>
                )}
                <div className={styles.gridCardAction}>
                  View Details <span aria-hidden="true">↗</span>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
      <TablePagination
        rowsPerPageOptions={[6, 12, 24, 48]}
        component="div"
        count={vehicles.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Items per page:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`}
        aria-label="Grid pagination"
        sx={{
          borderTop: "1px solid #e5eaf2",
          padding: "16px 24px",
          '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows, & .MuiTablePagination-select': {
            fontSize: '14px',
            color: '#0f172a',
          },
          '& .MuiIconButton-root': {
            color: '#0f172a',
          },
          '& .MuiIconButton-root:hover': {
            backgroundColor: '#f8fafc',
          },
          '& .MuiIconButton-root:focus-visible': {
            outline: '2px solid #2563eb',
            outlineOffset: '2px',
          },
        }}
      />
    </div>
  );
}

