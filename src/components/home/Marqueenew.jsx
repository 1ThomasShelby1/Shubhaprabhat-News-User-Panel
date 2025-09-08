import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

const MarqueeTicker = ({ approvedProducts = [] }) => {
  const [translateY, setTranslateY] = useState(0); // changed
  const [arrivingIndex, setArrivingIndex] = useState(0);
  const [pauseMarquee, setPauseMarquee] = useState(false);

  const marqueeRef = useRef(null);
  const marqueeWrapperRef = useRef(null);
  const marqueeItemsRef = useRef([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (!approvedProducts.length || !marqueeRef.current) return;

    let animationId;
    let timeoutId;

    timeoutId = setTimeout(() => {
      const animate = () => {
        if (!pauseMarquee) {
          setTranslateY((prev) => {
            const totalHeight = marqueeRef.current.scrollHeight;
           return (prev + 0.4) % totalHeight; 

          });
        }

        const wrapperRect = marqueeWrapperRef.current?.getBoundingClientRect();
        if (!wrapperRect) return;

        let arrivingAtTop = null;
        let minDiff = Infinity;

        marqueeItemsRef.current.forEach((el, index) => {
          if (!el) return;
          const rect = el.getBoundingClientRect();
          const diff = Math.abs(rect.top - wrapperRect.top);
          if (diff < minDiff && diff < 10) {
            minDiff = diff;
            arrivingAtTop = index % approvedProducts.length;
          }
        });

        if (arrivingAtTop !== null) {
          setArrivingIndex(arrivingAtTop);
        }

        animationId = requestAnimationFrame(animate);
      };

      animationId = requestAnimationFrame(animate);
    }, 300);

    return () => {
      cancelAnimationFrame(animationId);
      clearTimeout(timeoutId);
    };
  }, [pauseMarquee, approvedProducts]);

  useEffect(() => {
    setTranslateY(0); // reset scroll
  }, [approvedProducts]);

  return (
    <div
      className="bg-white h-10 overflow-hidden group relative"
      onMouseEnter={() => setPauseMarquee(true)}
      onMouseLeave={() => setPauseMarquee(false)}
      ref={marqueeWrapperRef}
    >
      <div
        ref={marqueeRef}
        className="flex flex-col gap-4 w-full"
        style={{
          transform: `translateY(-${translateY}px)`,
          transition: pauseMarquee ? "none" : "transform 0.02s linear",
        }}
      >
        {[...approvedProducts, ...approvedProducts].map((product, index) => {
          const isArriving = index % approvedProducts.length === arrivingIndex;

          return (
            <div
              key={`${product._id}-${index}`}
              ref={(el) => (marqueeItemsRef.current[index] = el)}
              className={`flex items-center gap-4 px-4 ${isArriving ? "cursor-pointer" : "pointer-events-none"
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
  className={`text-lg font-medium ${isArriving ? "text-red-600 font-bold" : "text-black"}`}
>
  {product.Subheadline?.length > 10
    ? product.Subheadline.slice(0, 30) + "..."
    : product.Subheadline || "कोणतीही बातमी उपलब्ध नाही |"}
</span>

            </div>
          );
        })}
      </div>
    </div>
  );
};

export default MarqueeTicker;
