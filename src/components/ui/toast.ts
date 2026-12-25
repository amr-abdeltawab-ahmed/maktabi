import { create } from "zustand";

export type Toast = { id: number; message: string; tone?: "success" | "info" | "error"; action?: { label: string; onClick: () => void } };

export const useToasts = create<{ toasts: Toast[] }>(() => ({ toasts: [] }));

let nextId = 0;

export function dismiss(id: number) {
  useToasts.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
}

export function toast(value: Omit<Toast, "id">) {
  const id = ++nextId;
  useToasts.setState((s) => ({ toasts: [...s.toasts, { ...value, id }] }));
  if (!value.action) setTimeout(() => dismiss(id), 5000);
  return id;
}
