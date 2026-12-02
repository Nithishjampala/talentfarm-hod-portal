import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb, makeMappingKey } from "@/lib/firebase-admin";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const header = req.headers.get("authorization") || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!token) return NextResponse.json({ error: "Please sign in again to complete registration." }, { status: 401 });
    const decoded = await adminAuth().verifyIdToken(token);
    const b = await req.json();
    const name = String(b.name || "").trim();
    const email = String(decoded.email || "").trim().toLowerCase();
    const college = String(b.college || "").trim();
    const branch = String(b.branch || "").trim();
    if (!name || !email || !college || !branch) {
      return NextResponse.json({ error: "Name, email, college and branch are required." }, { status: 400 });
    }
    if (decoded.role === "admin") return NextResponse.json({ error: "An Admin account cannot register as an HOD." }, { status: 403 });
    const mappingKey = makeMappingKey({ college, branch });
    const profile = { uid: decoded.uid, role: "hod", name, email, college, branch, mappingKey, createdAt: new Date().toISOString() };
    const existingUser = await adminAuth().getUser(decoded.uid);
    await adminAuth().setCustomUserClaims(decoded.uid, { ...(existingUser.customClaims || {}), role: "hod", mappingKey });
    await adminDb().ref(`users/${decoded.uid}`).set(profile);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "HOD registration failed." }, { status: 400 });
  }
}
