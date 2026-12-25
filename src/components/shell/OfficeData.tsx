"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { OfficeDataValue } from "@/lib/officeData";

const Context = createContext<OfficeDataValue | null>(null);

export function OfficeData({ value, children }: { value: OfficeDataValue; children: ReactNode }) {
  return <Context value={value}>{children}</Context>;
}

export const useOfficeData = () => useContext(Context)!;
