import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";

interface ImageCardProps {
  image: {
    _id: Id<"images">;
    title: string;
    customTitle?: string;
    url: string | null;
    uploadDate: number;
    month: number;
    year: number;
  };
  onClick: () => void;
}

const MONTHS = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"
];

export function ImageCard({ image, onClick }: ImageCardProps) {
  const isAdmin = useQuery(api.auth.isAdmin);

  if (!image.url) return null;

  const displayTitle = image.customTitle || image.title;
  const date = new Date(image.uploadDate);
  const monthName = MONTHS[image.month - 1];
  const formattedDate = `${monthName} ${date.getDate()}, ${image.year}`;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className="group cursor-pointer"
    >
      <div className="relative bg-[var(--bg-void)] border border-[var(--border-subtle)] p-2 transition-all duration-300 hover:border-[var(--text-stark)]">
        {/* Image Container */}
        <div className="aspect-square overflow-hidden bg-[#111] relative">
          <img
            src={image.url}
            alt={displayTitle}
            className="w-full h-full object-cover transition-all duration-500 img-noir group-hover:scale-105"
            loading="lazy"
          />

          {/* Scanline Overlay (Optional, subtle) */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[rgba(255,255,255,0.02)] to-transparent opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300" />
        </div>

        {/* Metadata Row */}
        <div className="mt-3 flex justify-between items-end border-t border-[var(--border-subtle)] pt-2 group-hover:border-[var(--text-stark)] transition-colors duration-300">
          <div className="flex flex-col">
            <h3 className="text-xs font-bold text-[var(--text-stark)] uppercase tracking-wider line-clamp-1">
              {displayTitle}
            </h3>
            <span className="text-[10px] text-[var(--text-muted)] font-mono mt-1">
              [DATE: {formattedDate}]
            </span>
          </div>

          <div className="text-[10px] text-[var(--text-muted)] font-mono opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            ID_{image._id.slice(-4)}
          </div>
        </div>

        {/* Admin overlay */}
        {isAdmin && (
          <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <div className="bg-[var(--bg-void)] border border-[var(--text-stark)] p-1.5 hover:bg-[var(--text-stark)] hover:text-[var(--bg-void)] transition-colors">
              <Trash2 className="w-3 h-3" />
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
