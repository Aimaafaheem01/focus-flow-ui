
"use client";

import { useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";

interface TextChunkProps {
    id: string;
    text: string;
    type: "paragraph" | "section";
    isActive: boolean;
    isFocused: boolean;
    expectedTime?: number;
    onVisible: () => void;
    reportInteraction: (payload: any) => void;
    phase?: "reading" | "summary" | "heatmap";
    frictionScore?: number;
    isSkimmed?: boolean;
    rereads?: number;
    longPauses?: number;
    hasFigureReference?: boolean;
}

export function TextChunk({
    id,
    text,
    type,
    isActive,
    isFocused,
    expectedTime,
    onVisible,
    reportInteraction,
    phase = "reading",
    hasFigureReference = false
}: TextChunkProps) {

    const ref = useRef<HTMLDivElement>(null);

    const isInView = useInView(ref, {
        margin: "-20% 0px -20% 0px",
        amount: 0.5
    });

    const startTimeRef = useRef<number | null>(null);

    // Visibility tracking
    useEffect(() => {
        if (isInView && !isActive && phase === "reading") {
            onVisible();
        }
    }, [isInView, isActive, onVisible, phase]);

    // Reading time tracking
    useEffect(() => {
        if (isInView && phase === "reading" && type === "paragraph") {

            const start = Date.now();
            startTimeRef.current = start;

            const interval = setInterval(() => {
                const elapsed = (Date.now() - start) / 1000;

                if (elapsed > 2) {
                    reportInteraction({
                        type: "relativeTime",
                        time: elapsed,
                        expected: expectedTime,
                        isPeriodic: true
                    });
                }
            }, 1000);

            return () => {
                clearInterval(interval);

                if (startTimeRef.current) {
                    const elapsed =
                        (Date.now() - startTimeRef.current) / 1000;

                    if (elapsed > 2) {
                        reportInteraction({
                            type: "relativeTime",
                            time: elapsed,
                            expected: expectedTime,
                            isPeriodic: false
                        });
                    }

                    startTimeRef.current = null;
                }
            };
        }
    }, [isInView, phase, type, expectedTime, reportInteraction]);

    const isSection = type === "section";
    const isAbstract =
        isSection && text.toUpperCase().includes("ABSTRACT");

    const fontSize = isFocused && !isSection ? "110%" : "100%";
    const lineHeight = isFocused && !isSection
        ? 1.9
        : isSection ? 1.4 : 1.85;

    const maxWidth = isFocused && !isSection
        ? "40rem"
        : "44rem";

    const normalOpacity = isSection ? 0.8 : 0.9;
    const focusedOpacity = isActive ? 1 : 0.3;

    const finalOpacity =
        phase === "heatmap"
            ? 1
            : isFocused
                ? focusedOpacity
                : isActive ? 1 : normalOpacity;

    return (
        <motion.div
            ref={ref}
            id={id}
            animate={{
                opacity: finalOpacity,
                fontSize,
                lineHeight,
                maxWidth
            }}
            transition={{
                duration: 0.5,
                ease: "easeInOut"
            }}
            className={cn(
                "group relative mx-auto px-5 md:px-12 transition-all duration-500",
                isSection
                    ? "mt-14 mb-7"
                    : "mb-7",
                isAbstract &&
                    "mt-12 mb-12 rounded-2xl border border-[#E8E2F5] bg-[#F3F0FA] px-7 py-9 md:px-10",
                "font-serif",
                isSection
                    ? "text-2xl md:text-3xl font-semibold tracking-tight text-[#7161B5]"
                    : "text-lg md:text-xl text-[#373448]"
            )}
        >

            {/* Active Reading Indicator */}
            {phase === "reading" && isFocused && isActive && (
                <motion.div
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: 1, scaleY: 1 }}
                    className="absolute left-0 top-3 bottom-3 w-1 rounded-full bg-[#8172C1]"
                />
            )}

            {/* Figure Reference */}
            {hasFigureReference && !isSection && (
                <div className="mb-4 flex items-center gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#EEEAFB] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#7161B5]">
                        <span>✦</span>
                        Figure Reference
                    </span>
                </div>
            )}

            {/* Section Heading */}
            {isSection ? (
                <div className="flex items-center gap-4">
                    <div className="h-8 w-1 rounded-full bg-[#8172C1]" />
                    <p className="uppercase tracking-wider">
                        {text}
                    </p>
                </div>
            ) : (
                <p className="leading-relaxed">
                    {text}
                </p>
            )}

        </motion.div>
    );
}
