import { useCallback, useEffect, useRef, useState } from "react";


export type PathCopyLevel = 1 | 2 | 3;

export interface PathCopyTarget {
    key: string;            /* Unique identifier, e.g. normalized relativePath */
    relativePath: string;   /* Level 1: e.g. events/hero.jpg */
    publicUrl: string;      /* Level 2: e.g. /images/events/hero.jpg */
    imgSnippet?: string;    /* Optional override for Level 3 */
    alt?: string;           /* Optional alt text used when generating the Level 3 snippet */
}

export interface CopyFeedback {
    key: string;
    source: "name" | "path";
    level?: PathCopyLevel;
    badge: string;
    text: string;
}

export interface UseMultiClickCopyOptions {
    windowMs?: number;      /** Rolling window in ms to escalate path clicks from 1 -> 2 -> 3 */
    feedbackMs?: number;    /** How long inline feedback remains visible */
}

type ClickCountMap = Map<string, number>;
type TimerMap = Map<string, number>;



const PATH_LEVEL_BADGES: Record<PathCopyLevel, string> = {
    1: "COPIED PATH",
    2: "COPIED URL",
    3: "COPIED IMG",
};



function quoteValue(value: string): string {
    return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function escapeHtmlAttr(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function buildPathPayload(

    target: PathCopyTarget,
    level: PathCopyLevel,

): { text: string; badge: string } {
    switch (level) {
        case 1:
            return {
                text: quoteValue(target.relativePath),
                badge: PATH_LEVEL_BADGES[1],
            };
        case 2:
            return {
                text: quoteValue(target.publicUrl),
                badge: PATH_LEVEL_BADGES[2],
            };
        case 3: {
            const alt = escapeHtmlAttr(target.alt ?? "");
            const snippet =
                target.imgSnippet ??
                `<img src="${escapeHtmlAttr(target.publicUrl)}" alt="${alt}" />`;
            return {
                text: quoteValue(snippet),
                badge: PATH_LEVEL_BADGES[3],
            };
        }
    }
}

async function writeClipboard(text: string): Promise<boolean> {
    try {
        if (!navigator.clipboard?.writeText) {
            return false;
        }
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}


export function UseMultiClickCopy({
    
    windowMs = 450,
    feedbackMs = 1600,

} : UseMultiClickCopyOptions = {}) {
    
    const [ feedback, setFeedback ] = useState<CopyFeedback | null>(null);
    const clickCountsRef = useRef<ClickCountMap>(new Map());
    const windowTimersRef = useRef<TimerMap>(new Map());
    const feedbackTimerRef = useRef<number | null>(null);
    const seqRef = useRef(0);

    const showFeedback = useCallback(
        async (nextFeedback: Omit<CopyFeedback, "badge">, badge: string) => {
            const wrote = await writeClipboard(nextFeedback.text);
            const requestId = ++seqRef.current;
            
            if (feedbackTimerRef.current !== null) {
                window.clearTimeout(feedbackTimerRef.current);
            }

            setFeedback({
                ...nextFeedback,
                badge: wrote ? badge : "COPY FAILED"
            })

            feedbackTimerRef.current = window.setTimeout(() => {
                if (seqRef.current === requestId) {
                    setFeedback(null)
                }
            }, feedbackMs)
        },
        [feedbackMs]
    );

    const clearFeedback = useCallback(() => {
        if (feedbackTimerRef.current !== null) {
            window.clearTimeout(feedbackTimerRef.current);
            feedbackTimerRef.current = null;
        }
        setFeedback(null);
    }, []);

    useEffect(() => {
        const windowTimers = windowTimersRef.current;
        return () => {
            windowTimers.forEach((timerId) => window.clearTimeout(timerId));
            windowTimers.clear()
            if (feedbackTimerRef.current !== null) {
                window.clearTimeout(feedbackTimerRef.current);
            }
        };
    }, []);
    
    const copyFileName = useCallback(
        async (key: string, filename: string) => {
            await showFeedback (
                { key, source: "name", text: quoteValue(filename) },
                "COPIED NAME"
            );
        },
        [showFeedback]
    )

    const triggerPathCopy = useCallback(
        async (target: PathCopyTarget) => {
            const { key } = target;

            // Getting amount of clicks, incrementing and setting it
            const prevCount = clickCountsRef.current.get(key) ?? 0;
            const level = Math.min(prevCount + 1, 3) as PathCopyLevel
            clickCountsRef.current.set(key, level);

            // Getting time between clicks, and if it hasn't run out, clearing it, then setting it.
            const existingTimer = windowTimersRef.current.get(key);
            if (existingTimer !== undefined) {
                window.clearTimeout(existingTimer);
            }
            const nextTimer = window.setTimeout(() => {
                clickCountsRef.current.delete(key);
                windowTimersRef.current.delete(key);
            }, windowMs);
            windowTimersRef.current.set(key, nextTimer);

            // Finally, showing feedback
            const { text, badge } = buildPathPayload(target, level);
            showFeedback(
                {key, source: "path", level, text},
                badge
            );
        },
        [showFeedback, windowMs]
    );

    const getFeedbackFor = useCallback(
        (key: string) => (feedback?.key === key ? feedback : null),
        [feedback]
    );

    return ({
        feedback,
        getFeedbackFor,
        copyFileName,
        triggerPathCopy,
        clearFeedback
    });
}
