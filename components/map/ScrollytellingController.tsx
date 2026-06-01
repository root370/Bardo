"use client";

import { useEffect, useRef } from "react";

interface ScrollytellingSection {
  id: string;
  title: string;
  description: string;
  siteId: string | null;
  cameraPosition?: {
    center: [number, number];
    zoom: number;
    pitch: number;
    bearing: number;
  };
}

interface ScrollytellingControllerProps {
  sections: ScrollytellingSection[];
  onSectionChange: (sectionIndex: number) => void;
  currentSection: number;
}

export default function ScrollytellingController({
  sections,
  onSectionChange,
  currentSection,
}: ScrollytellingControllerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const containerTop = container.offsetTop;
      const containerHeight = container.offsetHeight;

      // 计算滚动进度
      const progress = Math.max(
        0,
        Math.min(1, (scrollTop - containerTop) / (containerHeight - windowHeight))
      );

      // 计算当前应该显示的section
      const sectionIndex = Math.floor(progress * sections.length);
      const clampedIndex = Math.max(0, Math.min(sections.length - 1, sectionIndex));

      if (clampedIndex !== currentSection) {
        onSectionChange(clampedIndex);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // 初始调用

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [sections.length, currentSection, onSectionChange]);

  return (
    <>
      {/* 可滚动的透明容器 - 移除 pointerEvents none 以允许滚动 */}
      <div ref={containerRef} className="relative w-full" style={{ height: `${sections.length * 100}vh` }}>
        {/* 固定的内容面板 */}
        <div className="fixed top-0 left-0 w-full h-screen pointer-events-none z-[500] pt-[42px]">
          <div className="absolute left-8 top-1/2 -translate-y-1/2 max-w-md pointer-events-auto">
            <div
              className="p-7 rounded-[26px]"
              style={{
                background: "linear-gradient(180deg, rgba(239, 223, 190, 0.9), rgba(214, 180, 131, 0.8))",
                border: "1px solid rgba(119, 84, 42, 0.18)",
                boxShadow: "0 18px 46px rgba(0,0,0,0.22)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="mb-3 text-[10px] uppercase tracking-[0.28em]"
                style={{ color: "rgba(111, 82, 45, 0.65)" }}
              >
                Scroll Journey
              </div>
              <h2
                className="mb-4 text-3xl font-bold"
                style={{ color: "rgba(60, 40, 18, 0.92)", fontFamily: "var(--font-serif)" }}
              >
                {sections[currentSection]?.title}
              </h2>
              <p
                className="text-base leading-relaxed"
                style={{ color: "rgba(81, 58, 28, 0.82)", fontFamily: "var(--font-serif)" }}
              >
                {sections[currentSection]?.description}
              </p>
              <div className="mt-6 flex items-center gap-2">
                {sections.map((_, index) => (
                  <div
                    key={index}
                    className={`h-1 flex-1 rounded-full transition-all ${
                      index === currentSection ? "bg-amber-900/70" : "bg-amber-950/15"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 滚动指示器 */}
        {currentSection === 0 && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 pointer-events-none z-[500]">
            <div className="flex flex-col items-center gap-2 text-amber-100/85">
              <span
                className="text-sm tracking-[0.18em]"
                style={{ textShadow: "0 2px 8px rgba(0,0,0,0.35)" }}
              >
                向下卷览藏地山河
              </span>
              <svg
                className="w-6 h-6 animate-bounce"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 14l-7 7m0 0l-7-7m7 7V3"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
