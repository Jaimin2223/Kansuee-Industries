import { Poppins } from "next/font/google";
import Image from "next/image";
import styles from "./division-tabs.module.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["600"], display: "swap" });

export type Division = "hardware" | "stationery";

const tabs = [
  { id: "hardware", label: "Hardware Division", icon: "/images/product-tape-icon.png" },
  { id: "stationery", label: "Stationery Division", icon: "/images/product-notebook-icon.png" },
] as const;

export function DivisionTabs({ value, onChange, className = "" }: { value: Division; onChange: (division: Division) => void; className?: string }) {
  return (
    <div className={`${styles.tabs} ${poppins.className} ${className}`} role="group" aria-label="Product divisions">
      {tabs.map(({ id, label, icon }) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
          <Image src={icon} alt="" width={24} height={24} />{label}
        </button>
      ))}
    </div>
  );
}
