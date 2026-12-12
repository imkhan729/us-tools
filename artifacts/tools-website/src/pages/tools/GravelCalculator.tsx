import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Mountain, Ruler, Box, Leaf, Layers,
} from "lucide-react";

// ── Calculator Logic ──
// Typical loose densities. Actual weight varies with moisture, stone size, and
// compaction, so these are planning estimates — confirm with your supplier.
const GRAVEL_TYPES = [
  { value: "pea", label: "Pea gravel — 2,800 lb/cu yd", densityLbPerCuYd: 2800 },
  { value: "crushed", label: "Crushed stone (¾ in) — 2,700 lb/cu yd", densityLbPerCuYd: 2700 },
  { value: "river", label: "River rock — 2,600 lb/cu yd", densityLbPerCuYd: 2600 },
  { value: "dg", label: "Decomposed granite — 3,000 lb/cu yd", densityLbPerCuYd: 3000 },
  { value: "general", label: "General gravel — 2,800 lb/cu yd", densityLbPerCuYd: 2800 },
] as const;

type GravelType = (typeof GRAVEL_TYPES)[number]["value"];

function useGravelCalc() {
  const [lengthFt, setLengthFt] = useState("");
  const [widthFt, setWidthFt] = useState("");
  const [depthIn, setDepthIn] = useState("");
  const [gravelType, setGravelType] = useState<GravelType>("crushed");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() => {
    const positive = (v: string, label: string) =>
      v.trim() !== "" && (!Number.isFinite(Number(v)) || Number(v) <= 0)
        ? `${label} must be greater than 0.`
        : "";
    const e = positive(lengthFt, "Length") || positive(widthFt, "Width") || positive(depthIn, "Depth");
    if (e) return e;
    if (wastePct.trim() === "") return "Enter a waste / compaction percentage, or 0 for no extra.";
    if (!Number.isFinite(Number(wastePct)) || Number(wastePct) < 0 || Number(wastePct) > 100)
      return "Waste must be between 0% and 100%.";
    return "";
  }, [lengthFt, widthFt, depthIn, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const length = parseFloat(lengthFt);
    const width = parseFloat(widthFt);
    const depth = parseFloat(depthIn);
    const waste = parseFloat(wastePct);
    if (![length, width, depth, waste].every(Number.isFinite) || length <= 0 || width <= 0 || depth <= 0) return null;

    const type = GRAVEL_TYPES.find(t => t.value === gravelType) ?? GRAVEL_TYPES[1];
    const cubicFeet = length * width * (depth / 12) * (1 + waste / 100);
    if (!Number.isFinite(cubicFeet) || cubicFeet <= 0) return null;
    const cubicYards = cubicFeet / 27;
    const pounds = cubicYards * type.densityLbPerCuYd;
    return {
      area: length * width,
      cubicFeet,
      cubicYards,
      pounds,
      tons: pounds / 2000,
      densityLbPerCuYd: type.densityLbPerCuYd,
      waste,
    };
  }, [lengthFt, widthFt, depthIn, gravelType, wastePct, error]);

  return {
    lengthFt, setLengthFt, widthFt, setWidthFt, depthIn, setDepthIn,
    gravelType, setGravelType, wastePct, setWastePct, result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result }: { result: { cubicFeet: number; cubicYards: number; tons: number; densityLbPerCuYd: number; waste: number } | null }) {
  if (!result) return null;
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const message = `You need approximately ${fmt(result.cubicYards)} cubic yards (${fmt(result.cubicFeet)} cu ft) of gravel, weighing about ${fmt(result.tons)} tons at ${result.densityLbPerCuYd.toLocaleString()} lb per cubic yard${result.waste > 0 ? `, including ${result.waste}% extra for compaction and spillage` : ""}. Suppliers sell by the ton or the cubic yard — confirm the density they use, since wet or compacted gravel weighs more.`;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20"
    >
      <div className="flex gap-2 items-start">
        <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
        <p className="text-sm text-foreground/80 leading-relaxed">{message}</p>
      </div>
    </motion.div>
  );
}

// ── FAQ Item Component ──
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/40 transition-colors">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between gap-4 p-5 text-left"
      >
        <span className="text-base font-bold text-foreground leading-snug">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0 text-primary">
          <ChevronDown className="w-5 h-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Related Tools ──
const RELATED_TOOLS = [
  { title: "Mulch Calculator", path: "/construction/mulch-calculator", icon: <Leaf className="w-5 h-5" />, color: 130 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 25 },
  { title: "Fence Post Concrete Calculator", path: "/construction/fence-post-concrete-calculator", icon: <Ruler className="w-5 h-5" />, color: 152 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Layers className="w-5 h-5" />, color: 265 },
];

// ── Main Component ──
export default function GravelCalculator() {
  const calc = useGravelCalc();
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };

  const fmt = (n: number | null) => {
    if (n === null || !Number.isFinite(n)) return "--";
    return n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  };

  return (
    <Layout>
      <SEO
        title="Gravel Calculator - How Much Gravel Do I Need? | Cubic Yards & Tons"
        description="Free online gravel calculator. Enter length, width, and depth plus gravel type to get cubic yards, cubic feet, and tons needed for driveways, paths, and bases, with an adjustable compaction allowance. Instant, no signup."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Gravel Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-stone-500/10 text-stone-600 dark:text-stone-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Mountain className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Gravel Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Calculate how much gravel you need for a driveway, path, patio base, or drainage bed — in cubic yards and tons, using the density of the gravel type you pick. Free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your dimensions below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 30 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Gravel Volume &amp; Weight Calculator</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Length (feet)</label>
                    <input type="number" min="0" step="any" placeholder="20" className="tool-calc-input w-full" value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Width (feet)</label>
                    <input type="number" min="0" step="any" placeholder="10" className="tool-calc-input w-full" value={calc.widthFt} onChange={e => calc.setWidthFt(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Depth (inches)</label>
                    <input type="number" min="0" step="any" placeholder="4" className="tool-calc-input w-full" value={calc.depthIn} onChange={e => calc.setDepthIn(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">Typical: 2 in paths, 4 in driveways and bases.</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Extra / Compaction (%)</label>
                    <input type="number" min="0" max="100" step="any" placeholder="10" className="tool-calc-input w-full" value={calc.wastePct} onChange={e => calc.setWastePct(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">10% covers compaction and spillage. Enter 0 for none.</p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Gravel Type (density used)</label>
                    <select
                      className="tool-calc-input w-full"
                      value={calc.gravelType}
                      onChange={e => calc.setGravelType(e.target.value as GravelType)}
                    >
                      {GRAVEL_TYPES.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    <p className="text-xs text-muted-foreground mt-1.5">Densities are typical loose weights. Wet or compacted gravel weighs more — confirm with your supplier.</p>
                  </div>
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Yards</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {calc.result ? fmt(calc.result.cubicYards) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Tons</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {calc.result ? fmt(calc.result.tons) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Feet</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {calc.result ? fmt(calc.result.cubicFeet) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Pounds</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? Math.round(calc.result.pounds).toLocaleString("en-US") : "--"}
                    </div>
                  </div>
                </div>

                <ResultInsight result={calc.result} />
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-stone-500/10 text-stone-600 dark:text-stone-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Enter Dimensions</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Length and width in feet, depth in inches. For an L-shaped or irregular area, split it into rectangles, run each one, and add the cubic yards together.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Volume Calculation</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Cubic feet = L × W × (depth in ÷ 12) × (1 + waste %)</code>, and cubic yards = cubic feet ÷ 27. The default 10% extra covers compaction — gravel settles noticeably once driven or walked on.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Weight From Density</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Tons = cubic yards × density (lb/cu yd) ÷ 2,000</code>. Densities used: pea gravel and general gravel 2,800 lb/cu yd, crushed stone 2,700, river rock 2,600, decomposed granite 3,000. These are typical loose weights — your supplier's figure wins.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-stone-500/5 border border-stone-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-4 h-4 text-stone-500" />
                    <h4 className="font-bold text-foreground text-sm">Gravel Driveway</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 20 ft × 10 ft driveway at 4 inches of crushed stone with 10% extra needs <strong className="text-foreground">2.72 cubic yards</strong>, about <strong className="text-foreground">3.67 tons</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Ruler className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">Garden Path</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 30 ft × 3 ft pea gravel path at 2 inches with 10% extra needs <strong className="text-foreground">0.61 cubic yards</strong>, about <strong className="text-foreground">0.86 tons</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Box className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Patio Base</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 12 ft × 12 ft crushed stone base at 4 inches with 10% extra needs <strong className="text-foreground">1.96 cubic yards</strong>, about <strong className="text-foreground">2.64 tons</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Mountain className="w-4 h-4 text-amber-500" />
                    <h4 className="font-bold text-foreground text-sm">Coverage Rule of Thumb</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">One cubic yard covers about <strong className="text-foreground">81 sq ft at 4 inches</strong> deep or 162 sq ft at 2 inches — before compaction allowance.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant gravel volume and weight as you type" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Density stated for every gravel type" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "Adjustable compaction allowance" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Cubic yards, tons, cubic feet, and pounds" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="text-primary">{item.icon}</div>
                    <span className="text-sm font-medium text-foreground">{item.text}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* ── 9. SEO CONTENT ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Much Gravel Do I Need?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Gravel suppliers in the US sell by the ton, by the cubic yard, or both — and the two only match up if you know the density of the stone you are buying. This free gravel calculator works out your volume from length, width, and depth, then converts it to tons using a stated density for pea gravel, crushed stone, river rock, decomposed granite, or general gravel, so you can order in whichever unit your supplier uses.
                </p>
                <p>
                  The volume math is the same as any slab: length × width × depth. A 10 ft × 10 ft area at 3 inches deep is 25 cubic feet, or about 0.93 cubic yards. At 2,800 lb per cubic yard that is roughly 1.30 tons of pea gravel. Because gravel compacts under traffic and beds are never perfectly level, adding about 10% extra is standard practice and is built into this calculator by default.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Choosing Depth and Gravel Type</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Paths and decorative areas: about 2 inches of pea gravel or river rock",
                    "Driveways: 3–4 inches of crushed stone, which locks together better than round pea gravel",
                    "Paver and patio bases: about 4 inches of crushed stone, compacted in layers",
                    "Drainage beds and French drains: washed stone with few fines so water can flow",
                    "Always confirm density and minimum delivery with your supplier — wet stone weighs more than the dry estimates used here",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* ── 10. FAQ ── */}
            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem
                  q="How do I calculate how much gravel I need?"
                  a="Multiply length × width (feet) × depth (feet, so inches ÷ 12) to get cubic feet, divide by 27 for cubic yards, then multiply cubic yards by the gravel's density in lb per cubic yard and divide by 2,000 for tons. Add about 10% for compaction. This calculator does every step for you."
                />
                <FaqItem
                  q="How many tons are in a cubic yard of gravel?"
                  a="It depends on the type: about 1.40 tons for pea gravel or general gravel (2,800 lb/cu yd), 1.35 tons for crushed stone (2,700), 1.30 tons for river rock (2,600), and 1.50 tons for decomposed granite (3,000). Moisture and compaction shift these figures, so confirm with your supplier."
                />
                <FaqItem
                  q="How much area does a ton of gravel cover?"
                  a="At 2 inches deep, one ton of pea gravel covers roughly 115 sq ft; at 4 inches, about 58 sq ft. Deeper coverage eats material fast, which is why an accurate depth measurement matters."
                />
                <FaqItem
                  q="What depth of gravel do I need for a driveway?"
                  a="Typically 3–4 inches of crushed stone over a prepared base, compacted well. Paths need about 2 inches. For a full new driveway build, layers of larger base stone under a finer top layer last longest — ask your supplier what is standard in your area."
                />
                <FaqItem
                  q="Why add a compaction / waste percentage?"
                  a="Loose gravel settles and compacts underfoot and under tires, low spots take extra stone, and some always spills during delivery and spreading. A 10% allowance is a common planning figure; set it to 0 if your supplier already builds in overage."
                />
                <FaqItem
                  q="Is this gravel calculator free to use?"
                  a="100% free with no ads, no signup, and no data collection. It runs entirely in your browser — your project details never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including mulch, concrete, and fence post calculators, length converters, and more — all free, all instant.
                </p>
                <Link
                  href="/"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform"
                >
                  Explore All Tools <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </div>

          {/* ── RIGHT SIDEBAR ── */}
          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">

              {/* ── 8. RELATED TOOLS ── */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3>
                <div className="space-y-2">
                  {RELATED_TOOLS.map((tool) => (
                    <Link
                      key={tool.path}
                      href={tool.path}
                      className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all"
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}
                      >
                        {tool.icon}
                      </div>
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">
                        {tool.title}
                      </span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Share Card */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3>
                <p className="text-sm text-muted-foreground mb-4">Help others work out how much gravel they need.</p>
                <button
                  onClick={copyLink}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform"
                >
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
              </div>

              {/* Quick Links */}
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">On This Page</h3>
                <div className="space-y-1.5">
                  {["Calculator", "How It Works", "Examples", "Benefits", "FAQ"].map((label) => (
                    <a
                      key={label}
                      href={`#${label.toLowerCase().replace(/\s/g, "-")}`}
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary font-medium py-1 transition-colors"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/30" />
                      {label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
