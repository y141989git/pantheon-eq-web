export function transition(s, action, now, options = {}) {
  const phase = s.phase,
    running = phase === "focus" || phase === "break";
  const remaining = running ? Math.max(0, s.endsAt - now) : s.remaining || 0;
  if (running && remaining === 0) {
    const history =
      phase === "focus" && !s.history.some((x) => x.id === s.id)
        ? [
            ...s.history,
            {
              id: s.id,
              category: s.category,
              minutes: s.duration,
              at: s.endsAt,
            },
          ]
        : s.history;
    return {
      ...s,
      phase: phase === "focus" ? "ready-break" : "ready-focus",
      endsAt: 0,
      remaining: 0,
      history,
    };
  }
  if (action === "tick") return s;
  if (action === "pause" && running)
    return { ...s, phase: "paused-" + phase, endsAt: 0, remaining };
  if (action === "start" && phase.startsWith("paused-"))
    return {
      ...s,
      phase: phase.slice(7),
      endsAt: now + remaining,
      remaining: 0,
    };
  if (action === "reset")
    return { ...s, phase: "idle", endsAt: 0, remaining: 0, id: null };
  if (action === "start" && !running && phase !== "ready-break") {
    return {
      ...s,
      ...options,
      phase: "focus",
      duration: options.focusMinutes || s.focusMinutes,
      id: options.id,
      endsAt: now + (options.focusMinutes || s.focusMinutes) * 60000,
      remaining: 0,
    };
  }
  if (
    (action === "break" || (action === "start" && phase === "ready-break")) &&
    !running &&
    !phase.startsWith("paused-")
  ) {
    return {
      ...s,
      breakMinutes: options.breakMinutes || s.breakMinutes,
      phase: "break",
      duration: options.breakMinutes || s.breakMinutes,
      endsAt: now + (options.breakMinutes || s.breakMinutes) * 60000,
      remaining: 0,
    };
  }
  return s;
}
