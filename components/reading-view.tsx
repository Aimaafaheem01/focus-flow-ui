
"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ParsedChunk } from "@/lib/pdf-ingest";
import { useCognitiveLoad } from "@/hooks/useCognitiveLoad";
import { useFrictionTracker } from "@/hooks/useFrictionTracker";
import { TextChunk } from "@/components/text-chunk";
import { cn } from "@/lib/utils";
import {
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    AlertCircle,
    Activity,
    Pause,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EffortGraph } from "@/components/effort-graph";
import { SessionSummary } from "@/components/session-summary";

interface ReadingViewProps {
    chunks: ParsedChunk[];
    onBack: () => void;
}

type SessionStage = "reading" | "summary" | "graph";

export function ReadingView({ chunks, onBack }: ReadingViewProps) {
    const [metrics, actions] = useCognitiveLoad();

    const {
        loadScore,
        loadState,
        focusMode,
        isReadingActive,
        strainSustainedTime
    } = metrics;

    const {
        reportScrollUp,
        reportRelativeTime,
        reportSmoothReading,
        startSession,
        pauseSession,
        endSession
    } = actions;

    const {
        updateFriction,
        markAsSkimmed,
        recordLoadSample,
        getTopFrictionChunks,
        frictionMap
    } = useFrictionTracker();

    const [sessionStage, setSessionStage] = useState<SessionStage>("reading");
    const [activeChunkIndex, setActiveChunkIndex] = useState(0);
    const lastScrollPos = useRef(0);
    const lastScrollTime = useRef(Date.now());
    const [velocity, setVelocity] = useState(0);
    const [isSkimming, setIsSkimming] = useState(false);
    const [isBreakSuggested, setIsBreakSuggested] = useState(false);

    const progress = chunks.length
        ? Math.round(((activeChunkIndex + 1) / chunks.length) * 100)
        : 0;

    // Session lifecycle
    useEffect(() => {
        startSession();
        return () => endSession();
    }, [startSession, endSession]);

    // Break suggestion
    useEffect(() => {
        if (loadState === "strain" && strainSustainedTime > 480) {
            setIsBreakSuggested(true);
        } else if (loadState !== "strain") {
            setIsBreakSuggested(false);
        }
    }, [loadState, strainSustainedTime]);

    // Cognitive load sampling
    useEffect(() => {
        if (sessionStage !== "reading") return;

        const sampler = setInterval(() => {
            const activeId = chunks[activeChunkIndex]?.id;

            if (activeId) {
                recordLoadSample(activeId, loadScore);
            }
        }, 1000);

        return () => clearInterval(sampler);
    }, [
        activeChunkIndex,
        chunks,
        loadScore,
        recordLoadSample,
        sessionStage
    ]);

    // Scroll tracking
    useEffect(() => {
        if (sessionStage !== "reading") return;

        const handleScroll = () => {
            const currentScroll = window.scrollY;
            const absoluteDelta = Math.abs(currentScroll - lastScrollPos.current);
            const deltaY = lastScrollPos.current - currentScroll;
            const now = Date.now();
            const timeDelta = now - lastScrollTime.current;

            if (timeDelta > 0) {
                const currentVelocity = absoluteDelta / timeDelta;
                setVelocity(prev => prev * 0.8 + currentVelocity * 0.2);
            }

            if (deltaY > 0) {
                let intensity: "small" | "medium" | "large" | null = null;

                if (deltaY < 40) intensity = "small";
                else if (deltaY < 120) intensity = "medium";
                else intensity = "large";

                if (intensity) {
                    const rereadAmount = reportScrollUp(intensity);

                    if (rereadAmount > 0) {
                        const activeId = chunks[activeChunkIndex]?.id;

                        if (activeId) {
                            updateFriction(activeId, {
                                type: "reread",
                                amount: rereadAmount
                            });
                        }
                    }
                }
            }

            if (
                currentScroll - lastScrollPos.current > 0 &&
                absoluteDelta < 300 &&
                timeDelta > 150
            ) {
                reportSmoothReading();
            }

            lastScrollPos.current = currentScroll;
            lastScrollTime.current = now;
        };

        const handleWheel = (e: WheelEvent) => {
            if (focusMode && Math.abs(e.deltaY) > 100) {
                window.scrollBy(0, e.deltaY * 0.4);
                e.preventDefault();
            }
        };

        window.addEventListener("scroll", handleScroll);
        window.addEventListener("wheel", handleWheel, { passive: false });

        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("wheel", handleWheel);
        };
    }, [
        reportScrollUp,
        reportSmoothReading,
        sessionStage,
        focusMode,
        activeChunkIndex,
        chunks,
        updateFriction
    ]);

    // Skimming detection
    useEffect(() => {
        if (velocity > 1.5) {
            setIsSkimming(true);

            const timer = setTimeout(() => {
                setIsSkimming(false);
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [velocity]);

    // Active chunk tracking
    const handleChunkVisible = useCallback((index: number) => {
        if (index === activeChunkIndex) return;
        setActiveChunkIndex(index);
    }, [activeChunkIndex]);

    // Chunk interaction tracking
    const handleChunkInteraction = useCallback((payload: any) => {
        if (payload.type === "relativeTime") {
            const { time, expected, id } = payload;

            if (time < expected * 0.3 && velocity > 1.2) {
                markAsSkimmed(id);
            } else {
                reportRelativeTime(
                    time,
                    expected,
                    id,
                    payload.isPeriodic
                );

                updateFriction(id, {
                    type: "visit_time",
                    time,
                    expected
                });
            }
        }
    }, [
        reportRelativeTime,
        updateFriction,
        markAsSkimmed,
        velocity
    ]);

    // Background adaptation
    const bgTints = {
        steady: "#F8F7FC",
        "high-effort": "#F7F4FC",
        strain: isBreakSuggested ? "#F1F8F2" : "#F8F3F1"
    };

    // Summary
    if (sessionStage === "summary") {
        return (
            <SessionSummary
                metrics={metrics}
                chunks={chunks}
                topFriction={getTopFrictionChunks()}
                frictionMap={frictionMap}
                onNext={() => setSessionStage("graph")}
            />
        );
    }

    // Graph
    if (sessionStage === "graph") {
        const graphData = chunks.map((c, i) => {
            const fData = frictionMap[c.id];

            const timeRatio =
                fData && c.expectedTime
                    ? fData.totalTime / c.expectedTime
                    : 0;

            const rereadFactor = fData ? fData.rereads * 0.5 : 0;

            return {
                index: i,
                id: c.id,
                type: c.type,
                effort: fData?.isSkimmed
                    ? 0
                    : timeRatio + rereadFactor
            };
        });

        return <EffortGraph data={graphData} onNext={onBack} />;
    }

    const stateLabel =
        loadState === "strain"
            ? "Technical Strain"
            : loadState === "high-effort"
                ? "Deep Focus"
                : "Steady Flow";

    const stateColor =
        loadState === "strain"
            ? "bg-orange-500"
            : loadState === "high-effort"
                ? "bg-amber-500"
                : "bg-emerald-500";

    return (
        <motion.div
            animate={{ backgroundColor: bgTints[loadState] }}
            transition={{ duration: 1 }}
            className="min-h-screen pb-36"
        >
            {/* Top progress bar */}
            <div className="fixed top-0 left-0 right-0 z-50 h-1.5 bg-violet-100">
                <motion.div
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.4 }}
                    className="h-full bg-violet-600"
                />
            </div>

            {/* Reading Header */}
            <header className="sticky top-1.5 z-40 border-b border-violet-100 bg-white/90 backdrop-blur-xl">
                <div className="max-w-5xl mx-auto px-4 md:px-8 py-4">

                    <div className="flex items-center justify-between gap-3">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onBack}
                            className="rounded-xl text-slate-500 hover:text-violet-700"
                        >
                            <ArrowLeft className="mr-2 h-4 w-4" />
                            Back
                        </Button>

                        <div className="flex items-center gap-2">
                            <BookOpen className="h-5 w-5 text-violet-600" />
                            <span className="font-semibold text-slate-800">
                                Focus Flow
                            </span>
                        </div>

                        <div className="flex items-center gap-2 rounded-full bg-violet-50 px-3 py-2">
                            <span className={cn(
                                "h-2 w-2 rounded-full",
                                stateColor
                            )} />
                            <span className="text-[11px] font-semibold text-violet-800">
                                {stateLabel}
                            </span>
                        </div>
                    </div>

                    <div className="mt-4 flex justify-between items-center">
                        <div>
                            <p className="text-[10px] font-bold tracking-widest text-violet-500 uppercase">
                                Reading session
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                {chunks.length} reading sections
                            </p>
                        </div>

                        <div className="text-right">
                            <p className="text-lg font-bold text-violet-700">
                                {progress}%
                            </p>
                            <p className="text-[10px] text-slate-400">
                                Progress
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Feedback messages */}
            <div className="max-w-5xl mx-auto px-4 md:px-8 pt-5 space-y-3">
                <AnimatePresence>
                    {isSkimming && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3"
                        >
                            <Activity className="h-4 w-4 text-blue-600" />
                            <p className="text-xs text-blue-700">
                                Fast scrolling detected. Take your time with the content.
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {isBreakSuggested && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4"
                        >
                            <div className="flex gap-3">
                                <AlertCircle className="h-5 w-5 shrink-0 text-emerald-700" />
                                <div>
                                    <p className="text-sm font-semibold text-emerald-900">
                                        A short break may help
                                    </p>
                                    <p className="mt-1 text-xs text-emerald-700">
                                        You have been reading through a demanding section.
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={() => pauseSession()}
                                size="sm"
                                variant="outline"
                                className="border-emerald-200 bg-white text-emerald-800"
                            >
                                <Pause className="mr-2 h-3 w-3" />
                                Take a break
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Document Reading Area */}
            <main className="max-w-4xl mx-auto px-4 md:px-8 pt-8 md:pt-12">

                <div className="mb-8 rounded-2xl border border-violet-100 bg-white p-5 md:p-7 shadow-sm">
                    <div className="flex items-center gap-2 text-violet-600">
                        <BookOpen size={17} />
                        <span className="text-xs font-bold uppercase tracking-wider">
                            Your document
                        </span>
                    </div>

                    <h1 className="mt-3 text-2xl md:text-3xl font-semibold tracking-tight text-slate-900">
                        Reading workspace
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-500">
                        Read at your own pace. Focus Flow observes reading
                        patterns and adapts the reading experience to help
                        reduce cognitive overload.
                    </p>
                </div>

                <div className="space-y-5">
                    {chunks.map((chunk, index) => (
                        <TextChunk
                            key={chunk.id}
                            id={chunk.id}
                            text={chunk.text}
                            type={chunk.type}
                            isActive={index === activeChunkIndex}
                            isFocused={focusMode}
                            expectedTime={chunk.expectedTime}
                            hasFigureReference={chunk.hasFigureReference}
                            onVisible={() => handleChunkVisible(index)}
                            reportInteraction={(payload) =>
                                handleChunkInteraction({
                                    ...payload,
                                    id: chunk.id
                                })
                            }
                        />
                    ))}
                </div>

                {/* End of document */}
                <div className="mt-12 mb-8 rounded-2xl border border-violet-100 bg-white p-6 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                        <CheckCircle2 size={23} />
                    </div>

                    <h2 className="mt-4 text-lg font-semibold text-slate-800">
                        You reached the end
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        Ready to see how your reading session went?
                    </p>
                </div>
            </main>

            {/* Persistent Bottom Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-violet-100 bg-white/95 backdrop-blur-xl">
                <div className="max-w-5xl mx-auto px-4 md:px-8 py-3 md:py-4">
                    <div className="flex items-center justify-between gap-3">
                        <div className="hidden sm:block">
                            <p className="text-sm font-semibold text-slate-800">
                                Keep going at your own pace
                            </p>
                            <p className="text-xs text-slate-400">
                                Your reading patterns are being tracked
                            </p>
                        </div>

                        <Button
                            onClick={() => {
                                endSession();
                                setSessionStage("summary");
                            }}
                            className="w-full sm:w-auto rounded-xl bg-violet-600 px-7 py-6 font-semibold text-white shadow-lg shadow-violet-200 hover:bg-violet-700"
                        >
                            Complete Session
                            <CheckCircle2 className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>

            {/* Pause overlay */}
            <AnimatePresence>
                {!isReadingActive && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-white/80 p-6 backdrop-blur-md"
                    >
                        <div className="w-full max-w-sm rounded-3xl border border-violet-100 bg-white p-8 text-center shadow-xl">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                                <Pause size={25} />
                            </div>

                            <h2 className="mt-5 text-2xl font-semibold text-slate-800">
                                Session paused
                            </h2>

                            <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                Take a moment to rest your eyes. Resume whenever you are ready.
                            </p>

                            <Button
                                onClick={() => startSession()}
                                className="mt-6 w-full rounded-xl bg-violet-600 py-6 hover:bg-violet-700"
                            >
                                Resume Reading
                            </Button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
