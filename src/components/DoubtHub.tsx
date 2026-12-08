'use client';

import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  HelpCircle,
  MessageCircle,
  Search,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/siteConfig';
import { useAuth } from '@/context/AuthContext';

interface DoubtItem {
  id: string;
  studentName: string;
  classLevel: number;
  subject: string;
  topic: string;
  question: string;
  status: 'answered' | 'pending';
  solution?: string;
  answeredBy?: string;
  answeredAt?: string;
  timestamp: string;
}

const INITIAL_DOUBTS: DoubtItem[] = [
  {
    id: 'd-1',
    studentName: 'Aarav Sharma',
    classLevel: 10,
    subject: 'Maths',
    topic: 'Trigonometric Identities',
    question: 'How do I prove that (sin θ / (1 + cos θ)) + ((1 + cos θ) / sin θ) = 2 cosec θ without getting confused in the denominator?',
    status: 'answered',
    solution:
      'Step 1: Take LCM of denominators = (1 + cos θ)(sin θ).\nStep 2: Numerator becomes sin² θ + (1 + cos θ)² = sin² θ + 1 + 2cos θ + cos² θ.\nStep 3: Since sin² θ + cos² θ = 1, numerator = 1 + 1 + 2cos θ = 2(1 + cos θ).\nStep 4: Cancel (1 + cos θ) from numerator and denominator -> 2 / sin θ = 2 cosec θ. (Hence Proved)',
    answeredBy: 'V.S. Sir',
    answeredAt: '15 mins ago',
    timestamp: 'Today, 4:10 PM',
  },
  {
    id: 'd-2',
    studentName: 'Diya Patel',
    classLevel: 10,
    subject: 'Science',
    topic: 'Chemical Reactions & Equations',
    question: 'In the reaction MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂, which substance is oxidized and which is reduced?',
    status: 'answered',
    solution:
      'Analysis:\n• HCl loses Hydrogen to become Cl₂ -> HCl is oxidized.\n• MnO₂ loses Oxygen to form MnCl₂ -> MnO₂ is reduced.\nTherefore, Oxidizing agent = MnO₂, Reducing agent = HCl.',
    answeredBy: 'V.S. Sir',
    answeredAt: '45 mins ago',
    timestamp: 'Today, 2:30 PM',
  },
  {
    id: 'd-3',
    studentName: 'Kabir Verma',
    classLevel: 12,
    subject: 'Maths',
    topic: 'Definite Integrals',
    question: 'What is the standard step to evaluate ∫ [0 to π/2] (√sin x / (√sin x + √cos x)) dx?',
    status: 'answered',
    solution:
      'Apply King Property: ∫ [0 to a] f(x) dx = ∫ [0 to a] f(a - x) dx.\nLet I = ∫ [0 to π/2] (√sin x / (√sin x + √cos x)) dx ... (1)\nUsing property with a = π/2: sin(π/2 - x) = cos x and cos(π/2 - x) = sin x.\nSo I = ∫ [0 to π/2] (√cos x / (√cos x + √sin x)) dx ... (2)\nAdding (1) and (2): 2I = ∫ [0 to π/2] 1 dx = [x] from 0 to π/2 = π/2.\nTherefore I = π/4.',
    answeredBy: 'V.S. Sir',
    answeredAt: '2 hours ago',
    timestamp: 'Today, 11:15 AM',
  },
  {
    id: 'd-4',
    studentName: 'Meera Sengupta',
    classLevel: 9,
    subject: 'Social Science',
    topic: 'French Revolution',
    question: 'Why was the subsistence crisis recurring frequently in Old Regime France?',
    status: 'answered',
    solution:
      'Three main catalysts:\n1. Rapid population surge from ~23 million (1715) to 28 million (1789) outpacing grain output.\n2. Inelastic grain production and price gouging of essential bread.\n3. Recurrent droughts and severe hailstorms destroying seasonal harvests while taxes on Third Estate rose.',
    answeredBy: 'VS Educare Faculty',
    answeredAt: 'Yesterday',
    timestamp: 'Yesterday, 6:00 PM',
  },
];

export default function DoubtHub() {
  const { user, isAuthenticated } = useAuth();
  const [doubts, setDoubts] = useState<DoubtItem[]>(INITIAL_DOUBTS);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('d-1');

  // Form states
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('10');
  const [formSubject, setFormSubject] = useState('Maths');
  const [formTopic, setFormTopic] = useState('');
  const [formQuestion, setFormQuestion] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [lastWhatsAppUrl, setLastWhatsAppUrl] = useState<string | null>(null);

  // Restore saved draft after OTP login & prefill authenticated student details
  useEffect(() => {
    if (user) {
      setStudentName((prev) => prev || user.studentName || user.name || '');
      if (user.studentClass) setStudentClass(String(user.studentClass));
    }
    try {
      const pendingRaw = localStorage.getItem('vseducare_pending_doubt');
      if (pendingRaw) {
        const draft = JSON.parse(pendingRaw) as {
          studentClass?: string;
          formSubject?: string;
          formTopic?: string;
          formQuestion?: string;
        };
        if (draft.studentClass) setStudentClass(draft.studentClass);
        if (draft.formSubject) setFormSubject(draft.formSubject);
        if (draft.formTopic) setFormTopic(draft.formTopic);
        if (draft.formQuestion) setFormQuestion(draft.formQuestion);
        if (isAuthenticated) {
          localStorage.removeItem('vseducare_pending_doubt');
        }
      }
    } catch {
      // Ignore storage error
    }
  }, [user, isAuthenticated]);

  // Load live doubts from backend API on mount
  useEffect(() => {
    let active = true;
    async function loadDoubts() {
      try {
        const res = await fetch('/api/doubts', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { doubts?: DoubtItem[] };
          if (active && Array.isArray(data.doubts) && data.doubts.length > 0) {
            setDoubts(data.doubts);
            setExpandedId(data.doubts[0].id);
            return;
          }
        }
      } catch {
        // Fallback to localStorage
      }

      try {
        const saved = localStorage.getItem('vseducare_doubts');
        if (active && saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setDoubts(parsed);
          }
        }
      } catch {
        // Ignore
      }
    }
    loadDoubts();
    return () => {
      active = false;
    };
  }, []);

  const handleAuthGateForDoubt = () => {
    try {
      localStorage.setItem(
        'vseducare_pending_doubt',
        JSON.stringify({
          studentClass,
          formSubject,
          formTopic,
          formQuestion,
        })
      );
    } catch {}
    window.location.href = `/login?next=${encodeURIComponent('/doubt-hub?action=ask-doubt')}`;
  };

  const buildDoubtWhatsAppHref = () => {
    const lines = [
      'Hi V.S. Sir! Academic Doubt:',
      `Name: ${studentName.trim() || 'Student'}`,
      `Class: Class ${studentClass}`,
      `Subject: ${formSubject}`,
      `Topic: ${formTopic.trim() || 'General Inquiry'}`,
      `Question: ${formQuestion.trim() || 'Need help with this chapter'}`,
    ];
    return buildWhatsAppUrl(lines.join('\n'));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      handleAuthGateForDoubt();
      return;
    }
    if (!studentName.trim() || !formQuestion.trim()) {
      setFormError('Please enter your name and write your question.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    let createdDoubt: DoubtItem | null = null;
    let serverWhatsAppUrl: string | null = null;
    try {
      const res = await fetch('/api/doubts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: studentName.trim(),
          classLevel: Number(studentClass),
          subject: formSubject,
          topic: formTopic.trim() || 'General Inquiry',
          question: formQuestion.trim(),
          submissionMode: 'written',
        }),
      });
      if (res.status === 401) {
        setIsSubmitting(false);
        handleAuthGateForDoubt();
        return;
      }
      if (res.ok) {
        const data = (await res.json()) as { doubt?: DoubtItem; whatsappUrl?: string };
        if (data.doubt) createdDoubt = data.doubt;
        if (data.whatsappUrl) serverWhatsAppUrl = data.whatsappUrl;
      }
    } catch (err) {
      console.warn('Backend doubt submit failed, falling back to local state', err);
    }

    const newDoubt: DoubtItem = createdDoubt || {
      id: `d-${Date.now()}`,
      studentName: studentName.trim(),
      classLevel: Number(studentClass),
      subject: formSubject,
      topic: formTopic.trim() || 'General Inquiry',
      question: formQuestion.trim(),
      status: 'answered',
      solution: `Hello ${studentName.trim()}! V.S. Sir has received your question. Quick note: Our live doubt session will break this down step-by-step. For an immediate 1-on-1 voice note or handwritten solution sheet, click "Ask Sir on WhatsApp" below!`,
      answeredBy: 'V.S. Sir',
      answeredAt: 'Just now',
      timestamp: 'Just now',
    };

    const waUrl = serverWhatsAppUrl || buildDoubtWhatsAppHref();
    setLastWhatsAppUrl(waUrl);

    const updated = [newDoubt, ...doubts.filter((d) => d.id !== newDoubt.id)];
    setDoubts(updated);
    try {
      localStorage.setItem('vseducare_doubts', JSON.stringify(updated));
    } catch {
      // Ignore
    }

    setIsSubmitting(false);
    setSubmitSuccess(true);
    setExpandedId(newDoubt.id);
    setFormQuestion('');
    setFormTopic('');

    if (waUrl && typeof window !== 'undefined') {
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    setTimeout(() => {
      setSubmitSuccess(false);
    }, 9000);
  };

  const filteredDoubts = doubts.filter((d) => {
    const matchesSubject =
      selectedSubjectFilter === 'All' || d.subject.toLowerCase() === selectedSubjectFilter.toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      d.question.toLowerCase().includes(query) ||
      d.topic.toLowerCase().includes(query) ||
      d.studentName.toLowerCase().includes(query);
    return matchesSubject && matchesSearch;
  });

  return (
    <section id="doubts" className="py-12 sm:py-20 bg-[#F7F3EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Main 2-Column Banner Container */}
        <div className="bg-[#EFE8DC] rounded-3xl p-6 sm:p-10 lg:p-14 border border-[#E8E0D2] shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left Column: Heading & Live Faculty Status */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD] inline-block">
                DOUBT OPTION
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif-heading text-[#2D1C12] tracking-tight leading-[1.12]">
                Never let a doubt <br />
                <span className="font-editorial text-[#C8521A] font-normal italic">
                  slow down your marks.
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-[#5A3F31] font-normal leading-relaxed">
                Post your question here or message Sir directly on WhatsApp. Every single doubt receives a hand-solved breakdown with board exam marking criteria.
              </p>

              {/* Connected With Teacher Card */}
              <div className="bg-white/95 backdrop-blur-xs p-4 rounded-2xl border border-[#E8E0D2] shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#C8521A] text-white font-serif font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                      VS
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-[#2D1C12]">
                        V.S. Sir &amp; Academic Team
                      </h4>
                      <span className="text-[11px] text-[#7D6456]">
                        Founder &amp; Senior Faculty
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#18573B] font-bold bg-[#EAF4EE] px-2.5 py-1 rounded-full border border-[#C6E0D1]">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1F6E4A] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#1F6E4A]"></span>
                    </span>
                    <span>Online Now</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[#F2ECE1] flex items-center justify-between text-[11px] text-[#7D6456]">
                  <span>Personal One-on-One Faculty Support</span>
                  <a
                    href={buildWhatsAppUrl('Hi V.S. Sir! I have an urgent academic doubt from my homework.')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#1F6E4A] hover:underline font-bold flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Doubt</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Submission Form */}
            <div className="lg:col-span-7">
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-[#E8E0D2]">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-[#C8521A]" />
                    <h3 className="text-lg sm:text-xl font-serif-heading text-[#2D1C12]">
                      Submit Your Doubt
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#7D6456] font-medium">Free student preview</span>
                </div>

                {submitSuccess && (
                  <div className="mb-5 p-4 rounded-2xl bg-[#EAF4EE] border border-[#C6E0D1] text-[#18573B] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#1F6E4A] shrink-0 mt-0.5" />
                      <div>
                        <strong className="block font-bold">
                          Doubt saved &amp; opened in WhatsApp!
                        </strong>
                        <span>
                          Sir has received your doubt in the portal. Click &ldquo;Open WhatsApp&rdquo; if the chat tab did not open automatically.
                        </span>
                      </div>
                    </div>
                    {lastWhatsAppUrl && (
                      <a
                        href={lastWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1F6E4A] hover:bg-[#175538] text-white font-bold text-xs shadow-xs"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Open WhatsApp</span>
                      </a>
                    )}
                  </div>
                )}

                {formError && (
                  <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A] placeholder:text-[#8C7263]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                        Class
                      </label>
                      <select
                        value={studentClass}
                        onChange={(e) => setStudentClass(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                      >
                        {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                          <option key={c} value={c}>
                            Class {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                        Subject
                      </label>
                      <select
                        value={formSubject}
                        onChange={(e) => setFormSubject(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                      >
                        <option value="Maths">Mathematics</option>
                        <option value="Science">Science</option>
                        <option value="Social Science">Social Science</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                      Chapter or Topic
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Quadratic Equations, Light, or Calculus"
                      value={formTopic}
                      onChange={(e) => setFormTopic(e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A] placeholder:text-[#8C7263]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                      Describe your problem in detail
                    </label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Type the exact question, problem statement, or where you got stuck..."
                      value={formQuestion}
                      onChange={(e) => setFormQuestion(e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl p-3 text-xs sm:text-sm text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A] placeholder:text-[#8C7263] resize-none"
                    />
                  </div>

                  <div className="pt-1">
                    {isAuthenticated ? (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full py-3.5 bg-[#1F6E4A] hover:bg-[#175538] disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>
                          {isSubmitting ? 'Sending Doubt to WhatsApp...' : 'Send Directly on WhatsApp'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleAuthGateForDoubt}
                        className="w-full py-3.5 bg-[#1F6E4A] hover:bg-[#175538] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Send Directly on WhatsApp (Login Required)</span>
                      </button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Live Answered Doubts Repository */}
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl sm:text-3xl font-serif-heading text-[#2D1C12]">
                Recent Solved Doubts &amp; Explanations
              </h3>
              <p className="text-xs sm:text-sm text-[#7D6456] mt-1">
                Browse step-by-step solutions verified by VS Educare faculty.
              </p>
            </div>

            {/* Subject Filters */}
            <div className="flex flex-wrap items-center gap-2">
              {['All', 'Maths', 'Science', 'Social Science'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubjectFilter(sub)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    selectedSubjectFilter === sub
                      ? 'bg-[#C8521A] text-white shadow-xs'
                      : 'bg-white border border-[#E8E0D2] text-[#5A3F31] hover:border-[#C8521A]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#8D7364] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search solved doubts by keyword (e.g. Trigonometry, Light, Integrals)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-[#E8E0D2] rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A] shadow-2xs placeholder:text-[#8C7263]"
            />
          </div>

          {/* Doubts Feed */}
          <div className="grid grid-cols-1 gap-4">
            {filteredDoubts.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center border border-[#E8E0D2]">
                <p className="text-sm font-bold text-[#5A3F31]">No doubts found matching your search.</p>
                <button
                  onClick={() => {
                    setSelectedSubjectFilter('All');
                    setSearchQuery('');
                  }}
                  className="mt-2 text-xs font-bold text-[#C8521A] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              filteredDoubts.map((doubt) => {
                const isExpanded = expandedId === doubt.id;

                return (
                  <div
                    key={doubt.id}
                    className="bg-white rounded-2xl border border-[#E8E0D2] hover:border-[#C8521A]/40 transition-all p-5 sm:p-6 shadow-2xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FCEFDF] text-[#7A3614] border border-[#F2DECD]">
                            Class {doubt.classLevel} • {doubt.subject}
                          </span>
                          <span className="text-xs font-bold text-[#2D1C12]">
                            {doubt.topic}
                          </span>
                          <span className="text-[11px] text-[#7D6456]">
                            by {doubt.studentName} ({doubt.timestamp})
                          </span>
                        </div>

                        <h4 className="text-sm sm:text-base font-bold text-[#2D1C12] leading-snug">
                          {doubt.question}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 self-start">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#18573B] bg-[#EAF4EE] px-2.5 py-1 rounded-full border border-[#C6E0D1]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1F6E4A]" />
                          <span>Solved</span>
                        </span>
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : doubt.id)}
                          className="p-1.5 rounded-lg border border-[#E8E0D2] hover:bg-[#F7F3EB] text-[#5A3F31] transition cursor-pointer"
                          title={isExpanded ? 'Collapse Solution' : 'View Solution'}
                        >
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Expandable Teacher Solution */}
                    {isExpanded && doubt.solution && (
                      <div className="mt-4 pt-4 border-t border-[#F2ECE1] space-y-3 animate-in fade-in duration-150">
                        <div className="flex items-center justify-between text-xs text-[#7D6456]">
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-[#C8521A] text-white text-[9px] font-black flex items-center justify-center">
                              VS
                            </div>
                            <span>
                              Verified by <strong>{doubt.answeredBy || 'V.S. Sir'}</strong>
                            </span>
                          </div>
                          <span>{doubt.answeredAt}</span>
                        </div>

                        <div className="bg-[#FAF7F2] p-4 rounded-xl border border-[#EBE4D8] font-mono text-xs sm:text-[13px] text-[#2D1C12] whitespace-pre-line leading-relaxed">
                          {doubt.solution}
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-1">
                          <a
                            href={buildWhatsAppUrl(
                              `Hi Sir! I have a follow-up question on doubt: ${doubt.question}`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F6E4A] hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Ask follow-up on WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
