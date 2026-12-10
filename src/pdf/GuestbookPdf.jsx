import {
  Document,
  Page,
  View,
  Text,
  Image,
  StyleSheet,
  Svg,
  Path,
  Rect,
  Circle,
  Line,
  Polygon,
  Defs,
  LinearGradient,
  Stop,
} from "@react-pdf/renderer";
import { COLORS, SHEET, HEART_PATH, SheetBackdrop, Heart } from "./shared";
import { getNoteLook } from "../lib/noteLook";
import { DOODLE_PATHS } from "../components/Doodle";

/* ---------- Paper themes (same order as the web guestbook) ---------- */
const THEMES = [
  { page: "#fff3c4", rule: "#f0dfa2" }, // butter
  { page: "#ffe0e6", rule: "#f6c6d1" }, // blush
  { page: "#d9f4e4", rule: "#bbe4cd" }, // mint
  { page: "#dceeff", rule: "#bed7f2" }, // sky
  { page: "#ece4ff", rule: "#d5caf3" }, // lilac
  { page: "#ffe4cf", rule: "#f5ccb0" }, // peach
];
const PATTERNS = ["lined", "dotted", "grid", "lined", "plain"];

/* ---------- Layout constants (points) ---------- */
const PAD = { top: 42, bottom: 52, left: 64, right: 38 };
const CONTENT_W = SHEET.width - PAD.left - PAD.right;
const CONTENT_H = SHEET.height - PAD.top - PAD.bottom;
const PHOTO_W = 162;
const PHOTO_H = 121.5;
const POLAROID_W = PHOTO_W + 14;
const POLAROID_H = PHOTO_H + 7 + 24;
const PHOTO_GAP = 20;
const NOTE_GAP = 26;
const LINE_HEIGHT = 1.35;

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

const s = StyleSheet.create({
  /* Intro / outro */
  coverPage: {
    padding: 56,
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "Inter",
    backgroundColor: COLORS.bg,
  },
  pill: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderWidth: 1.2,
    borderColor: COLORS.goldBright,
    borderRadius: 14,
  },
  pillText: {
    fontFamily: "Courier Prime",
    fontWeight: 700,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: "uppercase",
    color: COLORS.goldBright,
  },
  coverTitle: {
    fontFamily: "Fraunces",
    fontWeight: 700,
    fontSize: 40,
    letterSpacing: -0.8,
    textAlign: "center",
    color: COLORS.onBg,
  },
  coverSub: { marginTop: 10, fontSize: 13, textAlign: "center", color: COLORS.onBgMuted },
  coverMeta: {
    marginTop: 24,
    fontFamily: "Courier Prime",
    fontSize: 9.5,
    letterSpacing: 1.4,
    textTransform: "uppercase",
    color: COLORS.onBgMuted,
  },

  /* Book icon */
  bookLabel: {
    fontFamily: "Courier Prime",
    fontSize: 8,
    letterSpacing: 3,
    textTransform: "uppercase",
    color: "#fff4e2",
  },
  bookTitle: {
    fontFamily: "Fraunces",
    fontWeight: 700,
    fontSize: 24,
    lineHeight: 1.1,
    textAlign: "center",
    color: "#fff4e2",
  },
  bookCount: { fontFamily: "Caveat", fontWeight: 500, fontSize: 16, color: "#ffe3a3" },

  /* Message pages */
  sheetPage: {
    paddingTop: SHEET.y + PAD.top,
    paddingBottom: SHEET.y + PAD.bottom,
    paddingLeft: SHEET.x + PAD.left,
    paddingRight: SHEET.x + PAD.right,
    fontFamily: "Inter",
    backgroundColor: COLORS.bg,
  },
  pageNumber: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: SHEET.y + 18,
    textAlign: "center",
    fontFamily: "Courier Prime",
    fontSize: 9,
    color: "#7a7465",
  },
  note: { marginBottom: NOTE_GAP, alignItems: "flex-start" },
  noteBody: { flex: 1 },
  noteSign: { marginTop: 6, flexDirection: "row", justifyContent: "flex-end", alignItems: "center" },
  polaroid: {
    width: POLAROID_W,
    paddingTop: 7,
    paddingHorizontal: 7,
    paddingBottom: 24,
    backgroundColor: "#ffffff",
    borderWidth: 0.6,
    borderColor: "#d9d2c3",
  },
  tape: {
    position: "absolute",
    top: -8,
    left: (POLAROID_W - 64) / 2,
    width: 64,
    height: 16,
    backgroundColor: "#ffe9a8",
    opacity: 0.9,
    transform: "rotate(-4deg)",
  },

  /* Outro */
  outroTitle: {
    marginTop: 18,
    fontFamily: "Caveat",
    fontWeight: 700,
    fontSize: 46,
    textAlign: "center",
    color: COLORS.onBg,
  },
  outroText: {
    marginTop: 10,
    maxWidth: 360,
    fontSize: 12.5,
    lineHeight: 1.55,
    textAlign: "center",
    color: COLORS.onBgMuted,
  },
  outroCard: {
    marginTop: 34,
    width: 300,
    paddingVertical: 22,
    paddingHorizontal: 26,
    backgroundColor: "#fffaf0",
    borderRadius: 6,
    transform: "rotate(-2deg)",
  },
  outroCardText: {
    fontFamily: "Caveat",
    fontWeight: 500,
    fontSize: 23,
    lineHeight: 1.3,
    color: COLORS.blueInk,
  },
  donePill: {
    marginTop: 40,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: COLORS.greenSoft,
    borderRadius: 16,
  },
  donePillText: { marginLeft: 7, fontWeight: 600, fontSize: 10.5, color: COLORS.green },
});

/* ---------- Landing-page guestbook icon, redrawn for the PDF ---------- */
const BOOK_W = 224;
const BOOK_H = 300;

function BookIcon({ count }) {
  const boxW = BOOK_W + 14;
  const boxH = BOOK_H + 32;
  return (
    <View style={{ width: boxW, height: boxH, marginTop: 30, marginBottom: 26 }}>
      <Svg width={boxW} height={boxH} viewBox={`0 0 ${boxW} ${boxH}`} style={{ position: "absolute", top: 0, left: 0 }}>
        <Defs>
          <LinearGradient id="bookCover">
            <Stop offset="0%" stopColor="#ef6a3c" />
            <Stop offset="55%" stopColor="#d6336c" />
            <Stop offset="100%" stopColor="#9c2b6f" />
          </LinearGradient>
        </Defs>

        {/* Ribbon bookmark */}
        <Polygon
          points={`${BOOK_W - 62},${BOOK_H - 8} ${BOOK_W - 46},${BOOK_H - 8} ${BOOK_W - 46},${BOOK_H + 30} ${BOOK_W - 54},${BOOK_H + 21} ${BOOK_W - 62},${BOOK_H + 30}`}
          fill={COLORS.gold}
        />

        {/* Page block peeking out on the right */}
        <Rect x={8} y={6} width={BOOK_W + 3} height={BOOK_H - 12} rx={7} fill="#fffaf0" />
        <Line x1={BOOK_W + 3.5} y1={10} x2={BOOK_W + 3.5} y2={BOOK_H - 10} stroke="#e0d5c0" strokeWidth={0.7} />
        <Line x1={BOOK_W + 7} y1={10} x2={BOOK_W + 7} y2={BOOK_H - 10} stroke="#e0d5c0" strokeWidth={0.7} />

        {/* Cover + spine */}
        <Rect x={0} y={0} width={BOOK_W} height={BOOK_H} rx={9} fill="url('#bookCover')" />
        <Rect x={0} y={0} width={17} height={BOOK_H} rx={6} fill="#000000" fillOpacity={0.16} />

        {/* Gold frame */}
        <Rect
          x={28}
          y={14}
          width={BOOK_W - 42}
          height={BOOK_H - 28}
          rx={6}
          stroke="#ffe7aa"
          strokeWidth={1.5}
          strokeOpacity={0.8}
          fill="none"
        />
        <Rect
          x={33}
          y={19}
          width={BOOK_W - 52}
          height={BOOK_H - 38}
          rx={4}
          stroke="#ffe7aa"
          strokeWidth={0.6}
          strokeOpacity={0.5}
          fill="none"
        />
      </Svg>

      <View
        style={{
          position: "absolute",
          top: 14,
          left: 28,
          width: BOOK_W - 42,
          height: BOOK_H - 28,
          padding: 14,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={s.bookLabel}>Guestbook</Text>
        <View style={{ marginVertical: 12 }}>
          <Svg width={44} height={44} viewBox="0 0 24 24">
            <Path d={HEART_PATH} fill="#ffd37a" />
          </Svg>
        </View>
        <Text style={s.bookTitle}>Read your{"\n"}messages</Text>
        <Text style={[s.bookCount, { marginTop: 10 }]}>{plural(count, "note")} inside</Text>
      </View>
    </View>
  );
}

/* ---------- Paper pattern + binder holes ---------- */
function PaperPattern({ pattern, rule }) {
  const { width, height } = SHEET;
  const marks = [];

  if (pattern === "lined") {
    for (let y = 46; y < height - 24; y += 26) {
      marks.push(<Line key={`l${y}`} x1={44} y1={y} x2={width - 18} y2={y} stroke={rule} strokeWidth={0.8} />);
    }
  }

  if (pattern === "grid") {
    for (let y = 22; y < height - 14; y += 22) {
      marks.push(<Line key={`gh${y}`} x1={0} y1={y} x2={width} y2={y} stroke={rule} strokeWidth={0.6} />);
    }
    for (let x = 22; x < width - 14; x += 22) {
      marks.push(<Line key={`gv${x}`} x1={x} y1={0} x2={x} y2={height} stroke={rule} strokeWidth={0.6} />);
    }
  }

  if (pattern === "dotted") {
    // A round-capped dashed line with near-zero dashes draws a row of dots.
    for (let y = 24; y < height - 14; y += 22) {
      marks.push(
        <Line
          key={`d${y}`}
          x1={46}
          y1={y}
          x2={width - 16}
          y2={y}
          stroke={rule}
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeDasharray="0.1 21.9"
        />,
      );
    }
  }

  // Binder holes show the navy "desk" through the paper
  for (let y = 46; y < height - 30; y += 46) {
    marks.push(<Circle key={`h${y}`} cx={24} cy={y} r={7.5} fill={COLORS.bg} />);
  }

  return marks;
}

/* ---------- One signed message ---------- */
function Note({ entry, image }) {
  const look = getNoteLook(entry);
  const fontSize = look.hand.pdfSize;
  const text = {
    fontFamily: look.hand.name,
    fontSize,
    lineHeight: LINE_HEIGHT,
    color: look.ink,
  };
  const photoOnLeft = look.tilt >= 0;

  return (
    <View
      // Notes never split across pages (unless a message is extremely long)
      wrap={entry.value.length > 1400}
      style={[s.note, { flexDirection: image && !photoOnLeft ? "row-reverse" : "row" }]}
    >
      {image && (
        <View
          style={[
            s.polaroid,
            { transform: `rotate(${look.tilt.toFixed(1)}deg)` },
            photoOnLeft ? { marginRight: PHOTO_GAP } : { marginLeft: PHOTO_GAP },
          ]}
        >
          <Image src={image} style={{ width: PHOTO_W, height: PHOTO_H }} />
          <View style={s.tape} />
        </View>
      )}

      <View style={s.noteBody}>
        <Text style={text}>{entry.value}</Text>
        <View style={s.noteSign}>
          <Text style={[text, { fontSize: fontSize * 1.15 }]}>— {entry.owner}</Text>
          {look.doodle && (
            <Svg width={fontSize} height={fontSize} viewBox="0 0 24 24" style={{ marginLeft: 5 }}>
              <Path
                d={DOODLE_PATHS[look.doodle]}
                stroke={look.ink}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </Svg>
          )}
        </View>
      </View>
    </View>
  );
}

/* ---------- Decide which notes go on which sheet ---------- */
function estimateHeight(entry, hasImage) {
  const size = getNoteLook(entry).hand.pdfSize;
  const width = hasImage ? CONTENT_W - POLAROID_W - PHOTO_GAP : CONTENT_W;
  const charsPerLine = Math.max(12, Math.floor(width / (size * 0.52))); // deliberately cautious
  const lines = entry.value
    .split("\n")
    .reduce((sum, paragraph) => sum + Math.max(1, Math.ceil(paragraph.length / charsPerLine)), 0);
  const textHeight = lines * size * LINE_HEIGHT + size * 1.15 * LINE_HEIGHT + 6;
  return Math.max(textHeight, hasImage ? POLAROID_H + 8 : 0) + NOTE_GAP;
}

/**
 * Greedy pagination so each sheet can have its own color.
 * If an estimate is off, the extra notes simply flow onto another
 * sheet of the same color. Nothing is ever cut off.
 */
function paginate(messages, images) {
  const limit = CONTENT_H * 0.94;
  const pages = [];
  let current = [];
  let used = 0;

  messages.forEach((entry) => {
    const height = estimateHeight(entry, Boolean(images[entry.id]));
    if (current.length > 0 && used + height > limit) {
      pages.push(current);
      current = [];
      used = 0;
    }
    current.push(entry);
    used += height;
  });
  if (current.length > 0) pages.push(current);
  return pages;
}

/* ---------- Document ---------- */
export default function GuestbookPdf({ messages, images, name, savedOn }) {
  const pages = paginate(messages, images);
  const signers = new Set(messages.map((m) => m.owner.toLowerCase())).size;
  const title = name ? `${name}'s guestbook` : "Your guestbook";

  return (
    <Document title={title} author="The team">
      {/* Intro */}
      <Page size="A4" style={s.coverPage}>
        <View style={s.pill}>
          <Text style={s.pillText}>{name ? `Farewell, ${name}` : "Farewell"}</Text>
        </View>
        <BookIcon count={messages.length} />
        <Text style={s.coverTitle}>{title}</Text>
        <Text style={s.coverSub}>
          {plural(messages.length, "message")} from {plural(signers, "colleague")} who will miss you.
        </Text>
        <Text style={s.coverMeta}>Signed with love · Saved {savedOn}</Text>
      </Page>

      {/* Message sheets */}
      {pages.map((page, index) => {
        const theme = THEMES[index % THEMES.length];
        const pattern = PATTERNS[index % PATTERNS.length];
        return (
          <Page key={index} size="A4" style={s.sheetPage}>
            <SheetBackdrop color={theme.page}>
              <PaperPattern pattern={pattern} rule={theme.rule} />
            </SheetBackdrop>

            {page.map((entry) => (
              <Note key={entry.id} entry={entry} image={images[entry.id]} />
            ))}

            <Text fixed style={s.pageNumber} render={({ pageNumber }) => `— ${pageNumber - 1} —`} />
          </Page>
        );
      })}

      {/* Outro */}
      <Page size="A4" style={s.coverPage}>
        <Heart size={46} />
        <Text style={s.outroTitle}>The end… for now.</Text>
        <Text style={s.outroText}>
          Every note in this book was written by someone who is going to miss you. Keep it somewhere safe, and reread it
          whenever you need a reminder.
        </Text>

        <View style={s.outroCard}>
          <Text style={s.outroCardText}>Miss you already!</Text>
          <Text style={s.outroCardText}>Don't be a stranger.</Text>
          <Text style={[s.outroCardText, { marginTop: 8, textAlign: "right" }]}>— the team</Text>
        </View>

        <View style={s.donePill}>
          <Svg width={11} height={11} viewBox="0 0 24 24">
            <Path
              d="M4 12.5l5 5L20 6.5"
              stroke={COLORS.green}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </Svg>
          <Text style={s.donePillText}>All items complete. You may now log off. (But please don't.)</Text>
        </View>
      </Page>
    </Document>
  );
}
