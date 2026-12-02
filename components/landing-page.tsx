
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  BookOpen,
  Brain,
  EyeOff,
  ShieldCheck,
  FileText,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ingestDocument, ParsedChunk } from "@/lib/pdf-ingest";
import { cn } from "@/lib/utils";

interface LandingPageProps {
  onDocumentLoaded: (chunks: ParsedChunk[]) => void;
}

export function LandingPage({ onDocumentLoaded }: LandingPageProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleFile = async (file: File) => {
    setIsLoading(true);

    try {
      const chunks = await ingestDocument(file);
      onDocumentLoaded(chunks);
    } catch (error) {
      console.error("Failed to parse document", error);
      alert("Failed to parse document. Please try a valid PDF or Text file.");
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const onFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6FC] text-[#24213A]">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-16 py-6 border-b border-[#EAE7F3] bg-white/70 backdrop-blur-md">

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#7161B5] flex items-center justify-center">
            <BookOpen className="text-white w-5 h-5" />
          </div>

          <div>
            <h2 className="font-bold text-xl tracking-tight">
              FocusFlow
            </h2>
            <p className="text-[10px] text-gray-500 tracking-widest uppercase">
              Smart Reading Space
            </p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-8 text-sm text-gray-500">
          <span className="text-[#7161B5] font-semibold">Home</span>
          <span>How it works</span>
          <span>About</span>
        </div>

        <div className="flex items-center gap-2 text-sm text-[#7161B5]">
          <ShieldCheck size={17} />
          <span className="hidden sm:block">Private & Secure</span>
        </div>

      </nav>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 md:px-10 py-16 md:py-24">

        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-center max-w-3xl mx-auto"
        >

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ECE8FA] text-[#7161B5] text-xs font-semibold mb-7">
            <Sparkles size={14} />
            A smarter way to study
          </div>

          <h1 className="text-4xl md:text-6xl font-semibold tracking-tight leading-tight">
            Read better.
            <br />
            <span className="text-[#8172C1]">
              Think deeper.
            </span>
          </h1>

          <p className="text-gray-500 text-base md:text-lg leading-relaxed mt-6 max-w-xl mx-auto">
            Your personal reading companion that adapts to your
            cognitive effort and helps you stay focused.
          </p>

        </motion.div>

        {/* Upload Section */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
          className="max-w-3xl mx-auto mt-14"
        >

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            onClick={() =>
              !isLoading &&
              document.getElementById("file-upload")?.click()
            }
            className={cn(
              "relative cursor-pointer rounded-3xl border-2 border-dashed p-10 md:p-16 text-center transition-all duration-300",
              isDragging
                ? "border-[#7161B5] bg-[#EEEAFB] scale-[1.01]"
                : "border-[#DCD6EF] bg-white hover:border-[#9888D4] hover:bg-[#FCFBFF]"
            )}
          >

            <input
              id="file-upload"
              type="file"
              className="hidden"
              accept=".pdf,.txt,.md"
              onChange={onFileInput}
            />

            <div className="w-20 h-20 rounded-2xl bg-[#EEEAFB] flex items-center justify-center mx-auto mb-6">
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Infinity,
                    duration: 1,
                    ease: "linear",
                  }}
                >
                  <Upload size={32} className="text-[#7161B5]" />
                </motion.div>
              ) : (
                <Upload size={32} className="text-[#7161B5]" />
              )}
            </div>

            <h2 className="text-xl md:text-2xl font-semibold mb-3">
              {isLoading ? "Processing your document..." : "Upload your study material"}
            </h2>

            <p className="text-gray-500 text-sm mb-7">
              Drag and drop your document here or browse your files.
            </p>

            <Button
              type="button"
              className="bg-[#7161B5] hover:bg-[#5F509F] text-white rounded-xl px-8 py-6 pointer-events-none"
            >
              <Upload size={17} className="mr-2" />
              {isLoading ? "Please wait..." : "Choose Document"}
            </Button>

            <div className="flex justify-center gap-3 mt-7">
              {["PDF", "TXT", "MD"].map((type) => (
                <span
                  key={type}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg bg-[#F0EEF6] text-gray-500"
                >
                  {type}
                </span>
              ))}
            </div>

          </div>
        </motion.div>

        {/* Features */}
        <div className="mt-24">

          <div className="text-center mb-10">
            <p className="text-[#8172C1] text-xs font-bold tracking-widest uppercase mb-3">
              Why FocusFlow?
            </p>

            <h2 className="text-2xl md:text-3xl font-semibold">
              Designed around your focus
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {[
              {
                icon: Brain,
                title: "Adaptive Experience",
                description:
                  "The interface responds to your reading behaviour and cognitive effort.",
              },
              {
                icon: EyeOff,
                title: "Less Distraction",
                description:
                  "Reduce visual distractions and concentrate on what matters.",
              },
              {
                icon: ShieldCheck,
                title: "Privacy First",
                description:
                  "Your documents stay in your browser. No account required.",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-white border border-[#ECE9F4] rounded-2xl p-7 hover:shadow-lg hover:shadow-[#7161B5]/5 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-[#EEEAFB] flex items-center justify-center mb-5">
                    <Icon className="text-[#7161B5]" size={23} />
                  </div>

                  <h3 className="font-semibold text-lg mb-3">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-gray-500 leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}

          </div>
        </div>

        {/* Bottom Note */}
        <div className="mt-20 pt-8 border-t border-[#EAE7F3] flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-400">
          <p>© 2026 FocusFlow. Your space to think.</p>

          <p className="flex items-center gap-2">
            <ShieldCheck size={15} />
            Built for distraction-free learning
          </p>
        </div>

      </main>
    </div>
  );
}
