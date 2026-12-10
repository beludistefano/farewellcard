import { View, Text, Svg, Path } from "@react-pdf/renderer";

/* A4 in PDF points */
export const PAGE = { width: 595.28, height: 841.89 };

export const COLORS = {
  bg: "#12224a",
  bgDeep: "#0a1430",
  onBg: "#f7f1e3",
  onBgMuted: "#b7c2de",
  paper: "#fffdf7",
  ink: "#1e2430",
  muted: "#5d6573",
  line: "#d9d3c5",
  accent: "#e4572e",
  gold: "#f2b705",
  goldBright: "#ffd166",
  green: "#1f8a5b",
  greenSoft: "#e3f5eb",
  red: "#c8372d",
  blueInk: "#1d3b8f",
};

/* The paper sheet that sits on the navy page */
export const SHEET = {
  x: 26,
  y: 26,
  width: PAGE.width - 52,
  height: PAGE.height - 52,
  radius: 14,
};

export const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

const SCRIBBLE_PATH =
  "M4 34 C 14 8, 22 8, 20 30 S 34 40, 40 18 S 52 6, 54 26 S 66 38, 74 20 C 80 10, 86 30, 96 24 S 120 14, 150 22";

/**
 * Paper sheet with a hard offset shadow. `fixed` makes it repeat on every
 * PDF page that the content flows onto. Children are SVG shapes drawn on the paper.
 */
export function SheetBackdrop({ color, children }) {
  return (
    <View fixed style={{ position: "absolute", top: 0, left: 0, width: PAGE.width, height: PAGE.height }}>
      <View
        style={{
          position: "absolute",
          top: SHEET.y + 6,
          left: SHEET.x + 6,
          width: SHEET.width,
          height: SHEET.height,
          borderRadius: SHEET.radius,
          backgroundColor: COLORS.bgDeep,
        }}
      />
      <View
        style={{
          position: "absolute",
          top: SHEET.y,
          left: SHEET.x,
          width: SHEET.width,
          height: SHEET.height,
          borderRadius: SHEET.radius,
          backgroundColor: color,
        }}
      >
        {children && (
          <Svg width={SHEET.width} height={SHEET.height} viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}>
            {children}
          </Svg>
        )}
      </View>
    </View>
  );
}

export function Heart({ size = 24, color = COLORS.goldBright }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={HEART_PATH} fill={color} />
    </Svg>
  );
}

export function Scribble({ width = 130, color = COLORS.blueInk }) {
  return (
    <Svg width={width} height={(width * 44) / 160} viewBox="0 0 160 44">
      <Path d={SCRIBBLE_PATH} stroke={color} strokeWidth={2.5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function Stamp({ label, color, rotate = -8 }) {
  return (
    <View
      style={{
        transform: `rotate(${rotate}deg)`,
        padding: 2,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 6,
      }}
    >
      <View
        style={{
          paddingVertical: 4,
          paddingHorizontal: 10,
          borderWidth: 0.8,
          borderColor: color,
          borderRadius: 4,
        }}
      >
        <Text
          style={{
            fontFamily: "Courier Prime",
            fontWeight: 700,
            fontSize: 11,
            letterSpacing: 2,
            textTransform: "uppercase",
            color,
          }}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}
