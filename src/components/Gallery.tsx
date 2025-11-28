import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState, useEffect } from "react";
import { Id } from "../../convex/_generated/dataModel";
import { ImageCard } from "./ImageCard";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, Database, FolderOpen } from "lucide-react";

interface GalleryProps {
  onImageClick: (id: Id<"images">) => void;
}

const MONTHS = [
  "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
  "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"
];

export function Gallery({ onImageClick }: GalleryProps) {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);

  const availableData = useQuery(api.images.getAvailableYearsAndMonths);
  const images = useQuery(api.images.getImages, {
    year: selectedYear,
    month: selectedMonth || undefined,
  });

  const currentYearData = availableData?.find(d => d.year === selectedYear);
  const availableMonths = currentYearData?.months || [];

  // Auto-select current month if available
  useEffect(() => {
    if (availableMonths.length > 0 && selectedMonth === null) {
      const currentMonth = new Date().getMonth() + 1;
      if (availableMonths.includes(currentMonth)) {
        setSelectedMonth(currentMonth);
      } else {
        setSelectedMonth(availableMonths[availableMonths.length - 1]);
      }
    }
  }, [availableMonths, selectedMonth]);

  return (
    <div className="flex flex-col lg:flex-row gap-12">
      {/* Noir Sidebar */}
      <div className="w-full lg:w-64 flex-shrink-0 space-y-12">
        {/* Year Selector */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-[var(--text-muted)] mb-6">
            <Database className="w-4 h-4" />
            <span className="text-xs tracking-widest uppercase">Select_Year</span>
          </div>
          <div className="space-y-1">
            {[currentYear, currentYear + 1].map((year) => {
              const hasImages = availableData?.some(d => d.year === year);
              const isLocked = year > currentYear;
              const isSelected = selectedYear === year;

              return (
                <button
                  key={year}
                  onClick={() => !isLocked && setSelectedYear(year)}
                  disabled={isLocked || !hasImages}
                  className={`
                    w-full text-left px-4 py-3 text-sm font-mono tracking-widest transition-all duration-300 border-l-2
                    ${isSelected
                      ? 'border-[var(--text-stark)] text-[var(--text-stark)] bg-[var(--text-stark)]/5'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-stark)] hover:border-[var(--text-muted)]'
                    }
                    ${isLocked || !hasImages ? 'opacity-30 cursor-not-allowed' : ''}
                  `}
                >
                  <div className="flex justify-between items-center">
                    <span>{year}</span>
                    {isSelected && <ChevronRight className="w-3 h-3" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Month Selector */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-[var(--text-muted)] mb-6">
            <FolderOpen className="w-4 h-4" />
            <span className="text-xs tracking-widest uppercase">Select_Month</span>
          </div>
          <div className="space-y-1 max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar">
            <button
              onClick={() => setSelectedMonth(null)}
              className={`
                w-full text-left px-4 py-2 text-xs font-mono tracking-widest transition-all duration-300
                ${selectedMonth === null
                  ? 'text-[var(--text-stark)] pl-6 border-l border-[var(--text-stark)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-stark)]'
                }
              `}
            >
              [ ALL_DATA ]
            </button>
            {MONTHS.map((month, index) => {
              const monthNum = index + 1;
              const hasImages = availableMonths.includes(monthNum);
              const isSelected = selectedMonth === monthNum;

              if (!hasImages) return null;

              return (
                <button
                  key={month}
                  onClick={() => setSelectedMonth(monthNum)}
                  className={`
                    w-full text-left px-4 py-2 text-xs font-mono tracking-widest transition-all duration-300
                    ${isSelected
                      ? 'text-[var(--text-stark)] pl-6 border-l border-[var(--text-stark)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-stark)]'
                    }
                  `}
                >
                  {month}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Gallery Grid */}
      <div className="flex-1 min-h-[50vh]">
        {images === undefined ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--text-stark)]"></div>
          </div>
        ) : images.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 border border-dashed border-[var(--border-subtle)]">
            <div className="text-[var(--text-muted)] text-sm tracking-widest uppercase mb-2">No Data Found</div>
            <div className="text-[var(--text-muted)]/50 text-xs font-mono">
              {selectedMonth
                ? `Query: ${MONTHS[selectedMonth - 1]} ${selectedYear}`
                : `Query: ${selectedYear}`
              }
            </div>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8"
          >
            <AnimatePresence>
              {images.map((image) => (
                <ImageCard
                  key={image._id}
                  image={image}
                  onClick={() => onImageClick(image._id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
