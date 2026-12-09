'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import BatchAnnouncements from '@/components/BatchAnnouncements';
import CourseConfigurator from '@/components/CourseConfigurator';
import TestSeriesSection from '@/components/TestSeriesSection';
import WhyUs from '@/components/WhyUs';
import ParentDashboard from '@/components/ParentDashboard';
import DoubtHub from '@/components/DoubtHub';
import Footer from '@/components/Footer';
import { BoardType, ClassLevel, SubjectName } from '@/types';

export default function Home() {
  const [selectedBoard, setSelectedBoard] = useState<BoardType>('CBSE');
  const [selectedClass, setSelectedClass] = useState<ClassLevel>(6);
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectName[]>(['Maths', 'Science']);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Interconnected batch selection handler
  const handleSelectBatch = (batchInfo: {
    board: BoardType;
    classLevel: ClassLevel;
    subjects: SubjectName[];
  }) => {
    setSelectedBoard(batchInfo.board);
    setSelectedClass(batchInfo.classLevel);
    setSelectedSubjects(batchInfo.subjects);
    scrollTo('courses');
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB] relative">
      {/* 1. Navbar with Top Live Ticker & Cart Button */}
      <Navbar
        onNavigate={scrollTo}
        onSelectBatchQuick={handleSelectBatch}
      />

      {/* 2. Hero Section (Tuition replaced with Focused Learning) */}
      <Hero
        onExploreCourses={() => scrollTo('courses')}
        onSeeHowItWorks={() => scrollTo('why-us')}
      />

      {/* 3. Batch Alert Carousel & Popular Batches (Interconnected!) */}
      <BatchAnnouncements onSelectBatch={handleSelectBatch} />

      {/* 4. Find Your Course Section (Matching user's new uploaded design) */}
      <CourseConfigurator
        initialBoard={selectedBoard}
        initialClass={selectedClass}
        initialSubjects={selectedSubjects}
      />

      {/* 4.5. Test Series Banner & Free Personalized Test */}
      <TestSeriesSection />

      {/* 5. The VS Educare Difference (Teaching with heart. Learning with purpose.) */}
      <WhyUs />

      {/* 6. For Parents (Know how they're doing. Without asking.) */}
      <ParentDashboard />

      {/* 7. Have a Question? (Stuck on something? Ask away.) */}
      <DoubtHub />

      {/* 8. Ready When You Are CTA & Footer */}
      <Footer onFindBatch={() => scrollTo('courses')} onNavigate={scrollTo} />
    </main>
  );
}
