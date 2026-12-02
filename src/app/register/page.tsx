"use client";
import { useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function RegisterHod() {
  const router = useRouter();
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [college,setCollege] = useState("");
  const [branch,setBranch] = useState("");
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  async function register(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const credential = await createUserWithEmailAndPassword(auth,email.trim().toLowerCase(),password);
      await updateProfile(credential.user,{displayName:name.trim()});
      const token = await credential.user.getIdToken(true);
      const response = await fetch("/api/hod/register",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},body:JSON.stringify({name,college,branch})});
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Registration failed.");
      await credential.user.getIdToken(true);
      router.replace("/hod");
    } catch (err:any) { setMessage(err.message || "Could not complete registration."); }
    finally { setBusy(false); }
  }
  return <main className="shell" style={{maxWidth:520,marginTop:55}}><section className="card">
    <div className="brand">TalentFarm</div><p className="muted">HOD self-registration</p><h1 style={{fontSize:25,marginTop:22}}>Create HOD Account</h1>
    <p className="muted">Register with your name, email, college and branch. You will see student records matching your college and branch.</p>
    <form onSubmit={register}>
      <label>Full Name</label><input required value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" />
      <label>Email ID</label><input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@college.edu" />
      <label>Password</label><input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" />
      <label>College</label><input required value={college} onChange={e=>setCollege(e.target.value)} placeholder="College name exactly as in student Excel" />
      <label>Branch</label><input required value={branch} onChange={e=>setBranch(e.target.value)} placeholder="Branch exactly as in student Excel" />
      <button className="btn" disabled={busy} style={{width:"100%"}}>{busy?"Registering...":"Register as HOD"}</button>
    </form>
    {message&&<p className="error">{message}</p>}
    <p className="small">Already registered? <a href="/">Login here</a></p>
  </section></main>;
}
