import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default async function Icon() {
  const mascote = await readFile(join(process.cwd(), "public/mascote.png"), "base64");
  return new ImageResponse(
    <div style={{ ...size, display: "flex", backgroundColor: "white", borderRadius: 18 }}>
      <img alt="" src={`data:image/png;base64,${mascote}`} width={116} height={116}
        style={{ position: "absolute", left: -10, top: -9 }} />
    </div>,
    size,
  );
}
