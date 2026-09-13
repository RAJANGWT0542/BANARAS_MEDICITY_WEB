// src/hooks/useGlobalBackNavigation.js

import { useEffect } from "react";

const useGlobalBackNavigation = (handleBack) => {
    useEffect(() => {
        const onKeyDown = (e) => {
            const tag = e.target?.tagName;

            const isTyping =
                tag === "INPUT" ||
                tag === "TEXTAREA" ||
                e.target?.isContentEditable;

            // Backspace
            if (e.key === "Backspace" && !isTyping) {
                e.preventDefault();
                handleBack();
                return;
            }

            // Alt + ArrowLeft
            if (e.altKey && e.key === "ArrowLeft") {
                e.preventDefault();
                handleBack();
                return;
            }

            // Escape
            if (e.key === "Escape" && !isTyping) {
                handleBack();
            }
        };

        window.addEventListener("keydown", onKeyDown);

        return () => {
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [handleBack]);
};

export default useGlobalBackNavigation;