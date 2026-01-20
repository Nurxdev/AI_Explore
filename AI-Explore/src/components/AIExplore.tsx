import React, { useRef, useEffect, useState } from "react";
import { useStreamEmulator } from "../hooks/useStreamEmulator";
import { extractVegaSpec } from "../utils/extractVegaSpec";
import embed from "vega-embed";

const HARDCODED_DATA = [
  { region: "Almaty", revenue: 120 },
  { region: "Astana", revenue: 90 },
  { region: "Shymkent", revenue: 70 },
];

const AIExplore: React.FC = () => {
  const { status, output, loadDump, play, stop, canPlay, isPlaying } =
    useStreamEmulator();
  const vegaRef = useRef<HTMLDivElement>(null);
  const [vegaError, setVegaError] = useState<string | null>(null);

  useEffect(() => {
    if (!vegaRef.current) return;

    const spec = extractVegaSpec(output);
    if (!spec) {
      setVegaError("No valid Vega spec found yet.");
      return;
    }

    const fullSpec = {
      ...spec,
      data: { values: HARDCODED_DATA },
    };

    embed(vegaRef.current, fullSpec, { actions: false })
      .then(() => setVegaError(null))
      .catch((err: Error) => {
        console.error("Vega render error:", err);
        setVegaError("Failed to render chart: " + err.message);
      });
  }, [output]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) loadDump(file);
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>AI Explore</h1>

      <div style={{ marginBottom: "16px" }}>
        <label>
          Load dump:
          <input type="file" accept=".jsonl" onChange={handleFileChange} />
        </label>

        <button
          onClick={play}
          disabled={!canPlay}
          style={{ marginLeft: "12px" }}
        >
          Play
        </button>

        <button
          onClick={stop}
          disabled={!isPlaying}
          style={{ marginLeft: "8px" }}
        >
          Stop
        </button>

        <span style={{ marginLeft: "16px", fontWeight: "bold" }}>
          Status: <code>{status}</code>
        </span>
      </div>

      <div>
        <h3>Streaming output:</h3>
        <pre
          style={{
            backgroundColor: "#f5f5f5",
            padding: "12px",
            borderRadius: "4px",
            maxHeight: "200px",
            overflowY: "auto",
            whiteSpace: "pre-wrap",
          }}
        >
          {output || <em>Waiting for stream...</em>}
        </pre>
      </div>

      <div style={{ marginTop: "24px" }}>
        <h3>Vega chart preview:</h3>
        <div ref={vegaRef} style={{ width: "100%", height: "300px" }} />
        {vegaError && (
          <p style={{ color: "red", fontStyle: "italic" }}>{vegaError}</p>
        )}
      </div>
    </div>
  );
};
7;
export default AIExplore;
