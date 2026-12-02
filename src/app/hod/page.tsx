"use client";
import { useEffect,useState } from "react";
import { onAuthStateChanged,signOut } from "firebase/auth";
import { auth,db } from "@/lib/firebase";
import { get,ref } from "firebase/database";
import { useRouter } from "next/navigation";
export default function Hod(){
 const router=useRouter();const [profile,setProfile]=useState<any>(null);const [students,setStudents]=useState<any[]>([]);const [error,setError]=useState("");const [selectedYear,setSelectedYear]=useState("all");const [selectedSection,setSelectedSection]=useState("all");
 useEffect(()=>onAuthStateChanged(auth,async u=>{
  if(!u){router.replace("/");return;}
  try{
   const token=await u.getIdTokenResult(true);if(token.claims.role!=="hod"){router.replace("/");return;}
   const mappingKey=String(token.claims.mappingKey||"");if(!mappingKey){setError("Your HOD account has no assigned mapping. Contact the administrator.");return;}
   const [p,s]=await Promise.all([get(ref(db,`users/${u.uid}`)),get(ref(db,`students/${mappingKey}`))]);
   if(!p.exists()){setError("HOD profile not found.");return;}
   setProfile(p.val());setStudents(s.exists()?Object.values(s.val()):[]);
  }catch(e:any){setError(e.message||"Unable to load your assigned records.");}
 }),[router]);
 const years=Array.from(new Set(students.map((s:any)=>String(s.year??"").trim()).filter(Boolean))).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:"base"}));
 const sections=Array.from(new Set(students.map((s:any)=>String(s.section??"").trim()).filter(Boolean))).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true,sensitivity:"base"}));
 const filteredStudents=students.filter((s:any)=>(selectedYear==="all"||String(s.year??"").trim()===selectedYear)&&(selectedSection==="all"||String(s.section??"").trim()===selectedSection));
 return <main className="shell">
  <header className="top"><div><div className="brand">TalentFarm / HOD</div><p className="muted">Your assigned student records.</p></div><button className="btn secondary" onClick={()=>signOut(auth)}>Logout</button></header>
  {profile?<><section className="card"><h1>Welcome, {profile.name}</h1><p className="muted">{profile.college} · {profile.branch}</p></section>
   <div className="grid"><div className="card"><div className="muted">Assigned students</div><div className="stat">{students.length}</div></div><div className="card"><div className="muted">Assigned branch</div><div style={{fontSize:20,fontWeight:800,marginTop:8}}>{profile.branch}</div></div></div>
   <section className="card"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:16,flexWrap:"wrap",marginBottom:16}}><div><h2>Student Details</h2><p className="muted" style={{marginTop:4}}>Filter your assigned students by academic year and section.</p></div><div style={{display:"flex",gap:12,flexWrap:"wrap",alignItems:"end"}}><label style={{display:"grid",gap:6,fontSize:13,fontWeight:600}}>Year<select value={selectedYear} onChange={e=>setSelectedYear(e.target.value)} style={{minWidth:145,padding:"10px 12px",border:"1px solid #d1d5db",borderRadius:8,background:"white",color:"#111827"}}><option value="all">All Years</option>{years.map(y=><option key={y} value={y}>{y}</option>)}</select></label><label style={{display:"grid",gap:6,fontSize:13,fontWeight:600}}>Section<select value={selectedSection} onChange={e=>setSelectedSection(e.target.value)} style={{minWidth:145,padding:"10px 12px",border:"1px solid #d1d5db",borderRadius:8,background:"white",color:"#111827"}}><option value="all">All Sections</option>{sections.map(section=><option key={section} value={section}>{section}</option>)}</select></label><button className="btn secondary" onClick={()=>{setSelectedYear("all");setSelectedSection("all");}}>Clear Filters</button></div></div><p className="muted" style={{marginBottom:12}}>Showing {filteredStudents.length} of {students.length} students</p><div className="tablewrap"><table><thead><tr><th>Timestamp</th><th>Roll No</th><th>Name</th><th>Email</th><th>Gender</th><th>Mobile</th><th>College</th><th>Course</th><th>Branch</th><th>Year</th><th>Semester</th><th>Section</th></tr></thead><tbody>{filteredStudents.map((s:any,i)=><tr key={s.recordId||i}><td>{s.timestamp}</td><td>{s.rollNo}</td><td>{s.name}</td><td>{s.email}</td><td>{s.gender}</td><td>{s.mobile}</td><td>{s.college}</td><td>{s.course}</td><td>{s.branch}</td><td>{s.year}</td><td>{s.semester}</td><td>{s.section}</td></tr>)}</tbody></table></div>{students.length===0&&<p className="muted">No students match your assigned mapping yet.</p>}{students.length>0&&filteredStudents.length===0&&<p className="muted">No students match the selected year and section. Try clearing the filters.</p>}</section>
  </>:<section className="card">{error||"Loading your assigned dashboard..."}</section>}
 </main>;
}
