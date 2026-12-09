'use client';

import React, { useState } from 'react';
import { CheckCircle2, ShoppingCart, Calendar, Sparkles, ArrowRight } from 'lucide-react';
import { useCart } from '@/context/CartContext';

export default function TestSeriesSection() {
  const { addToCart } = useCart();
  const [selectedMode, setSelectedMode] = useState<'online' | 'offline'>('online');
  const [added, setAdded] = useState(false);

  const handleAddTestSeries = () => {
    addToCart({
      id: `test-series-10-${selectedMode}`,
      title: `Class 10th Test Series (${selectedMode === 'online' ? 'Online' : 'Offline at K 1006, GVC'})`,
      subject: 'Maths',
      classLevel: 10,
      board: 'CBSE',
      chaptersCount: 15,
      pages: 100,
      price: 0,
      originalPrice: 0,
      rating: 5,
      downloadsCount: 0,
      highlights: ['Weekly Test', 'Chapter-Wise Tests', 'Full Syllabus Tests', 'Detailed Solutions'],
      previewPages: [],
      sampleQuestion: 'Based on Latest CBSE Pattern',
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  return (
    <section id="test-series" className="py-16 md:py-20 bg-[#FAF6EE]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#EADBC8] text-xs font-bold text-[#C8521A] mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5" />
            <span>NEW • CLASS 10th TEST SERIES</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#2D1C12] tracking-tight">
            Weekly Test Series &amp; Free Personalized Test
          </h2>
          <p className="text-sm sm:text-base text-[#6E5648] mt-2">
            Based on the latest CBSE pattern with detailed solutions to improve accuracy &amp; speed.
          </p>
        </div>

        {/* Floating / Featured Banner */}
        <div className="rounded-3xl overflow-hidden shadow-2xl border border-[#EADBC8] bg-white">
          <div className="relative w-full">
            <img
              src="/images/test-series-banner.jpg"
              alt="VS Educare Class 10th Test Series - Mathematics & Science"
              className="w-full h-auto object-cover"
            />
          </div>

          <div className="p-6 sm:p-8 grid lg:grid-cols-3 gap-6 items-center bg-white">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-wrap gap-2">
                {['Mathematics & Science', 'Weekly Test', 'Chapter-Wise Tests', 'Full Syllabus Tests', 'Detailed Solutions'].map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#EADBC8] text-xs font-bold text-[#2D1C12]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C8521A]" />
                    {tag}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7D6456]">
                  Select Mode:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMode('online')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedMode === 'online'
                      ? 'bg-[#2D1C12] text-white border-[#2D1C12]'
                      : 'bg-white text-[#6E5648] border-[#EADBC8]'
                  }`}
                >
                  Online Test Series
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedMode('offline')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    selectedMode === 'offline'
                      ? 'bg-[#2D1C12] text-white border-[#2D1C12]'
                      : 'bg-white text-[#6E5648] border-[#EADBC8]'
                  }`}
                >
                  Offline Test Series (K 1006, GVC)
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={handleAddTestSeries}
                className="w-full py-3.5 px-5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm rounded-xl shadow-lg shadow-[#C8521A]/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>{added ? 'Added to Cart!' : 'Add Test Series to Cart'}</span>
              </button>

              <a
                href="/book-class?type=personalized-test&class=10"
                className="w-full py-3.5 px-5 bg-[#2D1C12] hover:bg-[#432B1D] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book a Free Personalized Test</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
