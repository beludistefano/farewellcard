import { Document, Page, View, Text, StyleSheet, Rect } from "@react-pdf/renderer";
import { COLORS, SHEET, SheetBackdrop, Scribble, Stamp } from "./shared";

const SECTIONS = [
  { type: "award", title: "Awards won", color: "#a86a12", soft: "#fff2cc", byline: (n) => `Awarded by ${n}` },
  {
    type: "skill",
    title: "Most valuable skills",
    color: "#0f766e",
    soft: "#d5f5ef",
    byline: (n) => `According to ${n}`,
  },
  { type: "memory", title: "Best memories", color: "#be185d", soft: "#ffe1ee", byline: (n) => `— ${n}` },
];

const PAD = { top: 46, bottom: 44, x: 40 };
const BAND_COLORS = [COLORS.accent, COLORS.gold, "#0f766e", "#be185d"];

const s = StyleSheet.create({
  page: {
    paddingTop: SHEET.y + PAD.top,
    paddingBottom: SHEET.y + PAD.bottom,
    paddingHorizontal: SHEET.x + PAD.x,
    fontFamily: "Courier Prime",
    fontSize: 10,
    color: COLORS.ink,
    backgroundColor: COLORS.bg,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: SHEET.y + 16,
    textAlign: "center",
    fontSize: 8,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: COLORS.muted,
  },

  /* Header */
  head: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  form: {
    fontWeight: 700,
    fontSize: 8.5,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    color: COLORS.accent,
  },
  title: {
    marginTop: 5,
    fontFamily: "Fraunces",
    fontWeight: 700,
    fontSize: 28,
    letterSpacing: -0.5,
  },
  tagline: { marginTop: 5, fontSize: 10.5, fontWeight: 700, color: COLORS.muted },

  /* Meta grid */
  meta: {
    marginTop: 18,
    flexDirection: "row",
    borderWidth: 1.2,
    borderColor: COLORS.ink,
    borderRadius: 8,
  },
  metaCell: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRightWidth: 0.8,
    borderRightColor: COLORS.line,
    borderRightStyle: "dashed",
  },
  label: { fontSize: 7.5, letterSpacing: 1, textTransform: "uppercase", color: COLORS.muted },
  hand: { marginTop: 2, fontFamily: "Caveat", fontWeight: 500, fontSize: 17, color: COLORS.blueInk },

  /* Sections */
  section: { marginTop: 24 },
  badge: {
    alignSelf: "flex-start",
    marginBottom: 12,
    paddingVertical: 5,
    paddingHorizontal: 13,
    borderRadius: 11,
  },
  badgeText: {
    fontWeight: 700,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: "uppercase",
    color: "#ffffff",
  },
  byline: { marginTop: 5, fontSize: 9, color: COLORS.muted },

  awardRow: { flexDirection: "row", marginBottom: 10 },
  awardTile: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: "center",
    borderWidth: 1.2,
    borderStyle: "dashed",
    borderRadius: 10,
  },
  awardValue: {
    fontFamily: "Fraunces",
    fontWeight: 700,
    fontSize: 14,
    lineHeight: 1.2,
    textAlign: "center",
  },

  skillRow: {
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    borderBottomStyle: "dashed",
  },
  skillValue: { fontFamily: "Fraunces", fontWeight: 700, fontSize: 13.5, lineHeight: 1.25 },

  memory: {
    marginBottom: 10,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderLeftWidth: 3.5,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  memoryValue: { fontFamily: "Kalam", fontSize: 12, lineHeight: 1.45 },
  memoryBy: {
    marginTop: 3,
    fontFamily: "Caveat",
    fontWeight: 500,
    fontSize: 16,
    textAlign: "right",
    color: COLORS.blueInk,
  },

  /* Summary */
  summary: {
    marginTop: 28,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 1.2,
    borderColor: COLORS.ink,
    borderRadius: 10,
  },
  summaryTitle: { marginBottom: 6, fontFamily: "Fraunces", fontWeight: 700, fontSize: 22 },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    borderBottomStyle: "dashed",
  },
  summaryValue: { fontWeight: 700, fontSize: 11 },
  highlight: { paddingHorizontal: 3, backgroundColor: "#fbe08a" },
  signoff: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  signLine: {
    marginTop: 2,
    paddingTop: 4,
    width: 170,
    borderTopWidth: 1,
    borderTopColor: COLORS.ink,
    fontSize: 7.5,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
});

/* Colored stripe along the top of the paper */
function TopBand() {
  const start = 18;
  const end = SHEET.width - 18;
  const step = 24;
  const stripes = [];
  for (let x = start, i = 0; x < end; x += step, i++) {
    stripes.push(
      <Rect
        key={x}
        x={x}
        y={14}
        width={Math.min(step, end - x)}
        height={5}
        fill={BAND_COLORS[i % BAND_COLORS.length]}
      />,
    );
  }
  return stripes;
}

function pairs(list) {
  const out = [];
  for (let i = 0; i < list.length; i += 2) out.push(list.slice(i, i + 2));
  return out;
}

function SectionItems({ section, items }) {
  if (section.type === "award") {
    return pairs(items).map((pair, rowIndex) => (
      <View key={rowIndex} wrap={false} style={s.awardRow}>
        {pair.map((item, i) => (
          <View
            key={item.id}
            style={[
              s.awardTile,
              { backgroundColor: section.soft, borderColor: section.color },
              i === 0 && { marginRight: 10 },
            ]}
          >
            <Text style={s.awardValue}>{item.value}</Text>
            <Text style={s.byline}>{section.byline(item.owner)}</Text>
          </View>
        ))}
        {pair.length === 1 && <View style={{ flex: 1 }} />}
      </View>
    ));
  }

  if (section.type === "skill") {
    return items.map((item) => (
      <View key={item.id} wrap={false} style={s.skillRow}>
        <Text style={s.skillValue}>{item.value}</Text>
        <Text style={s.byline}>{section.byline(item.owner)}</Text>
      </View>
    ));
  }

  return items.map((item) => (
    <View
      key={item.id}
      wrap={item.value.length > 900}
      style={[s.memory, { backgroundColor: section.soft, borderLeftColor: section.color }]}
    >
      <Text style={s.memoryValue}>{item.value}</Text>
      <Text style={s.memoryBy}>{section.byline(item.owner)}</Text>
    </View>
  ));
}

export default function ReviewPdf({ entries, name, savedOn }) {
  const items = entries.filter((e) => SECTIONS.some((section) => section.type === e.type));
  const reviewers = new Set(items.map((e) => e.owner.toLowerCase())).size;

  const meta = [
    ["Employee", name || "You"],
    ["Review period", "All of it"],
    ["Reviewed by", `${reviewers} ${reviewers === 1 ? "colleague" : "colleagues"}`],
    ["Date filed", savedOn],
  ];

  return (
    <Document title={`${name ? `${name} - ` : ""}Final Performance Review`} author="The team">
      <Page size="A4" style={s.page}>
        <SheetBackdrop color={COLORS.paper}>
          <TopBand />
        </SheetBackdrop>

        {/* Header */}
        <View style={s.head}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text style={s.form}>Form PR-FINAL · Peer review</Text>
            <Text style={s.title}>Final Performance Review</Text>
            <Text style={s.tagline}>Peer-reviewed. Highly biased. Completely unofficial.</Text>
          </View>
          <Stamp label="Unofficial" color={COLORS.red} rotate={8} />
        </View>

        <View style={s.meta}>
          {meta.map(([label, value], i) => (
            <View key={label} style={[s.metaCell, i === meta.length - 1 && { borderRightWidth: 0 }]}>
              <Text style={s.label}>{label}</Text>
              <Text style={s.hand}>{value}</Text>
            </View>
          ))}
        </View>

        {/* Awards / skills / memories */}
        {SECTIONS.map((section) => {
          const sectionItems = items.filter((e) => e.type === section.type);
          if (sectionItems.length === 0) return null;
          return (
            <View key={section.type} style={s.section}>
              <View style={[s.badge, { backgroundColor: section.color }]} minPresenceAhead={70}>
                <Text style={s.badgeText}>{section.title}</Text>
              </View>
              <SectionItems section={section} items={sectionItems} />
            </View>
          );
        })}

        {/* Closing summary */}
        <View wrap={false} style={s.summary}>
          <Text style={s.summaryTitle}>Review complete.</Text>
          <View style={s.summaryRow}>
            <Text style={s.label}>Overall rating</Text>
            <Text style={[s.summaryValue, s.highlight]}>Exceeds Expectations.</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.label}>Eligible for rehire</Text>
            <Text style={s.summaryValue}>Absolutely.</Text>
          </View>
          <View style={s.summaryRow}>
            <Text style={s.label}>Team's approval of departure</Text>
            <Text style={s.summaryValue}>Pending indefinitely.</Text>
          </View>
          <View style={s.signoff}>
            <View>
              <Scribble width={130} />
              <Text style={s.signLine}>Signed, the whole team</Text>
            </View>
            <Stamp label="Certified Legend" color={COLORS.green} rotate={-8} />
          </View>
        </View>

        <Text
          fixed
          style={s.footer}
          render={({ pageNumber, totalPages }) => `Form PR-FINAL · Page ${pageNumber} of ${totalPages}`}
        />
      </Page>
    </Document>
  );
}
