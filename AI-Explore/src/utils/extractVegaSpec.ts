export function extractVegaSpec(text: string): any | null {
  const jsonBlockMatch = text.match(/```(?:json)?\s*({[\s\S]*?})\s*```/);
  let jsonString = jsonBlockMatch ? jsonBlockMatch[1] : text.trim();

  let lastValidEnd = jsonString.lastIndexOf("}");
  while (lastValidEnd > 0) {
    try {
      const candidate = jsonString.substring(0, lastValidEnd + 1);
      const parsed = JSON.parse(candidate);
      if (parsed.mark && parsed.encoding) {
        return parsed;
      }
    } catch {}
    lastValidEnd = jsonString.lastIndexOf("}", lastValidEnd - 1);
  }

  return null;
}
