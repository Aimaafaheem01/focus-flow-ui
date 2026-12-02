
"use client";

import { motion } from "framer-motion";
import {
  Clock,
  Zap,
  Target,
  Brain,
  ArrowRight,
  AlertCircle,
  BookOpen,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { LoadState } from "@/hooks/useCognitiveLoad";
import { cn } from "@/lib/utils";
import { ParsedChunk } from "@/lib/pdf-ingest";

interface SessionSummaryProps {
  metrics: {
    activeReadingTime: number;
    timeInStates: Record<LoadState, number>;
    focusModeActivations: number;
  };
  chunks: ParsedChunk[];
  topFriction: { id: string; score: number }[];
  frictionMap: Record<string, any>;
  onNext: () => void;
}

export function SessionSummary({
  metrics,
  chunks,
  topFriction,
  frictionMap,
  onNext,
}: SessionSummaryProps) {
  const {
    activeReadingTime,
    timeInStates,
    focusModeActivations,
  } = metrics;

  const skimmedChunks = chunks.filter(
    (c) => frictionMap[c.id]?.isSkimmed
  );

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  const total = Object.values(timeInStates).reduce(
    (sum, value) => sum + value,
    0
  );

  const states = [
    {
      label: "Steady Focus",
      time: timeInStates.steady,
      color: "bg-emerald-500",
      light: "bg-emerald-50",
      text: "text-emerald-700",
    },
    {
      label: "High Effort",
      time: timeInStates["high-effort"],
      color: "bg-amber-400",
      light: "bg-amber-50",
      text: "text-amber-700",
    },
    {
      label: "Cognitive Strain",
      time: timeInStates.strain,
      color: "bg-rose-500",
      light: "bg-rose-50",
      text: "text-rose-700",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6FC] text-[#29263E]">
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-6xl mx-auto px-6 md:px-10 py-12"
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#7161B5] flex items-center justify-center">
              <BookOpen className="text-white" size={21} />
            </div>
            <div>
              <h2 className="font-bold text-lg">FocusFlow</h2>
              <p className="text-xs text-gray-400">Reading analytics</p>
            </div>
          </div>

          <span className="px-4 py-2 rounded-full bg-[#EEEAFB] text-[#7161B5] text-xs font-semibold">
            Session completed
          </span>
        </div>

        {/* Heading */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-[#8172C1] text-xs font-bold uppercase tracking-widest mb-3">
            <Sparkles size={15} />
            Your reading journey
          </div>

          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
            Session Insights
          </h1>

          <p className="text-gray-500 mt-3 max-w-xl">
            Here's a breakdown of your reading activity and
            cognitive effort throughout this session.
          </p>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
          <MetricCard
            icon={<Clock size={22} />}
            label="Total Reading Time"
            value={formatTime(activeReadingTime)}
            description="Active time spent reading"
            color="bg-[#EEEAFB] text-[#7161B5]"
          />

          <MetricCard
            icon={<Zap size={22} />}
            label="Focus Activations"
            value={String(focusModeActivations)}
            description="Times focus mode activated"
            color="bg-amber-50 text-amber-600"
          />

          <MetricCard
            icon={<BookOpen size={22} />}
            label="Document Sections"
            value={String(chunks.length)}
            description="Processed content chunks"
            color="bg-emerald-50 text-emerald-600"
          />
        </div>

        {/* Effort Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mb-8">

          <div className="lg:col-span-3 bg-white rounded-3xl border border-[#ECE9F4] p-7 md:p-9">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="font-semibold text-lg">
                  Cognitive Effort
                </h3>
                <p className="text-sm text-gray-400 mt-1">
                  Time spent in each reading state
                </p>
              </div>
              <Brain className="text-[#8172C1]" size={25} />
            </div>

            <div className="h-4 rounded-full bg-gray-100 overflow-hidden flex mb-8">
              {states.map((state) => (
                <motion.div
                  key={state.label}
                  initial={{ width: 0 }}
                  animate={{
                    width: total > 0
                      ? `${(state.time / total) * 100}%`
                      : "0%",
                  }}
                  transition={{ duration: 1 }}
                  className={state.color}
                />
              ))}
            </div>

            <div className="space-y-6">
              {states.map((state) => (
                <StateRow
                  key={state.label}
                  {...state}
                />
              ))}
            </div>
          </div>

          {/* Skimming Card */}
          <div className="lg:col-span-2 bg-[#7161B5] rounded-3xl p-7 md:p-8 text-white relative overflow-hidden">
            <div className="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-white/10" />

            <div className="relative">
              <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center mb-8">
                <Target size={24} />
              </div>

              <p className="text-sm text-white/70 mb-2">
                Skimmed Sections
              </p>

              <h3 className="text-5xl font-semibold">
                {skimmedChunks.length}
              </h3>

              <p className="text-sm text-white/75 mt-5 leading-relaxed">
                Sections where reading speed suggested
                possible skimming.
              </p>

              <div className="mt-8 pt-6 border-t border-white/20 flex items-center gap-2 text-xs text-white/80">
                <TrendingUp size={15} />
                Reading behaviour insight
              </div>
            </div>
          </div>
        </div>

        {/* Sections of Interest */}
        {topFriction.length > 0 && (
          <section className="bg-white rounded-3xl border border-[#ECE9F4] p-7 md:p-9 mb-8">
            <div className="flex items-center gap-3 mb-7">
              <div className="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
                <AlertCircle size={21} />
              </div>

              <div>
                <h3 className="font-semibold text-lg">
                  Sections of Interest
                </h3>
                <p className="text-sm text-gray-400">
                  Areas with higher reading friction
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {topFriction.slice(0, 3).map((f, index) => {
                const chunk = chunks.find((c) => c.id === f.id);
                if (!chunk) return null;

                return (
                  <div
                    key={f.id}
                    className="p-5 rounded-2xl bg-[#FAF9FD] border border-[#F0EDF6]"
                  >
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <span className="text-xs font-bold text-[#8172C1]">
                        SECTION 0{index + 1}
                      </span>

                      <span className={cn(
                        "text-xs px-3 py-1 rounded-full font-semibold",
                        f.score >= 6
                          ? "bg-rose-50 text-rose-600"
                          : "bg-amber-50 text-amber-700"
                      )}>
                        {f.score >= 6 ? "High friction" : "Moderate friction"}
                      </span>
                    </div>

                    <p className="text-sm font-serif leading-relaxed text-gray-600 line-clamp-3">
                      {chunk.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Skimmed Details */}
        {skimmedChunks.length > 0 && (
          <section className="bg-white rounded-3xl border border-[#ECE9F4] p-7 mb-8">
            <h3 className="font-semibold text-lg mb-5">
              Skimmed Content
            </h3>

            <div className="space-y-3">
              {skimmedChunks.slice(0, 5).map((chunk) => (
                <div
                  key={chunk.id}
                  className="p-4 rounded-xl bg-[#FAF9FD] text-sm text-gray-600"
                >
                  {chunk.text.slice(0, 150)}
                  {chunk.text.length > 150 ? "..." : ""}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Footer Action */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 bg-white border border-[#ECE9F4] rounded-3xl p-7">
          <div>
            <h3 className="font-semibold text-lg">
              Explore your reading pattern
            </h3>
            <p className="text-sm text-gray-400 mt-1">
              View a visual breakdown of cognitive effort.
            </p>
          </div>

          <Button
            onClick={onNext}
            className="bg-[#7161B5] hover:bg-[#5F509F] text-white rounded-xl px-7 h-12"
          >
            View Effort Analysis
            <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
        </div>

        <p className="text-center text-xs text-gray-400 mt-10">
          FocusFlow · Your personal reading space
        </p>
      </motion.main>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  description,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  color: string;
}) {
  return (
    <div className="bg-white rounded-3xl border border-[#ECE9F4] p-6 hover:shadow-lg hover:shadow-[#7161B5]/5 transition-shadow">
      <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center mb-5", color)}>
        {icon}
      </div>

      <p className="text-sm text-gray-400">{label}</p>
      <h3 className="text-3xl font-semibold mt-2">{value}</h3>
      <p className="text-xs text-gray-400 mt-2">{description}</p>
    </div>
  );
}

function StateRow({
  label,
  time,
  color,
  light,
  text,
}: {
  label: string;
  time: number;
  color: string;
  light: string;
  text: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className={cn("w-3 h-3 rounded-full", color)} />
        <span className="text-sm font-medium text-gray-600">
          {label}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <span className={cn("text-xs font-semibold px-3 py-1 rounded-full", light, text)}>
          {Math.floor(time / 60)}m {time % 60}s
        </span>
      </div>
    </div>
  );
}
