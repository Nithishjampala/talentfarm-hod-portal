"use client";
import { useState } from "react";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export default function Home() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState("");
  const [message,setMessage]=useState(""); const [busy,setBusy]=useState(false);
  const router=useRouter();
  async function login(e:React.FormEvent){
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const credential=await signInWithEmailAndPassword(auth,email,password);
      const token=await credential.user.getIdTokenResult(true);
      const role=token.claims.role;
      if(role==="admin") router.push("/admin");
      else if(role==="hod") router.push("/hod");
      else { await auth.signOut(); setMessage("This account has no portal role. Contact the administrator."); }
    } catch { setMessage("Login failed. Check your email and password."); }
    finally {setBusy(false);}
  }
  async function reset(){
    if(!email){setMessage("Enter your email ID first.");return;}
    try {await sendPasswordResetEmail(auth,email);setMessage("Password reset email sent. Check your inbox.");}
    catch {setMessage("Could not send reset email. Contact the administrator.");}
  }
  return <main className="shell" style={{maxWidth:460,marginTop:90}}>
    <div className="card">
      <div className="brand">TalentFarm</div><p className="muted">Student Data & HOD Management Portal</p>
      <h1 style={{fontSize:25,marginTop:28}}>Portal Login</h1><p className="muted">Sign in with your assigned account.</p>
      <form onSubmit={login}>
        <label>Email ID</label><input type="email" required value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@college.edu"/>
        <label>Password</label><input type="password" required value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter password"/>
        <button className="btn" disabled={busy} style={{width:"100%"}}>{busy?"Signing in...":"Login"}</button>
      </form>
      <button className="btn secondary" onClick={reset} style={{width:"100%",marginTop:10}}>Forgot password?</button>
      <p className="small" style={{textAlign:"center",marginTop:16}}>HOD first time here? <a href="/register">Register as HOD</a></p>
      {message&&<p className="error" style={{marginTop:14}}>{message}</p>}
    </div>
    <p className="small" style={{textAlign:"center"}}>Access is controlled by the portal administrator.</p>
  </main>;
}
