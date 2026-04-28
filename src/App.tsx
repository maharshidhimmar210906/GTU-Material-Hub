/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Code2, 
  Cpu, 
  Database, 
  Download, 
  Eye,
  GraduationCap, 
  Mail, 
  Menu, 
  Terminal, 
  X,
  FileText,
  Upload,
  Send,
  ShieldCheck
} from "lucide-react";
import React, { useState, useEffect } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth, googleProvider, signInWithPopup } from "./lib/firebase";
import { onAuthStateChanged, User } from "firebase/auth";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface FileResource {
  id: string;
  name: string;
  type: "PDF" | "Notes" | "Paper";
  size: string;
}

interface Subject {
  id: string;
  title: string;
  description: string;
  icon: typeof BookOpen;
  files: FileResource[];
  driveLink?: string;
}

const SUBJECTS: Subject[] = [
  {
    id: "math",
    title: "Discrete Mathematics",
    description: "Master logic, set theory, graph theory, and mathematical structures.",
    icon: BookOpen,
    driveLink: "https://drive.google.com/drive/folders/math_placeholder", // Replace with real links
    files: [
      { id: "m1", name: "Unit 1: Logic & Proofs", type: "Notes", size: "2.4 MB" },
      { id: "m2", name: "GTU Mid-Sem 2024 Paper", type: "Paper", size: "1.1 MB" },
      { id: "m3", name: "Graph Theory Reference", type: "PDF", size: "5.8 MB" },
    ]
  },
  {
    id: "ada",
    title: "Analysis and Design of Algorithms (ADA)",
    description: "In-depth study of algorithm analysis and complex design techniques.",
    icon: Terminal,
    driveLink: "https://drive.google.com/drive/folders/ada_placeholder", // Replace with real links
    files: [
      { id: "a1", name: "Dynamic Programming Guide", type: "Notes", size: "3.2 MB" },
      { id: "a2", name: "ADA Previous Year Papers", type: "Paper", size: "4.5 MB" },
      { id: "a3", name: "Complexity Analysis Cheat Sheet", type: "PDF", size: "0.8 MB" },
    ]
  },
  {
    id: "coa",
    title: "Computer Organization & Architecture (COA)",
    description: "Internal computer architecture, memory management, and CPU systems.",
    icon: Cpu,
    files: [
      { id: "c1", name: "CPU Pipeline Notes", type: "Notes", size: "1.9 MB" },
      { id: "c2", name: "Memory Hierarchy PDF", type: "PDF", size: "2.7 MB" },
      { id: "c3", name: "8085 Microprocessor Summary", type: "Notes", size: "1.2 MB" },
    ]
  },
  {
    id: "oop",
    title: "Object Oriented Programming (OOP)",
    description: "Principles of abstraction, encapsulation, and polymorphism.",
    icon: Code2,
    files: [
      { id: "o1", name: "OOPs Concepts with C++", type: "Notes", size: "3.1 MB" },
      { id: "o2", name: "Inheritance & Polymorphism", type: "PDF", size: "2.2 MB" },
      { id: "o3", name: "GTU Question Bank - OOP", type: "Paper", size: "1.5 MB" },
    ]
  },
  {
    id: "os",
    title: "Operating Systems (OS)",
    description: "Process management, file systems, and concurrency mechanics.",
    icon: Database,
    files: []
  },
];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isContributeModalOpen, setIsContributeModalOpen] = useState(false);
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null);
  const [formType, setFormType] = useState<"request" | "submit">("submit");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formState, setFormState] = useState({
    subject: "",
    message: "",
    fileLink: ""
  });

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => setUser(u));
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const path = 'interactions';
    try {
      await addDoc(collection(db, path), {
        type: formType,
        subject: formState.subject,
        message: formState.message,
        fileLink: formType === "submit" ? formState.fileLink : "",
        createdAt: serverTimestamp(),
        userEmail: user?.email || "anonymous"
      });
      
      alert(`Thank you! Your ${formType === "submit" ? "contribution" : "request"} has been recorded securely.`);
      setIsContributeModalOpen(false);
      setFormState({ subject: "", message: "", fileLink: "" });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
      alert("Something went wrong. Please try again or check your connection.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="app-container" className="min-h-screen bg-[#0F172A] text-slate-100 font-sans selection:bg-purple-500/30 relative overflow-hidden">
      {/* Background Gradient Mesh */}
      <div id="bg-decoration" className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[80%] h-[80%] bg-purple-900/30 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[80%] h-[80%] bg-blue-900/20 rounded-full blur-[160px]" />
      </div>

      {/* Header */}
      <header id="site-header" className="sticky top-0 z-50 bg-[#0F172A]/80 backdrop-blur-xl border-b border-white/5">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div id="brand-logo" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-500/20">
              <GraduationCap size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">GTU Material Hub</span>
          </div>

          <div id="header-nav" className="hidden md:flex items-center gap-8">
            <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors underline-offset-4 hover:underline">Home</a>
            <button 
              onClick={() => { setFormType("request"); setIsContributeModalOpen(true); }}
              className="text-sm font-medium text-slate-400 hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              Contact Us
            </button>
            <button 
              id="header-contribute-btn"
              onClick={() => { setFormType("submit"); setIsContributeModalOpen(true); }}
              className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors flex items-center gap-2"
            >
              <Upload size={16} />
              Contribute
            </button>
            {user ? (
              <div className="flex items-center gap-3 pl-4 border-l border-white/10">
                <img src={user.photoURL || ""} alt="" className="w-8 h-8 rounded-full border border-white/20" />
                <button onClick={() => auth.signOut()} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white">Sign Out</button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="text-xs font-bold text-slate-400 hover:text-white transition-colors"
              >
                Sign In
              </button>
            )}
          </div>

          <button 
            id="mobile-nav-toggle"
            className="md:hidden p-2 text-slate-400 hover:text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </nav>
      </header>

      <main id="main-content" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <AnimatePresence mode="wait">
          {!activeSubject ? (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <section id="hero-banner" className="text-center mb-16 md:mb-24 max-w-4xl mx-auto">
                <div className="inline-block px-4 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold uppercase tracking-widest mb-8">
                  Secured Academic Repository
                </div>
                <h1 className="text-5xl md:text-7xl font-black text-white mb-8 leading-[1.1] tracking-tight">
                  Master Your Finals with <br/>
                  <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Premium Resources
                  </span>
                </h1>
                <p className="text-slate-400 text-lg md:text-xl leading-relaxed mb-12 max-w-2xl mx-auto">
                  A private hub for GTU engineering students to access verified study materials, 
                  past papers, and expert notes.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button 
                    onClick={() => { setFormType("submit"); setIsContributeModalOpen(true); }}
                    className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-bold text-lg hover:scale-105 active:scale-95 transition-all shadow-xl shadow-purple-900/20"
                  >
                    Start Contributing
                  </button>
                  <button 
                    onClick={() => { setFormType("request"); setIsContributeModalOpen(true); }}
                    className="w-full sm:w-auto px-8 py-4 bg-white/5 text-white border border-white/10 rounded-2xl font-bold text-lg hover:bg-white/10 transition-all active:scale-95"
                  >
                    Request Material
                  </button>
                </div>
              </section>

              <div id="subject-cards-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-32">
                {SUBJECTS.map((subject, index) => (
                  <motion.div
                    key={subject.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1, duration: 0.5 }}
                    className="group relative"
                    id={`card-${subject.id}`}
                  >
                    <div className="absolute inset-0 bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-[40px] shadow-2xl transition-all group-hover:bg-white/[0.05] group-hover:border-white/20 group-hover:-translate-y-2" />
                    
                    <div className="relative p-10 flex flex-col h-full">
                      <div className="w-16 h-16 bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/10 rounded-2xl flex items-center justify-center mb-8 text-purple-400 group-hover:scale-110 transition-transform">
                        <subject.icon size={32} />
                      </div>
                      <h3 className="text-2xl font-bold text-white mb-4 leading-tight">{subject.title}</h3>
                      <p className="text-slate-400 text-sm leading-relaxed mb-10 flex-1">
                        {subject.description}
                      </p>
                      
                      <div className="flex gap-4 mt-auto">
                        <button 
                          id={`view-btn-${subject.id}`} 
                          onClick={() => {
                            if (subject.driveLink) {
                              window.open(subject.driveLink, "_blank", "noreferrer");
                            } else {
                              setActiveSubject(subject);
                            }
                          }}
                          className="flex-1 flex items-center justify-center gap-2 py-4 px-4 bg-white/5 text-slate-300 border border-white/10 rounded-2xl font-bold text-sm hover:bg-white/10 transition-all"
                        >
                          <Eye size={18} />
                          {subject.driveLink ? "Open Drive" : "View Files"}
                        </button>
                        <button id={`download-btn-${subject.id}`} className="flex-1 flex items-center justify-center gap-2 py-4 px-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-bold text-sm hover:opacity-90 shadow-lg shadow-purple-900/20 transition-all">
                          <Download size={18} />
                          Bundle
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="file-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-4xl mx-auto"
            >
              <button 
                onClick={() => setActiveSubject(null)}
                className="flex items-center gap-2 text-slate-400 hover:text-white mb-10 transition-colors group"
              >
                <X size={20} className="group-hover:rotate-90 transition-transform" />
                <span className="font-bold uppercase tracking-widest text-[10px]">Back to Subjects</span>
              </button>

              <div className="mb-12 flex items-center gap-6">
                <div className="w-20 h-20 bg-purple-500/10 border border-purple-500/20 rounded-3xl flex items-center justify-center text-purple-400 shadow-xl shadow-purple-900/20">
                  <activeSubject.icon size={40} />
                </div>
                <div>
                  <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">{activeSubject.title}</h2>
                  <p className="text-slate-400 mt-2 font-medium">Verified academic resources for your preparation</p>
                </div>
              </div>

              <div className="bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-[48px] overflow-hidden shadow-2xl">
                <div className="p-8 md:p-14">
                  {activeSubject.files.length > 0 ? (
                    <div className="space-y-4">
                      {activeSubject.files.map((file) => (
                        <div 
                          key={file.id} 
                          className="group flex flex-col md:flex-row items-start md:items-center justify-between p-7 bg-white/[0.02] border border-white/5 rounded-3xl hover:bg-white/[0.05] hover:border-white/10 transition-all"
                        >
                          <div className="flex items-center gap-5 mb-4 md:mb-0">
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                              file.type === "PDF" ? "bg-red-500/10 text-red-400 border border-red-500/10" : 
                              file.type === "Notes" ? "bg-blue-500/10 text-blue-400 border border-blue-500/10" : 
                              "bg-purple-500/10 text-purple-400 border border-purple-500/10"
                            }`}>
                              <FileText size={28} />
                            </div>
                            <div>
                              <h4 className="text-white font-black text-lg group-hover:text-purple-400 transition-colors">{file.name}</h4>
                              <div className="flex items-center gap-3 mt-1.5 text-[10px]">
                                <span className="bg-white/5 px-2 py-0.5 rounded-md text-slate-400 font-black uppercase tracking-[0.15em] border border-white/5">{file.type}</span>
                                <span className="text-slate-500 font-bold uppercase tracking-widest">{file.size}</span>
                              </div>
                            </div>
                          </div>
                          <button className="w-full md:w-auto flex items-center justify-center gap-3 py-4 px-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-black text-xs hover:opacity-90 shadow-lg shadow-purple-900/20 transition-all active:scale-95">
                            <Download size={18} />
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center">
                      <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-8 text-slate-600">
                        <FileText size={40} />
                      </div>
                      <h3 className="text-2xl font-black text-white mb-4 tracking-tight">No files available for this subject yet.</h3>
                      <p className="text-slate-500 mb-10 max-w-sm mx-auto font-medium">Be the first to help your fellow students by contributing your notes or papers.</p>
                      <button 
                        onClick={() => { setFormType("submit"); setIsContributeModalOpen(true); }}
                        className="px-10 py-5 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-2xl font-black text-lg hover:scale-105 active:scale-95 transition-all shadow-xl shadow-purple-900/20"
                      >
                        Be the first to contribute!
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Security & Contribution Notice */}
        <div id="submission-policy-section" className="max-w-4xl mx-auto mt-32">
          <motion.div 
            whileInView={{ opacity: 1, scale: 1 }}
            initial={{ opacity: 0, scale: 0.9 }}
            className="bg-gradient-to-br from-slate-900 to-[#1E1B4B] rounded-[56px] p-10 md:p-24 border border-white/5 text-center relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-purple-600/10 blur-[100px] rounded-full translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-600/10 blur-[100px] rounded-full -translate-x-1/2 translate-y-1/2" />
            
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-24 h-24 bg-purple-500/10 border border-purple-500/20 rounded-[32px] flex items-center justify-center mb-12 text-purple-400">
                <ShieldCheck size={48} />
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white mb-10 tracking-tight">Security & Submission</h2>
              <div className="bg-white/[0.02] backdrop-blur-md border border-white/5 p-10 md:p-14 rounded-[40px] max-w-3xl">
                <p className="text-slate-400 leading-relaxed text-lg md:text-xl mb-12 font-medium">
                  <span className="text-purple-400 font-black block mb-5 uppercase tracking-[0.2em] text-xs">Submission Protocol</span>
                  Direct uploads are disabled for security. Your privacy is our priority. To share material or request a file, 
                  please use our secure contact form which sends all data privately to the administrator.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
                  <button 
                    onClick={() => { setFormType("submit"); setIsContributeModalOpen(true); }}
                    className="w-full sm:w-auto px-12 py-5 bg-white text-slate-900 rounded-2xl font-black text-lg hover:scale-105 active:scale-95 transition-all shadow-2xl"
                  >
                    Submit Material
                  </button>
                  <button 
                    onClick={() => { setFormType("request"); setIsContributeModalOpen(true); }}
                    className="w-full sm:w-auto px-12 py-5 bg-slate-800 text-white border border-slate-700 rounded-2xl font-black text-lg hover:bg-slate-700 transition-all active:scale-95"
                  >
                    Request Material
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* Footer */}
      <footer id="site-footer" className="border-t border-white/5 py-24 bg-[#040712] mt-32">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-10">
            <div className="w-10 h-10 bg-gradient-to-tr from-purple-600 to-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg">
              <GraduationCap size={22} />
            </div>
            <span className="font-black text-2xl text-white tracking-tight">GTU Material Hub</span>
          </div>
          <p className="text-slate-500 text-sm max-w-md mx-auto mb-14 leading-relaxed font-medium">
            Engineered for GTU students. Secure repository, private submissions, and verified academic excellence.
          </p>
          <div className="flex flex-wrap justify-center gap-10 text-xs font-black uppercase tracking-[0.2em] text-slate-500 mb-14">
            <a href="#" className="hover:text-purple-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-purple-400 transition-colors">Security Terms</a>
            <button 
              onClick={() => { setFormType("request"); setIsContributeModalOpen(true); }}
              className="hover:text-purple-400 transition-colors uppercase"
            >
              Admin Support
            </button>
          </div>
          <p className="text-slate-700 text-[10px] font-black uppercase tracking-[0.3em]">
            © 2026 GTU Material Hub — Designed by Engineers for Engineers
          </p>
        </div>
      </footer>

      {/* Contribution & Request Modal */}
      <AnimatePresence>
        {isContributeModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#040712]/95 backdrop-blur-md"
              onClick={() => setIsContributeModalOpen(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              id="contribute-modal"
              className="relative w-full max-w-2xl bg-[#0F172A] border border-white/10 rounded-[56px] shadow-2xl p-10 md:p-16 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/15 blur-[80px] rounded-full" />
              
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-12">
                  <div>
                    <h2 className="text-4xl font-black text-white tracking-tight">
                      {formType === "submit" ? "Submit Data" : "Request File"}
                    </h2>
                    <div className="flex gap-5 mt-6">
                      <button 
                        onClick={() => setFormType("submit")}
                        className={`text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-xl transition-all border ${formType === "submit" ? "bg-purple-600 text-white border-purple-500 shadow-lg shadow-purple-900/40" : "bg-white/5 text-slate-500 border-white/5 hover:bg-white/10"}`}
                      >
                        Contribute
                      </button>
                      <button 
                        onClick={() => setFormType("request")}
                        className={`text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 rounded-xl transition-all border ${formType === "request" ? "bg-white text-slate-900 border-white shadow-lg" : "bg-white/5 text-slate-500 border-white/5 hover:bg-white/10"}`}
                      >
                        Request
                      </button>
                    </div>
                  </div>
                  <button 
                    onClick={() => setIsContributeModalOpen(false)}
                    className="p-4 text-slate-400 hover:text-white hover:bg-white/5 rounded-2xl transition-all"
                  >
                    <X size={32} />
                  </button>
                </div>

                {/* Login hint if not logged in */}
                {!user && (
                  <div className="mb-8 p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl flex items-center justify-between gap-4">
                    <p className="text-xs text-slate-400 font-medium italic">Login optionally to track your contributions.</p>
                    <button 
                      onClick={handleLogin}
                      className="text-[10px] font-black uppercase tracking-widest text-purple-400 hover:text-white"
                    >
                      Login with Google
                    </button>
                  </div>
                )}
                
                <p className="text-slate-400 text-sm leading-relaxed font-bold mb-12 border-l-2 border-purple-500/50 pl-6">
                  Protecting your identity while building a knowledge base. Your message travels through a secure proxy to the administrator.
                </p>

                <form onSubmit={handleFormSubmit} className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                      <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-purple-500 mb-5">Subject Reference</label>
                      <input 
                        type="text"
                        required
                        value={formState.subject}
                        onChange={(e) => setFormState({...formState, subject: e.target.value})}
                        placeholder="e.g. Analysis and Design of Algorithms"
                        className="w-full px-8 py-5 bg-white/[0.03] border border-white/10 rounded-3xl text-white placeholder:text-slate-700 focus:outline-none focus:border-purple-600 focus:bg-white/[0.05] transition-all font-black text-xs"
                      />
                    </div>
                    {formType === "submit" ? (
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-purple-500 mb-5">File Access Link</label>
                        <input 
                          type="url"
                          required
                          value={formState.fileLink}
                          onChange={(e) => setFormState({...formState, fileLink: e.target.value})}
                          placeholder="Google Drive / MEGA Link"
                          className="w-full px-8 py-5 bg-white/[0.03] border border-white/10 rounded-3xl text-white placeholder:text-slate-700 focus:outline-none focus:border-purple-600 focus:bg-white/[0.05] transition-all font-black text-xs"
                        />
                      </div>
                    ) : (
                      <div>
                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-blue-500 mb-5">Target Material</label>
                        <input 
                          type="text"
                          required
                          placeholder="e.g. Unit 3 Handwritten Notes"
                          className="w-full px-8 py-5 bg-white/[0.03] border border-white/10 rounded-3xl text-white placeholder:text-slate-700 focus:outline-none focus:border-blue-600 focus:bg-white/[0.05] transition-all font-black text-xs"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-purple-500 mb-5">Private Message</label>
                    <textarea 
                      required
                      value={formState.message}
                      onChange={(e) => setFormState({...formState, message: e.target.value})}
                      rows={4}
                      placeholder={formType === "submit" ? "Tell us about the material you're sharing..." : "Provide any specifics to help us find the right file..."}
                      className="w-full px-8 py-5 bg-white/[0.03] border border-white/10 rounded-3xl text-white placeholder:text-slate-700 focus:outline-none focus:border-purple-600 focus:bg-white/[0.05] transition-all font-black text-xs resize-none"
                    />
                  </div>
                  
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className={`w-full flex items-center justify-center gap-4 py-7 rounded-[32px] font-black text-2xl hover:opacity-90 shadow-2xl transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                      formType === "submit" ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-purple-900/40" : "bg-white text-slate-900 shadow-white/5"
                    }`}
                  >
                    <Send size={28} className={isSubmitting ? "animate-pulse" : ""} />
                    {isSubmitting ? "Sending..." : (formType === "submit" ? "Submit Material" : "Dispatch Request")}
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Nav Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            className="fixed inset-0 z-[60] bg-[#0F172A] p-8 md:hidden flex flex-col items-center justify-center gap-12"
          >
            <button 
              className="absolute top-8 right-8 p-3 text-slate-400 hover:text-white"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <X size={36} />
            </button>
            <a href="#" className="text-3xl font-black text-white" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
            <a href="#" className="text-3xl font-black text-white" onClick={() => setIsMobileMenuOpen(false)}>About Us</a>
            <button 
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsContributeModalOpen(true);
              }}
              className="text-3xl font-black text-purple-400 flex items-center gap-4"
            >
              <FileText size={32} />
              Contribute
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

