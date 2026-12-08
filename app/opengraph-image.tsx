import { ImageResponse } from "next/og";

export const alt = "KILA | Perhiasan perak 925 minimalis";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0a0a0a",
          color: "#f5f5f0",
          padding: "64px",
        }}
      >
        <div
          style={{
            fontSize: 96,
            fontFamily: "Georgia, serif",
            letterSpacing: "0.22em",
            color: "#f5f5f0",
          }}
        >
          KILA
        </div>
        <div
          style={{
            width: 120,
            height: 2,
            backgroundColor: "#c9a96e",
            marginTop: 28,
            marginBottom: 28,
          }}
        />
        <div
          style={{
            fontSize: 28,
            fontFamily: "sans-serif",
            letterSpacing: "0.08em",
            color: "#a3a3a0",
          }}
        >
          Perhiasan perak 925 minimalis
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
