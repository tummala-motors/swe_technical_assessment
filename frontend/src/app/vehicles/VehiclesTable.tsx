'use client';

import { useState, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { TablePagination } from "@mui/material";
import styles from "./vehicles.module.css";
import { VehicleListItem } from "@/lib/api";

interface VehiclesTableProps {
  vehicles: VehicleListItem[];
}

export default function VehiclesTable({ vehicles }: VehiclesTableProps) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const paginatedVehicles = vehicles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const startIndex = page * rowsPerPage;

  useLayoutEffect(() => {
    if (containerRef.current) {
      containerRef.current.style.overflowX = 'hidden';
      const timer = setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.style.overflowX = 'auto';
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [page, rowsPerPage]);

  return (
    <div>
      <div 
        ref={containerRef}
        className={styles.tableContainer}
        role="region"
        aria-label="Vehicle table"
      >
        <table 
          style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, minWidth: 760 }}
          role="table"
          aria-label="Vehicle inventory"
        >
          <thead>
            <tr style={{ background: "#f8fafc" }}>
              <th style={th(70)} scope="col" aria-label="Row number">#</th>
              <th style={th(320)} scope="col">VIN</th>
              <th style={th(240)} scope="col">Manufacturer</th>
              <th style={th(240)} scope="col">Model</th>
              <th style={{ ...th(140), textAlign: "right" }} scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedVehicles.map((v, i) => (
              <tr 
                key={`${v.vin}-${page}`} 
                className={styles.tableRow}
                style={{ 
                  borderTop: "1px solid #e5eaf2",
                  animationDelay: `${i * 0.05}s`
                }}
              >
                <td style={td()}>{startIndex + i + 1}</td>
                <td style={{ ...td(), fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" }}>
                  <span aria-label={`Vehicle Identification Number ${v.vin}`}>{v.vin}</span>
                </td>
                <td style={td()}>{v.manufacturer || "—"}</td>
                <td style={td()}>{v.model || "—"}</td>
                <td style={{ ...td(), textAlign: "right" }}>
                  <Link 
                    className={styles.link} 
                    href={v.listing_path}
                    aria-label={`View details for ${v.manufacturer} ${v.model} with VIN ${v.vin}`}
                  >
                    View Details <span aria-hidden="true">↗</span>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={vehicles.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Rows per page:"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} of ${count !== -1 ? count : `more than ${to}`}`}
        aria-label="Table pagination"
        sx={{
          borderTop: "1px solid #e5eaf2",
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

function th(width: number) {
  return {
    width,
    padding: "14px 18px",
    textAlign: "left" as const,
    fontSize: 13,
    color: "#64748b",
    fontWeight: 800,
    borderBottom: "1px solid #e5eaf2",
  };
}

function td() {
  return {
    padding: "18px",
    fontSize: 14,
    color: "#0f172a",
    borderBottom: "1px solid #e5eaf2",
    background: "#ffffff",
  };
}
