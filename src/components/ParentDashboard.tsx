'use client';

import React, { useState } from 'react';
import {
  Calendar,
  TrendingUp,
  FileText,
  Clock,
  ArrowRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { MOCK_STUDENTS_DATA } from '@/data/mockData';

export default function ParentDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'attendance' | 'assignments'>('overview');
  const [selectedWardKey, setSelectedWardKey] = useState<'VSE-2026-A1' | 'VSE-2026-B4'>('VSE-2026-A1');

  const ward = MOCK_STUDENTS_DATA[selectedWardKey];

  return (
    <section id="parent-portal" className="py-16 sm:py-24 bg-[#24150D] text-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Value Proposition & Features (5 cols) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#F4C983] block">
                FOR PARENTS
              </span>
              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif-heading text-white tracking-tight leading-[1.1]">
                Know how they're <br />
                doing. <br />
                <span className="font-editorial text-[#F4C983] font-normal italic">
                  Without asking.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#D5C3AA] font-normal leading-relaxed pt-2">
                A clear view of attendance, scores, assignments, and class activity—all in one
                simple dashboard.
              </p>
            </div>

            {/* 3 Value Points */}
            <div className="space-y-6 pt-2">
              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-[#FCEFDF] flex items-center justify-center shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Attendance that's transparent</h4>
                  <p className="text-xs text-[#A38B7C] mt-0.5">
                    See every class attended or missed, with timing.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-[#FCEFDF] flex items-center justify-center shrink-0 mt-0.5">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Test scores &amp; improvement</h4>
                  <p className="text-xs text-[#A38B7C] mt-0.5">
                    Track subject-wise progress across every test.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-[#FCEFDF] flex items-center justify-center shrink-0 mt-0.5">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Assignments at a glance</h4>
                  <p className="text-xs text-[#A38B7C] mt-0.5">
                    Know what's done, pending, or needs attention.
                  </p>
                </div>
              </div>
            </div>

            {/* Button */}
            <div className="pt-2">
              <button
                onClick={() => {
                  const el = document.getElementById('parent-dashboard-card');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-6 py-3.5 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-[1.02] flex items-center gap-2 cursor-pointer"
              >
                <span>Preview parent dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Realistic Dashboard Card (7 cols) */}
          <div
            id="parent-dashboard-card"
            className="lg:col-span-7 bg-white text-[#2D1C12] rounded-3xl p-5 sm:p-7 shadow-2xl border border-white/20 space-y-5"
          >
            {/* Top Bar of Card */}
            <div className="flex items-center justify-between pb-2 border-b border-[#F2ECE1]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#C8521A] flex items-center justify-center text-white font-serif font-black text-xs">
                  VS
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#2D1C12] leading-tight">
                    Parent dashboard
                  </h4>
                  <span className="text-[11px] text-[#7D6456]">
                    Welcome back, {ward.parentName}
                  </span>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#FCEFDF] text-[#7A3614] text-xs font-bold flex items-center justify-center">
                AS
              </div>
            </div>

            {/* Student Info Bar (Dark Chocolate) */}
            <div className="bg-[#2D1C12] text-white p-3.5 sm:p-4 rounded-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#F4C983] text-[#2D1C12] font-black text-sm flex items-center justify-center">
                  RS
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{ward.studentName}</span>
                    <button
                      onClick={() =>
                        setSelectedWardKey((prev) =>
                          prev === 'VSE-2026-A1' ? 'VSE-2026-B4' : 'VSE-2026-A1'
                        )
                      }
                      className="text-[9px] underline text-[#D5C3AA] hover:text-white cursor-pointer ml-1"
                    >
                      (Switch ward)
                    </button>
                  </div>
                  <span className="text-xs text-[#A38B7C]">
                    Class {ward.classLevel} · {ward.board} · Batch A2
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#1C4733] text-[#9EDBB8] font-bold text-[11px]">
                On track
              </span>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-6 border-b border-[#F2ECE1] text-xs font-bold text-[#7D6456] pb-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-2 relative cursor-pointer ${
                  activeTab === 'overview' ? 'text-[#C8521A]' : 'hover:text-[#2D1C12]'
                }`}
              >
                Overview
                {activeTab === 'overview' && (
                  <span className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#C8521A]"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('attendance')}
                className={`pb-2 relative cursor-pointer ${
                  activeTab === 'attendance' ? 'text-[#C8521A]' : 'hover:text-[#2D1C12]'
                }`}
              >
                Attendance
                {activeTab === 'attendance' && (
                  <span className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#C8521A]"></span>
                )}
              </button>
              <button
                onClick={() => setActiveTab('assignments')}
                className={`pb-2 relative cursor-pointer ${
                  activeTab === 'assignments' ? 'text-[#C8521A]' : 'hover:text-[#2D1C12]'
                }`}
              >
                Assignments
                {activeTab === 'assignments' && (
                  <span className="absolute bottom-[-9px] left-0 right-0 h-0.5 bg-[#C8521A]"></span>
                )}
              </button>
            </div>

            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* 3 Metric Cards */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D2]">
                    <span className="text-[10px] text-[#7D6456] font-bold block">Attendance</span>
                    <span className="text-xl font-black text-[#2D1C12] block mt-0.5">
                      {ward.attendanceRate}%
                    </span>
                    <span className="text-[10px] text-[#1F6E4A] font-bold">↑ 4% this month</span>
                  </div>

                  <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D2]">
                    <span className="text-[10px] text-[#7D6456] font-bold block">Avg. score</span>
                    <span className="text-xl font-black text-[#2D1C12] block mt-0.5">
                      {ward.averageScore}%
                    </span>
                    <span className="text-[10px] text-[#1F6E4A] font-bold">
                      ↑ 7% from last test
                    </span>
                  </div>

                  <div className="bg-[#FAF7F2] p-3 rounded-xl border border-[#E8E0D2]">
                    <span className="text-[10px] text-[#7D6456] font-bold block">Assignments Given</span>
                    <span className="text-xl font-black text-[#2D1C12] block mt-0.5">
                      {ward.assignments.length} Given
                    </span>
                    <span className="text-[10px] text-[#C8521A] font-bold">Assigned by faculty</span>
                  </div>
                </div>

                {/* Recent Performance Bars */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#2D1C12]">Recent performance</span>
                    <span className="text-[11px] text-[#7D6456] font-medium">Last 4 tests</span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#5A3F31] font-medium">Mathematics</span>
                        <span className="font-bold text-[#2D1C12]">88%</span>
                      </div>
                      <div className="w-full bg-[#EFE8DC] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#C8521A] h-full rounded-full w-[88%]"></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#5A3F31] font-medium">Science</span>
                        <span className="font-bold text-[#2D1C12]">82%</span>
                      </div>
                      <div className="w-full bg-[#EFE8DC] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#C8521A] h-full rounded-full w-[82%]"></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] mb-1">
                        <span className="text-[#5A3F31] font-medium">Social Science</span>
                        <span className="font-bold text-[#2D1C12]">78%</span>
                      </div>
                      <div className="w-full bg-[#EFE8DC] h-2 rounded-full overflow-hidden">
                        <div className="bg-[#C8521A] h-full rounded-full w-[78%]"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Next Class Alert Banner */}
                <div className="bg-[#EAF4EE] border border-[#C6E0D1] p-3 rounded-xl flex items-center justify-between text-xs text-[#18573B]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#1F6E4A]" />
                    <span>
                      <strong className="text-[#14452E]">Next class:</strong> Mathematics · Today,
                      5:00 PM
                    </span>
                  </div>
                  <span className="font-bold underline cursor-pointer text-[11px]">View details</span>
                </div>
              </div>
            )}

            {/* TAB 2: ATTENDANCE LOG */}
            {activeTab === 'attendance' && (
              <div className="space-y-2 text-xs overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#F2ECE1] text-[#7D6456] text-[11px]">
                      <th className="py-2">Date</th>
                      <th className="py-2">Status</th>
                      <th className="py-2">Class Time</th>
                      <th className="py-2">Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1]">
                    {ward.attendance.map((entry, idx) => (
                      <tr key={idx} className="hover:bg-[#FAF7F2]">
                        <td className="py-2 font-bold text-[#2D1C12]">{entry.date}</td>
                        <td className="py-2">
                          {entry.status === 'Present' ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#18573B] bg-[#EAF4EE] px-2 py-0.5 rounded">
                              <CheckCircle2 className="w-3 h-3" /> Present
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#B03A2E] bg-[#FDEDEC] px-2 py-0.5 rounded">
                              <XCircle className="w-3 h-3" /> Absent
                            </span>
                          )}
                        </td>
                        <td className="py-2 font-mono text-[11px] text-[#5A3F31]">
                          {entry.timeAttended}
                        </td>
                        <td className="py-2 text-[#7D6456]">{entry.duration}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TAB 3: ASSIGNMENTS GIVEN */}
            {activeTab === 'assignments' && (
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-[11px] text-[#7D6456] pb-1">
                  <span>Total practice assignments given to batch</span>
                  <strong className="text-[#2D1C12]">{ward.assignments.length} Given</strong>
                </div>
                {ward.assignments.map((asgn) => (
                  <div
                    key={asgn.id}
                    className="p-2.5 rounded-xl bg-[#FAF7F2] border border-[#E8E0D2] flex items-center justify-between"
                  >
                    <div>
                      <h5 className="font-bold text-[#2D1C12]">{asgn.title}</h5>
                      <span className="text-[10px] text-[#7D6456]">
                        {asgn.subject} • Target Date: {asgn.dueDate}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#FCEFDF] text-[#7A3614]">
                      Given
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
