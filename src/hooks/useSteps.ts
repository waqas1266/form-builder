import { useState } from "react";
import { Step } from "../types/schema";

type UseStepsReturn = {
    current: Step | null;
    currentIndex: number;
    isFirst: boolean;
    isLast: boolean;
    next: () => void;
    prev: () => void;
    goTo: (index: number) => void;
};

export function useSteps(steps: Step[] = []): UseStepsReturn {
    const [index, setIndex] = useState(0);

    const isFirst = index === 0;
    const isLast = index === steps.length - 1;

    function next() {
        if (!isLast) {
            setIndex((i) => i + 1);
        }
    }

    function prev() {
        if (!isFirst) {
            setIndex((i) => i - 1);
        }
    }

    function goTo(i: number) {
        if (i >= 0 && i < steps.length) {
            setIndex(i);
        }
    }

    return {
        current: steps[index] || null,
        currentIndex: index,
        isFirst,
        isLast,
        next,
        prev,
        goTo
    };
}