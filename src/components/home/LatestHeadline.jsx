import React, { useEffect, useState } from 'react';
import { useGetApprovedNewsQuery } from '../../Features/Categories/categoryApi';

const LatestHeadline = () => {
  const { data, isLoading, error } = useGetApprovedNewsQuery();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [headlines, setHeadlines] = useState([]);
  const visibleHeadlines = headlines.slice(0, 6);


useEffect(() => {
  console.log("✅ Raw approved news data:", data);
  const flat = data?.subcategories?.flatMap(sub => sub.products || []) || [];
  console.log("🔁 Flat products:", flat);
  const filtered = flat.filter(p => p.status === 'approved' && p.Subheadline);
  console.log("🎯 Filtered headlines:", filtered);
  const subs = filtered.map(p => p.Subheadline);
  console.log("📰 Subheadline list:", subs);
  setHeadlines(subs);
}, [data]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) =>
        headlines.length ? (prev + 1) % headlines.length : 0
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [headlines]);

  if (isLoading) return <div className="p-4 text-white bg-blue-950">Loading headlines...</div>;
  if (error) return <div className="p-4 text-red-500">Failed to load latest news.</div>;

  return (
    <div className="font-marathi max-w-[98vw] overflow-x-hidden">
      <div className="bg-blue-950 lg:p-12 p-6 grid justify-center space-y-6">
        <p className="text-red-600 lg:text-3xl text-center text-xl">Latest Headlines</p>
        
        {/* Dynamic Headline */}
    {/* Headline Text */}
<div className="w-full flex justify-center">
  <div className="text-white text-center mx-4 text-sm sm:text-base lg:text-2xl break-words max-w-sm">
    {visibleHeadlines.length > 0 ? visibleHeadlines[currentIndex % visibleHeadlines.length] : 'कोणतीही बातमी उपलब्ध नाही'}
  </div>
</div>

{/* Indicator Dots */}
<div className="flex gap-4 px-10 justify-center">
  {visibleHeadlines.map((_, index) => (
    <div
      key={index}
      className={`h-2 w-2 rounded-full transition-all duration-300 ${
        currentIndex % visibleHeadlines.length === index ? 'bg-red-600' : 'bg-white'
      }`}
    ></div>
  ))}
</div>
      </div>
    </div>
  );
};

export default LatestHeadline;
