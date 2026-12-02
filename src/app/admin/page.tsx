"use client";
import { useEffect,useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth,db } from "@/lib/firebase";
import { get, ref } from "firebase/database";
import { useRouter } from "next/navigation";
import * as XLSX from "xlsx";

type Student={recordId:string;timestamp:string;rollNo:string;name:string;email:string;mobile:string;gender:string;college:string;course:string;branch:string;year:string;semester:string;section:string};
// Keep identifiers such as Roll No as strings. With raw:true, XLSX returns
// numeric cells as numbers, avoiding display strings such as 2.41013E+11.
function cellText(value: unknown): string {
 if (value === null || value === undefined) return "";
 if (typeof value === "number") {
  if (Number.isSafeInteger(value)) return String(value);
  return String(value);
 }
 if (value instanceof Date) return value.toISOString();
 return String(value).trim();
}
export default function Admin(){
 const router=useRouter(); const [ready,setReady]=useState(false); const [students,setStudents]=useState<Student[]>([]);
 const [hods,setHods]=useState<any[]>([]); const [file,setFile]=useState<File|null>(null); const [msg,setMsg]=useState("");
 useEffect(()=>onAuthStateChanged(auth,async u=>{if(!u){router.replace("/");return;} const t=await u.getIdTokenResult(true);if(t.claims.role!=="admin"){router.replace("/");return;}setReady(true);load();}),[router]);
 async function load(){
  const [s,h]=await Promise.all([get(ref(db,"students")),get(ref(db,"users"))]);
  const studentTree=s.val()||{}; const userTree=h.val()||{};
  setStudents(Object.values(studentTree).flatMap((group:any)=>Object.values(group||{})) as Student[]);
  setHods(Object.values(userTree).filter((x:any)=>x?.role==="hod"));
 }
 async function upload(){
  if(!file){setMsg("Choose an Excel file.");return;} setMsg("Reading Excel...");
  try{
   const buf=await file.arrayBuffer();const wb=XLSX.read(buf,{cellDates:true});const rows=XLSX.utils.sheet_to_json<Record<string,any>>(wb.Sheets[wb.SheetNames[0]],{defval:"",raw:true});
   const normalized:Student[]=rows.map((r,index)=>({
    recordId:`row_${String(index+2).padStart(6,"0")}_${cellText(r["Roll No"]??r.rollNo??"unknown").replace(/[^a-zA-Z0-9_-]/g,"_")}`,
    timestamp:cellText(r["Timestamp"]??r.timestamp??""),
    rollNo:cellText(r.rollNo??r["Roll No"]??r["Roll Number"]??""),
    name:cellText(r.name??r["Student Name"]??r["Name"]??""),
    email:cellText(r.email??r["Email ID"]??r["Email"]??""),
    mobile:cellText(r.mobile??r["Mobile Number"]??r["Mobile"]??""),
    gender:cellText(r.gender??r["Gender"]??""),
    college:cellText(r.college??r["College"]??""),
    course:cellText(r.course??r["Course"]??"B.Tech"),
    branch:cellText(r.branch??r["Branch"]??""),
    year:cellText(r.year??r["Year"]??""),
    semester:cellText(r.semester??r["Semester"]??""),
    section:cellText(r.section??r["Section"]??"")
   }));
   if(normalized.some(s=>!s.rollNo||!s.name||!s.college||!s.branch)){setMsg("Required columns: Roll No, Name, College and Branch.");return;}
   const token=await auth.currentUser!.getIdToken();
   const res=await fetch("/api/admin/import",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${token}`},body:JSON.stringify({students:normalized})});
   const data=await res.json();if(!res.ok)throw new Error(data.error||"Import failed");
   setMsg(`Imported ${data.count} student records.`);await load();
  }catch(e:any){setMsg(e.message||"Excel import failed.");}
 }

 if(!ready)return <main className="shell">Checking admin access...</main>;
 return <main className="shell">
  <header className="top"><div><div className="brand">TalentFarm / Admin</div><p className="muted">Manage student records and HOD access.</p></div><button className="btn secondary" onClick={()=>signOut(auth)}>Logout</button></header>
  <div className="grid"><div className="card"><div className="muted">Total students</div><div className="stat">{students.length}</div></div><div className="card"><div className="muted">Registered HODs</div><div className="stat">{hods.length}</div></div></div>
  <section className="card"><h2>1. Upload Student Excel</h2><p className="muted">Upload .xlsx or .xls. Required columns: Roll No, Name, College and Branch. Optional: Email ID, Mobile Number, Course, Year, Semester, Section.</p><input type="file" accept=".xlsx,.xls" onChange={e=>setFile(e.target.files?.[0]||null)}/><button className="btn" onClick={upload}>Upload Excel</button></section>
  <section className="card"><h2>2. HOD Accounts</h2><p className="muted">HODs register themselves using their name, email, college and branch. Their registration appears here automatically.</p><div className="tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>College</th><th>Branch</th></tr></thead><tbody>{hods.map((h,i)=><tr key={i}><td>{h.name}</td><td>{h.email}</td><td>{h.college}</td><td>{h.branch}</td></tr>)}</tbody></table></div></section>
  <section className="card"><h2>3. Student Records</h2><div className="tablewrap"><table><thead><tr><th>Timestamp</th><th>Roll No</th><th>Name</th><th>Email</th><th>Gender</th><th>College</th><th>Branch</th><th>Year</th><th>Semester</th></tr></thead><tbody>{students.slice(0,100).map((s,i)=><tr key={i}><td>{s.timestamp}</td><td>{s.rollNo}</td><td>{s.name}</td><td>{s.email}</td><td>{s.gender}</td><td>{s.college}</td><td>{s.branch}</td><td>{s.year}</td><td>{s.semester}</td></tr>)}</tbody></table></div><p className="small">Showing up to 100 records.</p></section>
  {msg&&<p className={msg.includes("created")||msg.includes("Imported")?"success":"error"}>{msg}</p>}
 </main>;
}
