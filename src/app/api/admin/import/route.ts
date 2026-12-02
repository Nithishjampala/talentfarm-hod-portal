import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb, makeMappingKey } from "@/lib/firebase-admin";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const decoded = await adminAuth().verifyIdToken(token);
    if (decoded.role !== "admin") return NextResponse.json({ error: "Admin access required" }, { status: 403 });
    const body = await req.json();
    const rows = body.students;
    if (!Array.isArray(rows) || rows.length === 0) return NextResponse.json({ error: "No student rows received." }, { status: 400 });
    if (rows.length > 4000) return NextResponse.json({ error: "Maximum 4,000 rows per upload. Split larger files." }, { status: 400 });

    const updates: Record<string, unknown> = {};
    for (const s of rows) {
      const recordId = String(s.recordId || "").trim();
      if (!recordId) throw new Error("Each imported row must have a stable recordId.");
      for (const field of ["college", "course", "branch", "year", "semester", "section"]) {
        if (!String(s[field] ?? "").trim()) throw new Error(`Student row is missing ${field}.`);
      }
      const mappingKey = makeMappingKey(s);
      updates[`students/${mappingKey}/${recordId}`] = { ...s, updatedAt: new Date().toISOString() };
    }
    await adminDb().ref().update(updates);
    return NextResponse.json({ ok: true, count: rows.length });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Import failed" }, { status: 400 });
  }
}
