import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Leaf, Trees, Ruler, Box, Percent,
} from "lucide-react";

// ── Calculator Logic ──
type AreaMode = "dimensions" | "area";

function useMulchCalc() {
  const [mode, setMode] = useState<AreaMode>("dimensions");
  const [lengthFt, setLengthFt] = useState("");
  const [widthFt, setWidthFt] = useState("");
  const [areaSqFt, setAreaSqFt] = useState("");
  const [depthIn, setDepthIn] = useState("");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() => {
    const positive = (v: string, label: string) =>
      v.trim() !== "" && (!Number.isFinite(Number(v)) || Number(v) <= 0)
        ? `${label} must be greater than 0.`
        : "";
    if (mode === "dimensions") {
      const e = positive(lengthFt, "Length") || positive(widthFt, "Width");
      if (e) return e;
    } else {
      const e = positive(areaSqFt, "Area");
      if (e) return e;
    }
    const depthError = positive(depthIn, "Depth");
    if (depthError) return depthError;
    if (wastePct.trim() === "") return "Enter a waste percentage, or 0 for no extra.";
    if (!Number.isFinite(Number(wastePct)) || Number(wastePct) < 0 || Number(wastePct) > 100)
      return "Waste must be between 0% and 100%.";
    return "";
  }, [mode, lengthFt, widthFt, areaSqFt, depthIn, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const area = mode === "dimensions"
      ? parseFloat(lengthFt) * parseFloat(widthFt)
      : parseFloat(areaSqFt);
    const depth = parseFloat(depthIn);
    const waste = parseFloat(wastePct);
    if (!Number.isFinite(area) || !Number.isFinite(depth) || !Number.isFinite(waste) || area <= 0 || depth <= 0) return null;

    const cubicFeet = area * (depth / 12) * (1 + waste / 100);
    if (!Number.isFinite(cubicFeet) || cubicFeet <= 0) return null;
    return {
      area,
      cubicFeet,
      cubicYards: cubicFeet / 27,
      bags2CuFt: Math.ceil(cubicFeet / 2),
      waste,
    };
  }, [mode, lengthFt, widthFt, areaSqFt, depthIn, wastePct, error]);

  return {
    mode, setMode, lengthFt, setLengthFt, widthFt, setWidthFt,
    areaSqFt, setAreaSqFt, depthIn, setDepthIn, wastePct, setWastePct,
    result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result }: { result: { area: number; cubicFeet: number; cubicYards: number; bags2CuFt: number; waste: number } | null }) {
  if (!result) return null;
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const message = `You need approximately ${fmt(result.cubicYards)} cubic yards (${fmt(result.cubicFeet)} cu ft) of mulch${result.waste > 0 ? ` including ${result.waste}% extra for settling and uneven beds` : ""}. That's about ${result.bags2CuFt} standard 2 cu ft bags. Bulk mulch by the cubic yard is usually cheaper once you need more than about 1 cubic yard.`;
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
  { title: "Gravel Calculator", path: "/construction/gravel-calculator", icon: <Box className="w-5 h-5" />, color: 25 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
  { title: "Fence Post Concrete Calculator", path: "/construction/fence-post-concrete-calculator", icon: <Ruler className="w-5 h-5" />, color: 152 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Percent className="w-5 h-5" />, color: 265 },
];

// ── Main Component ──
export default function MulchCalculator() {
  const calc = useMulchCalc();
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
        title="Mulch Calculator - How Much Mulch Do I Need? | Cubic Yards & Bags"
        description="Free online mulch calculator. Enter bed length and width (or square feet) and mulch depth in inches to get cubic yards, cubic feet, and the number of 2 cu ft bags needed, with an adjustable waste allowance. Instant, no signup."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Mulch Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Leaf className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Mulch Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Work out exactly how much mulch your beds need. Get the volume in cubic yards and cubic feet, plus the number of standard 2 cu ft bags — free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your bed size and depth below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 130 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Mulch Volume Calculator</h3>
                </div>

                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Bed Size</label>
                  <div className="flex rounded-lg overflow-hidden border border-border">
                    <button
                      onClick={() => calc.setMode("dimensions")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "dimensions" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Length × Width (ft)
                    </button>
                    <button
                      onClick={() => calc.setMode("area")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "area" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Area (sq ft)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {calc.mode === "dimensions" ? (
                    <>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Length (feet)</label>
                        <input type="number" min="0" step="any" placeholder="20" className="tool-calc-input w-full" value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Width (feet)</label>
                        <input type="number" min="0" step="any" placeholder="10" className="tool-calc-input w-full" value={calc.widthFt} onChange={e => calc.setWidthFt(e.target.value)} />
                      </div>
                    </>
                  ) : (
                    <div className="sm:col-span-2">
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Total Area (square feet)</label>
                      <input type="number" min="0" step="any" placeholder="200" className="tool-calc-input w-full" value={calc.areaSqFt} onChange={e => calc.setAreaSqFt(e.target.value)} />
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Mulch Depth (inches)</label>
                    <input type="number" min="0" step="any" placeholder="3" className="tool-calc-input w-full" value={calc.depthIn} onChange={e => calc.setDepthIn(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">2–3 inches suits most beds; keep mulch off trunks and stems.</p>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Extra / Waste (%)</label>
                    <input type="number" min="0" max="100" step="any" placeholder="10" className="tool-calc-input w-full" value={calc.wastePct} onChange={e => calc.setWastePct(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">10% covers settling and uneven beds. Enter 0 for none.</p>
                  </div>
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Area (sq ft)</div>
                    <div className="text-lg font-black text-green-600 dark:text-green-400">
                      {calc.result ? fmt(calc.result.area) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Yards</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {calc.result ? fmt(calc.result.cubicYards) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Feet</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {calc.result ? fmt(calc.result.cubicFeet) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">2 cu ft Bags</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? calc.result.bags2CuFt.toLocaleString() : "--"}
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
                  <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Measure the Bed</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Enter length × width in feet, or switch to area mode and enter the total square feet directly — handy when you have several beds or an irregular shape. Add the areas together for one combined order.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Volume Calculation</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Cubic feet = area (sq ft) × depth (in) ÷ 12 × (1 + waste %)</code>, and cubic yards = cubic feet ÷ 27. The default 10% extra accounts for settling, spillage, and low spots.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Bags vs. Bulk</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Bag count assumes the standard 2 cu ft bag, rounded up: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">bags = cubic feet ÷ 2</code>. One cubic yard of bulk mulch equals 13.5 of those bags, so bulk delivery usually wins above about a yard.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Trees className="w-4 h-4 text-green-500" />
                    <h4 className="font-bold text-foreground text-sm">Front Flower Bed</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 20 ft × 10 ft bed at 3 inches deep with 10% extra needs <strong className="text-foreground">2.04 cubic yards</strong> (55 cu ft), or <strong className="text-foreground">28 bags</strong> of 2 cu ft mulch.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Leaf className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">Tree Ring Refresh</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Topping up 100 sq ft of tree rings at 2 inches (no extra) takes <strong className="text-foreground">0.62 cubic yards</strong>, or <strong className="text-foreground">9 bags</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Box className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Vegetable Garden Paths</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 12 ft × 8 ft area at 4 inches with 10% extra needs <strong className="text-foreground">1.30 cubic yards</strong> (35.2 cu ft), or <strong className="text-foreground">18 bags</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Ruler className="w-4 h-4 text-amber-500" />
                    <h4 className="font-bold text-foreground text-sm">Coverage Rule of Thumb</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">One cubic yard covers about <strong className="text-foreground">108 sq ft at 3 inches</strong> deep, or 162 sq ft at 2 inches — before any waste allowance.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant mulch volume as you type" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Length × width or direct square feet" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "Adjustable waste / settling allowance" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Cubic yards, cubic feet, and bag count" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Much Mulch Do I Need?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Mulch is sold two ways in the US: by the bag (most commonly 2 cubic feet) at garden centers, and in bulk by the cubic yard from landscape suppliers. Ordering too little means a second trip mid-job; ordering too much leaves you with a pile to store or spread somewhere it is not needed. This free mulch calculator converts your bed size and target depth into both units so you can compare bagged and bulk prices on equal footing.
                </p>
                <p>
                  The math is simple: multiply the bed area in square feet by the depth in feet (inches ÷ 12) to get cubic feet, then divide by 27 for cubic yards. A 10 ft × 10 ft bed at 3 inches deep, for example, is 100 × 0.25 = 25 cubic feet, or about 0.93 cubic yards — 13 standard 2 cu ft bags before any extra allowance.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">How Deep Should Mulch Be?</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "2–3 inches is the sweet spot for most flower beds and shrubs — enough to suppress weeds and hold moisture",
                    "Up to 4 inches works for paths and play areas where plants are not growing through it",
                    "Keep mulch pulled back a few inches from trunks and stems; \"mulch volcanoes\" against bark invite rot and pests",
                    "Topping up existing mulch usually needs only 1–2 inches, not a full fresh layer",
                    "Add about 10% extra for settling, spillage, and uneven soil — the calculator includes this by default",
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
                  q="How do I calculate how much mulch I need?"
                  a="Multiply the bed area in square feet by the depth in feet (depth in inches divided by 12) to get cubic feet, then divide by 27 for cubic yards. For bags, divide cubic feet by 2 and round up. This calculator does all three conversions and adds an adjustable waste allowance."
                />
                <FaqItem
                  q="How many bags of mulch are in a cubic yard?"
                  a="A cubic yard is 27 cubic feet, so it equals 13.5 standard 2 cu ft bags. If the calculator says you need more than about 14 bags, compare the price of one bulk cubic yard delivered — it is often cheaper and means less plastic waste."
                />
                <FaqItem
                  q="How much area does one bag of mulch cover?"
                  a="A 2 cu ft bag covers about 8 sq ft at 3 inches deep, 12 sq ft at 2 inches, or 6 sq ft at 4 inches. Coverage drops quickly as depth increases, which is why depth matters as much as bed size."
                />
                <FaqItem
                  q="What depth of mulch should I use?"
                  a="2–3 inches for planted beds, up to 4 inches for paths. More than that can shed water, suffocate roots, and waste money. Keep mulch a few inches away from trunks and plant stems."
                />
                <FaqItem
                  q="Should I add extra for waste and settling?"
                  a="Yes — around 10% is a good default. Fresh mulch settles after rain and watering, beds are rarely perfectly flat, and some always spills. Running slightly long is far better than a bare patch and a second trip to the store."
                />
                <FaqItem
                  q="Is this mulch calculator free to use?"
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
                  Explore 400+ free tools including gravel, concrete, and fence post calculators, length converters, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others work out how much mulch they need.</p>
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
