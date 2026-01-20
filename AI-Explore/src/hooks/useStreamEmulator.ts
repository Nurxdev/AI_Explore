import { useState, useEffect, useCallback } from "react";

type StreamEvent =
  | { event: "token"; data: { delta: string } }
  | { event: "done"; data: any }
  | { event: "error"; data: { message: string } };
export type StreamStatus = "idle" | "streaming" | "done" | "error";

export const useStreamEmulator = () => {
  const [status, setStatus] = useState<StreamStatus>("idle");
  const [output, setOutput] = useState<string>("");
  const [events, setEvents] = useState<StreamEvent[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const loadDump = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split("\n").filter(Boolean);
      try {
        const parsedEvents = lines.map((line) => JSON.parse(line));
        setEvents(parsedEvents);
        setOutput("");
        setStatus("idle");
        setCurrentIndex(0);
      } catch (err) {
        console.error("Failed to parse dump", err);
        setStatus("error");
      }
    };
    reader.readAsText(file);
  }, []);

  const play = useCallback(() => {
    if (status === "streaming") return;
    if (currentIndex >= events.length) {
      setStatus("done");
      return;
    }
    setStatus("streaming");
  }, [status, currentIndex, events.length]);
  const stop = useCallback(() => {
    setStatus("idle");
  }, []);

  useEffect(() => {
    if (status !== "streaming") return;

    const timer = setTimeout(
      () => {
        if (currentIndex >= events.length) {
          setStatus("done");
          return;
        }

        const event = events[currentIndex];
        if (event.event === "token") {
          setOutput((prev) => prev + event.data.delta);
        } else if (event.event === "error") {
          setStatus("error");
          return;
        } else if (event.event === "done") {
          setStatus("done");
          return;
        }

        setCurrentIndex((i) => i + 1);
      },
      Math.random() * 100 + 50,
    );

    return () => clearTimeout(timer);
  }, [status, currentIndex, events]);

  return {
    status,
    output,
    loadDump,
    play,
    stop,
    isPlaying: status === "streaming",
    canPlay:
      status === "idle" && events.length > 0 && currentIndex < events.length,
  };
};
