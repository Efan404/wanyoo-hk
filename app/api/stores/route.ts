import { NextResponse } from "next/server";
import { STORES } from "@/lib/wanyoo";

export async function GET() {
  const stores = Object.entries(STORES).map(([code, name]) => ({ code, name }));
  return NextResponse.json(stores);
}
