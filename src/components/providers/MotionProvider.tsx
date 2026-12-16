"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Respects the user's "reduce motion" OS setting across the app while keeping
 * opacity transitions. Using MotionConfig instead of useReducedMotion() keeps
 * the server-rendered and client-rendered trees in sync (no hydration errors).
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
