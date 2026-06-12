import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, Settings, Users, ShieldCheck, Mail, Globe, Phone, MessageSquare, CheckCircle2, DollarSign } from 'lucide-react';
import { BAMLogo, BAM_FULL_NAME, BAM_SHORT_NAME } from './BAMLogo';
import { db } from '../firebase';
import { collection, serverTimestamp } from 'firebase/firestore';

import { addDoc } from '../utils/audit';

export default function LandingPage() {
  const [formData, setFormData] = useState({
    academyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'bamLeads'), {
        ...formData,
        status: 'new',
        createdAt: serverTimestamp()
      });
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting lead:', error);
      alert('There was an error submitting your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen bg-white">
      <nav className="border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <BAMLogo className="w-8 h-8" />
              <span className="font-black text-xl tracking-tight text-zinc-900">{BAM_SHORT_NAME}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Sign In</Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-center mb-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-widest">
                <Globe size={14} /> The Future of Sports Management
              </div>
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl sm:text-7xl font-black text-zinc-900 tracking-tight leading-[1.1] mb-6">
              Manage your academy like a <span className="text-blue-600">pro</span>
            </motion.h1>
            <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-lg sm:text-xl text-zinc-500 mb-10 leading-relaxed">
               {BAM_FULL_NAME} is a complete SaaS platform designed to run your entire basketball organization from a single dashboard. 
               From payroll to player development, we've got you covered.
            </motion.p>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
               <Link to="/app" className="group relative flex flex-col items-center justify-center p-8 bg-zinc-900 rounded-3xl overflow-hidden shadow-2xl transition-transform hover:-translate-y-1">
                 <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 to-zinc-950" />
                 <div className="relative z-10 flex flex-col items-center text-center">
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-4">
                     <Users className="text-white" />
                   </div>
                   <h3 className="text-xl font-bold text-white mb-2">Live Demo</h3>
                   <p className="text-sm text-zinc-400 mb-6">Experience the platform from the perspective of an academy manager or coach.</p>
                   <span className="inline-flex items-center gap-2 text-white font-bold text-sm group-hover:gap-3 transition-all">
                     Access Demo <ArrowRight size={16} />
                   </span>
                 </div>
               </Link>

               <Link to="/bam-admin" className="group relative flex flex-col items-center justify-center p-8 bg-white border border-zinc-200 rounded-3xl overflow-hidden shadow-xl shadow-zinc-200/50 transition-transform hover:-translate-y-1">
                 <div className="relative z-10 flex flex-col items-center text-center">
                   <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center mb-4 text-blue-600">
                     <Settings className="w-6 h-6" />
                   </div>
                   <h3 className="text-xl font-bold text-zinc-900 mb-2">BAM Admin</h3>
                   <p className="text-sm text-zinc-500 mb-6">SaaS control center. Manage tenants, licenses, packages, and technical support.</p>
                   <span className="inline-flex items-center gap-2 text-blue-600 font-bold text-sm group-hover:gap-3 transition-all">
                     SaaS Admin <ArrowRight size={16} />
                   </span>
                 </div>
               </Link>
            </motion.div>
            <p className="mt-8 text-sm text-zinc-400 font-medium flex items-center justify-center gap-2">
               <ShieldCheck size={16} className="text-emerald-500" /> Secure infrastructure &middot; v1.0.0
            </p>
          </div>

          {/* Features Section */}
          <div className="py-24 border-t border-zinc-100">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-4xl font-black text-zinc-900 tracking-tight mb-4">Everything you need to grow</h2>
              <p className="text-lg text-zinc-500">Powerful tools designed specifically for the unique needs of sports academies.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              <div className="bg-zinc-50 rounded-3xl p-8 border border-zinc-100 shadow-sm transition-transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mb-6"><Users size={24} /></div>
                <h3 className="text-xl font-bold text-zinc-900 mb-3">Player & Roster Management</h3>
                <p className="text-zinc-500 leading-relaxed">Track player development, manage team rosters seamlessly, and effortlessly maintain an organized database of all organization members.</p>
              </div>
              <div className="bg-zinc-50 rounded-3xl p-8 border border-zinc-100 shadow-sm transition-transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mb-6"><DollarSign size={24} /></div>
                <h3 className="text-xl font-bold text-zinc-900 mb-3">Automated Billing</h3>
                <p className="text-zinc-500 leading-relaxed">Never chase payments again. Experience automated recurring billing, trial conversions, lockout rules, and financial reporting.</p>
              </div>
              <div className="bg-zinc-50 rounded-3xl p-8 border border-zinc-100 shadow-sm transition-transform hover:-translate-y-1">
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center mb-6"><Settings size={24} /></div>
                <h3 className="text-xl font-bold text-zinc-900 mb-3">Advanced Technical Tools</h3>
                <p className="text-zinc-500 leading-relaxed">Empower your staff with interactive practice plans, video analysis, shared folders, and comprehensive performance reports for your coaches.</p>
              </div>
            </div>
          </div>

          {/* Pricing Section */}
          <div className="pt-24 border-t border-zinc-100">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black text-zinc-900 tracking-tight mb-4">Simple, transparent pricing</h2>
              <p className="text-zinc-500 max-w-2xl mx-auto">Choose the plan that fits your academy's scale. All plans include a 14-day free trial.</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {/* Starter Plan */}
              <div className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col h-full shadow-sm">
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-zinc-900 mb-2">Starter</h3>
                  <p className="text-zinc-500 text-sm">Perfect for small local clubs just getting started.</p>
                </div>
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-zinc-900">£99</span>
                    <span className="text-zinc-500 font-medium">/month</span>
                  </div>
                </div>
                <div className="flex-1 space-y-4 mb-10">
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Up to 100 Players
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Up to 5 Coaches
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Single Branch
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Core Management Tools
                  </div>
                </div>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full py-4 px-6 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 font-bold rounded-2xl transition-all"
                >
                  Start Free Trial
                </button>
              </div>

              {/* Pro Plan */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 flex flex-col h-full shadow-2xl relative overflow-hidden transform md:scale-105 z-10">
                <div className="absolute top-0 right-0 px-4 py-1.5 bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest rounded-bl-xl">
                  Recommended
                </div>
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-white mb-2">Pro</h3>
                  <p className="text-zinc-400 text-sm">Advanced tools for growing academies.</p>
                </div>
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-white">£249</span>
                    <span className="text-zinc-400 font-medium">/month</span>
                  </div>
                </div>
                <div className="flex-1 space-y-4 mb-10">
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Up to 500 Players
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Up to 25 Coaches
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Up to 3 Branches
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Payroll & Technical Reports
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-300">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Merchandise Store
                  </div>
                </div>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/30"
                >
                  Start Free Trial
                </button>
              </div>

              {/* Elite Plan */}
              <div className="bg-white border border-zinc-200 rounded-3xl p-8 flex flex-col h-full shadow-sm">
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-zinc-900 mb-2">Elite</h3>
                  <p className="text-zinc-500 text-sm">Large scale organizations with multiple branches.</p>
                </div>
                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black text-zinc-900">£499</span>
                    <span className="text-zinc-500 font-medium">/month</span>
                  </div>
                </div>
                <div className="flex-1 space-y-4 mb-10">
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Unlimited Players
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Unlimited Coaches
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Unlimited Branches
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    Custom Domain Support
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-600">
                    <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <ShieldCheck size={12} />
                    </div>
                    24/7 Priority Support
                  </div>
                </div>
                <button 
                  onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                  className="w-full py-4 px-6 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-2xl transition-all"
                >
                  Contact Sales
                </button>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div id="contact" className="pt-24 border-t border-zinc-100">
            <div className="grid md:grid-cols-2 gap-16 max-w-6xl mx-auto">
              <div>
                <h2 className="text-4xl font-black text-zinc-900 tracking-tight mb-6">Let's build your academy together</h2>
                <p className="text-zinc-500 text-lg mb-10">Have questions about BAM? Our team is here to help you scale your sports organization.</p>
                
                <div className="space-y-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-50 text-zinc-600 flex items-center justify-center shrink-0">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900">Email Us</h4>
                      <p className="text-zinc-500">hello@bamsaas.com</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-zinc-50 text-zinc-600 flex items-center justify-center shrink-0">
                      <Phone size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900">Call Us</h4>
                      <p className="text-zinc-500">+44 20 1234 5678</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                      <MessageSquare size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-zinc-900">WhatsApp</h4>
                      <p className="text-zinc-500">+44 77 1234 5678</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-50 rounded-3xl p-8 border border-zinc-100">
                {submitted ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-12">
                    <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                      <CheckCircle2 size={32} />
                    </div>
                    <h3 className="text-2xl font-black text-zinc-900 mb-2">Message Sent!</h3>
                    <p className="text-zinc-500">Thank you for reaching out. Our team will contact you shortly.</p>
                    <button 
                      onClick={() => setSubmitted(false)}
                      className="mt-8 text-sm font-bold text-blue-600 hover:underline"
                    >
                      Send another message
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 px-1">Academy Name</label>
                        <input 
                          required
                          type="text" 
                          placeholder="Elite Basketball Academy"
                          className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                          value={formData.academyName}
                          onChange={e => setFormData({...formData, academyName: e.target.value})}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 px-1">Contact Person</label>
                        <input 
                          required
                          type="text" 
                          placeholder="John Smith"
                          className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                          value={formData.contactPerson}
                          onChange={e => setFormData({...formData, contactPerson: e.target.value})}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 px-1">Work Email</label>
                      <input 
                        required
                        type="email" 
                        placeholder="john@academy.com"
                        className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        value={formData.email}
                        onChange={e => setFormData({...formData, email: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 px-1">Phone Number</label>
                      <input 
                        required
                        type="tel" 
                        placeholder="+44 ..."
                        className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        value={formData.phone}
                        onChange={e => setFormData({...formData, phone: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-1 px-1">Message</label>
                      <textarea 
                        rows={4}
                        placeholder="Tell us about your organization..."
                        className="w-full px-4 py-3 bg-white border border-zinc-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all resize-none"
                        value={formData.message}
                        onChange={e => setFormData({...formData, message: e.target.value})}
                      />
                    </div>
                    <button 
                      disabled={isSubmitting}
                      type="submit" 
                      className="w-full py-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-2xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? 'Sending...' : 'Submit Request'}
                      {!isSubmitting && <ArrowRight size={18} />}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

    </div>
  );
}
