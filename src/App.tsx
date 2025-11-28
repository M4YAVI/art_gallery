import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { Gallery } from "./components/Gallery";
import { UploadModal } from "./components/UploadModal";
import { ImageModal } from "./components/ImageModal";
import { useState, useEffect } from "react";
import { Id } from "../convex/_generated/dataModel";
import { motion } from "framer-motion";
import { Terminal } from "lucide-react";

export default function App() {
  const [showUpload, setShowUpload] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState<Id<"images"> | null>(null);
  const isAdmin = useQuery(api.auth.isAdmin);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "u" || e.key === "U") {
        if (isAdmin) {
          setShowUpload(true);
        }
      }
      if (e.key === "Escape") {
        setShowUpload(false);
        setSelectedImageId(null);
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [isAdmin]);

  return (
    <div className="min-h-screen bg-[var(--bg-void)] text-[var(--text-stark)] font-mono selection:bg-white selection:text-black">
      <Toaster position="top-right" theme="dark" />

      <Authenticated>
        <div className="min-h-screen flex flex-col">
          {/* Noir Header */}
          <header className="sticky top-0 z-40 bg-[var(--bg-void)]/90 backdrop-blur-sm border-b border-[var(--border-subtle)]">
            <div className="max-w-[1600px] mx-auto px-6">
              <div className="flex justify-between items-center h-20">
                <div className="flex items-center space-x-4">
                  <Terminal className="w-6 h-6 text-[var(--text-stark)]" />
                  <h1 className="text-2xl font-bold tracking-widest uppercase">
                    ARYAYAMA_ART
                  </h1>

                </div>

                <div className="flex items-center space-x-6">
                  {isAdmin && (
                    <button
                      onClick={() => setShowUpload(true)}
                      className="px-6 py-2 border border-[var(--text-stark)] text-[var(--text-stark)] text-xs tracking-widest uppercase hover:bg-[var(--text-stark)] hover:text-[var(--bg-void)] transition-all duration-300"
                    >
                      [ UPLOAD_DATA ]
                    </button>
                  )}
                  <SignOutButton />
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 max-w-[1600px] mx-auto w-full px-6 py-12">
            <Gallery onImageClick={setSelectedImageId} />
          </main>

          {showUpload && isAdmin && (
            <UploadModal onClose={() => setShowUpload(false)} />
          )}

          {selectedImageId && (
            <ImageModal
              imageId={selectedImageId}
              onClose={() => setSelectedImageId(null)}
            />
          )}
        </div>
      </Authenticated>

      <Unauthenticated>
        <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-void)] relative overflow-hidden">
          {/* Background Grid Effect */}
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)',
              backgroundSize: '40px 40px'
            }}>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md relative z-10 border border-[var(--border-subtle)] p-8 bg-[var(--bg-void)]"
          >
            <div className="text-center mb-12">
              <Terminal className="w-12 h-12 text-[var(--text-stark)] mx-auto mb-6" />
              <h1 className="text-4xl font-bold tracking-widest uppercase mb-4">
                ARYAYAMA
              </h1>
              <p className="text-[var(--text-muted)] text-xs tracking-[0.2em] uppercase">
                Restricted Access // Private Gallery
              </p>
            </div>
            <SignInForm />
          </motion.div>
        </div>
      </Unauthenticated>
    </div>
  );
}
