const show = process.env.NEXT_PUBLIC_SHOW_PLACEHOLDERS !== "false";

export type Segment = { text: string; kind: "plain" | "bold" | "placeholder" };

export function segments(value: string, showPlaceholders = show): Segment[] {
  return value
    .split(/(\[[^\]]*\]|\*\*[^*]+\*\*)/)
    .flatMap((part): Segment[] => {
      if (!part) return [];
      if (part.startsWith("[")) return showPlaceholders ? [{ text: part, kind: "placeholder" }] : [];
      if (part.startsWith("**")) return [{ text: part.slice(2, -2), kind: "bold" }];
      return [{ text: part, kind: "plain" }];
    });
}

export function isFilled(value: string | number | null | undefined, showPlaceholders = show) {
  return value != null && segments(String(value), showPlaceholders).some((s) => s.text.trim());
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthName(value: string) {
  const [year, month] = value.split("-");
  return month ? `${months[Number(month) - 1]} ${year}` : year;
}

export function period(from: string, to: string | null) {
  return `${monthName(from)} to ${to ? monthName(to) : "now"}`;
}
