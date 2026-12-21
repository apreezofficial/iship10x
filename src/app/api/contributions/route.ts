import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = await fetch("https://github.com/users/apreezofficial/contributions", { next: { revalidate: 3600 }, headers: { Accept: "text/html" } });
    if (!response.ok) throw new Error("GitHub unavailable");
    const html = await response.text();
    const days = [...html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)].map(([tag]) => {
      const date = tag.match(/data-date="([^"]+)"/)?.[1] ?? "";
      const level = Number(tag.match(/data-level="(\d+)"/)?.[1] ?? 0);
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      const tooltip = id ? html.match(new RegExp('<tool-tip[^>]*for="' + id.replace(/[.*+?^$${}()|[\]\\]/g, "\\$&") + '"[^>]*>([\\s\\S]*?)</tool-tip>'))?.[1] : "";
      const count = Number(tooltip?.match(/([\d,]+) contributions?/i)?.[1].replace(/,/g, "") ?? level);
      return { date, level, count };
    }).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d.date)).sort((a,b) => a.date.localeCompare(b.date));
    if (!days.length) throw new Error("No contribution data");
    return NextResponse.json(days);
  } catch {
    return NextResponse.json([], { status: 503 });
  }
}
