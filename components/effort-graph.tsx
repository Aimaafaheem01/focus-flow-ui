
"use client";

import { motion } from "framer-motion";
import { Button } from "./ui/button";
import { ArrowRight, Activity, TrendingUp } from "lucide-react";

interface EffortGraphProps {
    data: {
        index: number;
        id: string;
        type: "paragraph" | "section";
        effort: number;
    }[];
    onNext: () => void;
}

export function EffortGraph({ data, onNext }: EffortGraphProps) {
    if (data.length < 2) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-2xl mx-auto px-6 py-24"
            >
                <div className="rounded-3xl border border-violet-100 bg-white p-12 text-center shadow-sm space-y-6">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                        <Activity size={26} />
                    </div>

                    <h2 className="text-2xl font-semibold text-slate-800">
                        Not enough reading data
                    </h2>

                    <p className="text-sm text-slate-500">
                        Continue reading more sections to generate your cognitive effort timeline.
                    </p>

                    <Button
                        onClick={onNext}
                        className="rounded-xl bg-violet-600 px-8 hover:bg-violet-700"
                    >
                        Continue
                    </Button>
                </div>
            </motion.div>
        );
    }

    // Smooth data using rolling average
    const smoothData = data.map((d, i) => {
        const window = data.slice(
            Math.max(0, i - 1),
            Math.min(data.length, i + 2)
        );

        const avgEffort =
            window.reduce((sum, item) => sum + item.effort, 0) /
            window.length;

        return { ...d, effort: avgEffort };
    });

    const maxEffort = Math.max(
        ...smoothData.map(d => d.effort),
        0.5
    );

    const normalizedData = smoothData.map((d, i) => ({
        x: (i / (smoothData.length - 1)) * 100,
        y: 100 - (d.effort / maxEffort) * 85 - 5,
    }));

    const linePath = normalizedData
        .map((d, i) =>
            `${i === 0 ? "M" : "L"} ${d.x} ${d.y}`
        )
        .join(" ");

    const areaPath =
        `${linePath} L 100 100 L 0 100 Z`;

    const sections = data.filter(d => d.type === "section");

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-5xl mx-auto px-5 md:px-8 py-12 md:py-16 space-y-10"
        >
            {/* Header */}
            <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-3 py-1.5 text-xs font-semibold text-violet-700">
                    <Activity size={14} />
                    SESSION ANALYTICS
                </div>

                <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-slate-900">
                    Your reading journey
                </h1>

                <p className="max-w-xl text-sm md:text-base leading-relaxed text-slate-500">
                    Explore how your cognitive effort changed as you moved through the document.
                </p>
            </div>

            {/* Main Graph Card */}
            <div className="rounded-3xl border border-violet-100 bg-white p-5 md:p-8 shadow-sm space-y-8">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Cognitive effort
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Relative effort throughout your session
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-violet-50 px-3 py-2 text-xs font-medium text-violet-700">
                        <TrendingUp size={15} />
                        Reading timeline
                    </div>
                </div>

                {/* Graph */}
                <div className="relative pl-9">
                    {/* Y Axis Labels */}
                    <div className="absolute left-0 top-0 bottom-8 flex flex-col justify-between text-[10px] font-medium text-slate-400">
                        <span>High</span>
                        <span>Medium</span>
                        <span>Low</span>
                    </div>

                    <div className="relative h-64 md:h-80 border-l border-b border-slate-200">

                        {/* Grid Lines */}
                        <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                            {[0, 1, 2, 3].map(i => (
                                <div
                                    key={i}
                                    className="w-full border-t border-dashed border-slate-100"
                                />
                            ))}
                        </div>

                        {/* Section Boundaries */}
                        {sections.map(s => {
                            const x =
                                (s.index / (data.length - 1)) * 100;

                            return (
                                <div
                                    key={s.id}
                                    className="absolute top-0 bottom-0 border-l border-dashed border-violet-200"
                                    style={{ left: `${x}%` }}
                                />
                            );
                        })}

                        {/* SVG Graph */}
                        <svg
                            viewBox="0 0 100 100"
                            preserveAspectRatio="none"
                            className="absolute inset-0 h-full w-full overflow-visible"
                        >
                            <defs>
                                <linearGradient
                                    id="effortGradient"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="0%"
                                        stopColor="#8b5cf6"
                                        stopOpacity="0.25"
                                    />
                                    <stop
                                        offset="100%"
                                        stopColor="#8b5cf6"
                                        stopOpacity="0.01"
                                    />
                                </linearGradient>
                            </defs>

                            {/* Area under graph */}
                            <motion.path
                                d={areaPath}
                                fill="url(#effortGradient)"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 1.2 }}
                            />

                            {/* Graph Line */}
                            <motion.path
                                d={linePath}
                                fill="none"
                                stroke="#8b5cf6"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                vectorEffect="non-scaling-stroke"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{ pathLength: 1, opacity: 1 }}
                                transition={{
                                    duration: 1.6,
                                    ease: "easeInOut",
                                }}
                            />

                            {/* Data Points */}
                            {normalizedData.map((point, i) => (
                                <motion.circle
                                    key={i}
                                    cx={point.x}
                                    cy={point.y}
                                    r="1.5"
                                    fill="#ffffff"
                                    stroke="#8b5cf6"
                                    strokeWidth="0.8"
                                    vectorEffect="non-scaling-stroke"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{
                                        delay: 0.8 + i * 0.03,
                                    }}
                                />
                            ))}
                        </svg>
                    </div>

                    {/* X Axis */}
                    <div className="flex justify-between pt-3 text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        <span>Start</span>
                        <span>Document progression</span>
                        <span>End</span>
                    </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center gap-5 border-t border-slate-100 pt-5">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="h-2.5 w-2.5 rounded-full bg-violet-500" />
                        Cognitive effort
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="h-2.5 w-2.5 border border-dashed border-violet-300" />
                        Section boundary
                    </div>
                </div>
            </div>

            {/* Explanation Card */}
            <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-5 md:p-6">
                <div className="flex gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-sm">
                        <Activity size={21} />
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-slate-800">
                            Understanding your graph
                        </h3>

                        <p className="text-sm leading-relaxed text-slate-600">
                            This timeline combines relative reading duration
                            and rereading signals across document sections.
                            Higher peaks indicate periods of increased
                            cognitive effort.
                        </p>
                    </div>
                </div>
            </div>

            {/* Finish Button */}
            <div className="flex justify-end pt-2">
                <Button
                    onClick={onNext}
                    className="group rounded-xl bg-violet-600 px-7 py-6 text-sm font-semibold text-white shadow-md shadow-violet-200 transition-all hover:bg-violet-700"
                >
                    Finish session
                    <ArrowRight
                        className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1"
                    />
                </Button>
            </div>
        </motion.div>
    );
}
