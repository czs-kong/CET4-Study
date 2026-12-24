"use client";
import { useEffect, useState, useRef } from "react";

import type { Attempt, Dimensions } from "./learning";

function merge(a: Attempt[], b: Attempt[]) {
  return Array.from(new Map([...a, ...b].map((x) => [x.id, x])).values()).sort(
    (x, y) => x.at - y.at,
  );
}
export function useLearning() {
  const key = "cet4-study:records";
  const [attempts, show] = useState<Attempt[]>([]);
  const [profile, update] = useState<Dimensions>({});
  const [volatile, warn] = useState(false);
  function saveProfile(data: Dimensions) {
    update(data);
    try { localStorage.setItem(key+":profile",JSON.stringify(data)); } catch { warn(true); }
  }
  const [goal, setGoal] = useState(5);
  const local = useRef<Attempt[]>([]);

  function cache(next: Attempt[]) {
    local.current = next;
    show(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      warn(true);
    }
  }
  function saveGoal(count: number) {
    setGoal(count);
    try {
      localStorage.setItem(key + ":goal", String(count));
    } catch {
      warn(true);
    }
  }
  useEffect(() => {

    try {
      update(JSON.parse(localStorage.getItem(key+":profile") || "{}") || {});
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) {
        local.current = saved;
        show(saved);
      }
      const goal = Number(localStorage.getItem(key + ":goal"));
      if (goal > 0 && goal <= 20) setGoal(goal);
    } catch {
      warn(true);
    }
  }, [key]);
  function record(questionId: string, correct: boolean | null) {
    const a = { id: crypto.randomUUID(), questionId, correct, at: Date.now() };
    cache(merge(local.current, [a]));
  }
  return { attempts, profile, volatile, record, goal, saveGoal, saveProfile };
}
