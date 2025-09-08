import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const MarqueeTicker = ({ approvedProducts = [] }) => {
  const [translateX, setTranslateX] = useState(0);
  const [arrivingIndex, setArrivingIndex] = useState(0);
  const [pauseMarquee, setPauseMarquee] = useState(false);

  const marqueeRef = useRef(null);
  const marqueeWrapperRef = useRef(null);
  const marqueeItemsRef = useRef([]);
  const navigate = useNavigate();

  // 🟢 Start auto animation
  useEffect(() => {
    if (!approvedProducts.length || !marqueeRef.current) return;

    let animationId;

    const animate = () => {
      if (!pauseMarquee) {
        setTranslateX((prev) => {
          const totalWidth = marqueeRef.current.scrollWidth;
          return (prev + 1) % totalWidth;
        });
      }

      // Detect arriving item
      const wrapperRect = marqueeWrapperRef.current?.getBoundingClientRect();
      if (!wrapperRect) return;

      let arrivingAtRight = null;
      let minDiff = Infinity;

      marqueeItemsRef.current.forEach((el, index) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const diff = Math.abs(rect.left - wrapperRect.right);
        if (diff < minDiff && diff < 15) {
          minDiff = diff;
          arrivingAtRight = index % approvedProducts.length;
        }
      });

      if (arrivingAtRight !== null && arrivingAtRight !== arrivingIndex) {
        setArrivingIndex(arrivingAtRight);
      }

      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [pauseMarquee, approvedProducts]);

  // 🔁 Reset translate when products change
  useEffect(() => {
    setTranslateX(0);
  }, [approvedProducts]);

  // ✅ Detect first visible item initially
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (!approvedProducts.length || !marqueeWrapperRef.current || !marqueeItemsRef.current.length) return;

      const wrapperRect = marqueeWrapperRef.current.getBoundingClientRect();

      let initialIndex = null;
      let minDiff = Infinity;

      marqueeItemsRef.current.forEach((el, index) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const diff = Math.abs(rect.left - wrapperRect.right);

        if (diff < minDiff) {
          minDiff = diff;
          initialIndex = index % approvedProducts.length;
        }
      });

      if (initialIndex !== null) {
        setArrivingIndex(initialIndex);
      }
    }, 300); // Wait for DOM to settle

    return () => clearTimeout(timeout);
  }, [approvedProducts]);

  return (
    <div
      className="bg-white py-1 text-black overflow-hidden h-12 group relative scrollbar-hide" 
      onMouseEnter={() => setPauseMarquee(true)}
      onMouseLeave={() => setPauseMarquee(false)}
      ref={marqueeWrapperRef}
    >
      <div
        ref={marqueeRef}
        className="flex gap-10 items-center w-max whitespace-nowrap"
        style={{
          transform: `translateX(-${translateX}px)`,
          transition: pauseMarquee ? "none" : "transform 0.02s linear",
        }}
      >
        {[...approvedProducts, ...approvedProducts].map((product, index) => {
          const isArriving = index % approvedProducts.length === arrivingIndex;

          return (
            <div
              key={`${product._id}-${index}`}
              ref={(el) => (marqueeItemsRef.current[index] = el)}
              className={`flex items-center gap-4 mx-6 ${isArriving ? "cursor-pointer" : "pointer-events-none"
                }`}
              onClick={() => {
                if (isArriving) {
                  navigate(`/home/reader/${product._id}`, {
                    state: { newsData: product },
                  });
                }
              }}
              
            >
              
              <img
                src={product.image}
                alt="news-icon"
                className="w-8 h-8 object-contain"
              />
              <span
                className={`text-lg font-medium ${isArriving ? "text-red-600 font-bold" : "text-black"
                  }`}
              >
                {product.Subheadline || "कोणतीही बातमी उपलब्ध नाही |"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarqueeTicker;
