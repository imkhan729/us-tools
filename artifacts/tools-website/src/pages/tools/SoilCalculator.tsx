import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Ruler, Box, Sprout, Shovel, Leaf, Scale, LayoutGrid,
} from "lucide-react";

// ── Calculator Logic ──
type Mode = "raisedBed" | "flatArea";

function useSoilCalc() {
  const [mode, setMode] = useState<Mode>("raisedBed");
  // Raised bed dimensions (feet + inches)
  const [lengthFt, setLengthFt] = useState("");
  const [lengthIn, setLengthIn] = useState("");
  const [widthFt, setWidthFt] = useState("");
  const [widthIn, setWidthIn] = useState("");
  const [heightFt, setHeightFt] = useState("");
  const [heightIn, setHeightIn] = useState("");
  const [beds, setBeds] = useState("1");
  // Flat area mode
  const [areaSqFt, setAreaSqFt] = useState("");
  const [depthIn, setDepthIn] = useState("");
  // Shared
  const [wastePercent, setWastePercent] = useState("10");

  const error = useMemo(() => {
    const fields = mode === "raisedBed"
      ? [lengthFt, lengthIn, widthFt, widthIn, heightFt, heightIn]
      : [areaSqFt, depthIn];
    if (fields.some(f => f.trim() !== "" && (!Number.isFinite(Number(f)) || Number(f) < 0)))
      return "Dimensions cannot be negative.";
    if (mode === "raisedBed" && beds.trim() !== "" &&
        (!Number.isFinite(Number(beds)) || Number(beds) <= 0 || !Number.isInteger(Number(beds))))
      return "Number of beds must be a whole number of 1 or more.";
    if (wastePercent.trim() !== "" &&
        (!Number.isFinite(Number(wastePercent)) || Number(wastePercent) < 0 || Number(wastePercent) > 100))
      return "Waste / settling allowance must be between 0% and 100%.";
    return "";
  }, [mode, lengthFt, lengthIn, widthFt, widthIn, heightFt, heightIn, beds, areaSqFt, depthIn, wastePercent]);

  const result = useMemo(() => {
    if (error) return null;
    const waste = wastePercent.trim() === "" ? 0 : parseFloat(wastePercent);
    if (!Number.isFinite(waste) || waste < 0 || waste > 100) return null;

    let baseCubicFeet = 0;
    if (mode === "raisedBed") {
      const length = (parseFloat(lengthFt) || 0) + (parseFloat(lengthIn) || 0) / 12;
      const width = (parseFloat(widthFt) || 0) + (parseFloat(widthIn) || 0) / 12;
      const height = (parseFloat(heightFt) || 0) + (parseFloat(heightIn) || 0) / 12;
      const bedCount = parseFloat(beds);
      if (length <= 0 || width <= 0 || height <= 0) return null;
      if (!Number.isFinite(bedCount) || bedCount <= 0 || !Number.isInteger(bedCount)) return null;
      baseCubicFeet = length * width * height * bedCount;
    } else {
      const area = parseFloat(areaSqFt);
      const depth = parseFloat(depthIn);
      if (!Number.isFinite(area) || !Number.isFinite(depth) || area <= 0 || depth <= 0) return null;
      baseCubicFeet = area * (depth / 12);
    }
    if (!Number.isFinite(baseCubicFeet) || baseCubicFeet <= 0) return null;

    const cubicFeet = baseCubicFeet * (1 + waste / 100);
    const cubicYards = cubicFeet / 27;

    return {
      baseCubicFeet,
      cubicFeet,
      cubicYards,
      bags15: Math.ceil(cubicFeet / 1.5),
      bags2: Math.ceil(cubicFeet / 2),
      wastePercent: waste,
    };
  }, [mode, lengthFt, lengthIn, widthFt, widthIn, heightFt, heightIn, beds, areaSqFt, depthIn, wastePercent, error]);

  return {
    mode, setMode,
    lengthFt, setLengthFt, lengthIn, setLengthIn,
    widthFt, setWidthFt, widthIn, setWidthIn,
    heightFt, setHeightFt, heightIn, setHeightIn,
    beds, setBeds, areaSqFt, setAreaSqFt, depthIn, setDepthIn,
    wastePercent, setWastePercent,
    result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result }: { result: { baseCubicFeet: number; cubicFeet: number; cubicYards: number; bags15: number; bags2: number; wastePercent: number } | null }) {
  if (!result) return null;

  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

  const message = `You need about ${fmt(result.cubicYards)} cubic yards (${fmt(result.cubicFeet)} cu ft) of soil${result.wastePercent > 0 ? `, including a ${fmt(result.wastePercent)}% waste/settling allowance` : ""}. That is ${result.bags15} bags at 1.5 cu ft each, or ${result.bags2} bags at 2 cu ft each. For 1 cubic yard or more, bulk delivery is usually cheaper than bags.`;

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
  { title: "Cubic Yards to Tons Converter", path: "/construction/cubic-yards-to-tons-converter", icon: <Scale className="w-5 h-5" />, color: 25 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Box className="w-5 h-5" />, color: 217 },
  { title: "Paver Calculator", path: "/construction/paver-calculator", icon: <LayoutGrid className="w-5 h-5" />, color: 265 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Ruler className="w-5 h-5" />, color: 45 },
];

// ── Main Component ──
export default function SoilCalculator() {
  const calc = useSoilCalc();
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
        title="Soil Calculator - Free Online Tool | Raised Bed & Garden Soil Volume"
        description="Free online soil calculator. Calculate cubic yards, cubic feet, and 1.5 cu ft bags of soil for raised beds or a flat garden area, with a waste and settling allowance."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Soil Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Sprout className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Soil Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Calculate exactly how much soil you need for raised beds or a flat garden area. Get volume in cubic yards and cubic feet, plus the number of 1.5 cu ft bags — free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your bed or area dimensions below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 120 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Soil Volume Calculator</h3>
                </div>

                {/* Mode Toggle */}
                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Project Type</label>
                  <div className="flex rounded-lg overflow-hidden border border-border">
                    <button
                      onClick={() => calc.setMode("raisedBed")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "raisedBed" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Raised Bed(s)
                    </button>
                    <button
                      onClick={() => calc.setMode("flatArea")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "flatArea" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Flat Area + Depth
                    </button>
                  </div>
                </div>

                {calc.mode === "raisedBed" ? (
                  <div className="space-y-4 mb-5">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Bed Length (feet)</label>
                        <input type="number" min="0" placeholder="8" className="tool-calc-input w-full" value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Bed Length (inches)</label>
                        <input type="number" min="0" placeholder="0" className="tool-calc-input w-full" value={calc.lengthIn} onChange={e => calc.setLengthIn(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Bed Width (feet)</label>
                        <input type="number" min="0" placeholder="4" className="tool-calc-input w-full" value={calc.widthFt} onChange={e => calc.setWidthFt(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Bed Width (inches)</label>
                        <input type="number" min="0" placeholder="0" className="tool-calc-input w-full" value={calc.widthIn} onChange={e => calc.setWidthIn(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Soil Height (feet)</label>
                        <input type="number" min="0" placeholder="1" className="tool-calc-input w-full" value={calc.heightFt} onChange={e => calc.setHeightFt(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Soil Height (inches)</label>
                        <input type="number" min="0" placeholder="0" className="tool-calc-input w-full" value={calc.heightIn} onChange={e => calc.setHeightIn(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Number of Beds</label>
                        <input type="number" min="1" step="1" placeholder="1" className="tool-calc-input w-full" value={calc.beds} onChange={e => calc.setBeds(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Waste / Settling (%)</label>
                        <input type="number" min="0" max="100" placeholder="10" className="tool-calc-input w-full" value={calc.wastePercent} onChange={e => calc.setWastePercent(e.target.value)} />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Area (square feet)</label>
                      <input type="number" min="0" placeholder="100" className="tool-calc-input w-full" value={calc.areaSqFt} onChange={e => calc.setAreaSqFt(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Soil Depth (inches)</label>
                      <input type="number" min="0" placeholder="6" className="tool-calc-input w-full" value={calc.depthIn} onChange={e => calc.setDepthIn(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Waste / Settling (%)</label>
                      <input type="number" min="0" max="100" placeholder="10" className="tool-calc-input w-full" value={calc.wastePercent} onChange={e => calc.setWastePercent(e.target.value)} />
                    </div>
                  </div>
                )}

                <p className="text-xs text-muted-foreground mb-5">
                  Measure the inside of the bed frame for the most accurate volume. Soil settles after watering, so a 10% allowance is a sensible default — set it to 0 to see the exact geometric volume.
                </p>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                {/* Results */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Yards</div>
                    <div className="text-lg font-black text-green-600 dark:text-green-400">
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
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">1.5 Cu Ft Bags</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {calc.result ? calc.result.bags15.toLocaleString() : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">2 Cu Ft Bags</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? calc.result.bags2.toLocaleString() : "--"}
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
                    <h4 className="font-bold text-foreground mb-1">Raised Bed Volume</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">For raised beds: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Cu Ft = Length x Width x Height x Number of Beds</code>, with all dimensions in feet. An 8 ft x 4 ft bed filled 1 ft deep holds 32 cu ft of soil.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Flat Area Volume</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">For topping up a garden or lawn area: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Cu Ft = Area (sq ft) x Depth (in) / 12</code>. Cubic yards = cubic feet / 27, the unit bulk soil is sold by.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Bags and Settling Allowance</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Bag counts round up: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Bags = ceil(Cu Ft / 1.5)</code> for standard 1.5 cu ft bags. The waste/settling percentage (10% by default) is added first, because loose soil compacts and settles after the first few waterings.</p>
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
                    <Sprout className="w-4 h-4 text-green-500" />
                    <h4 className="font-bold text-foreground text-sm">Two 4x8 Raised Beds</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Two beds, each 8 ft x 4 ft x 1 ft deep, hold 64 cu ft. With 10% for settling that is <strong className="text-foreground">2.61 cubic yards</strong>, or <strong className="text-foreground">47 bags</strong> at 1.5 cu ft.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Shovel className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">One Deep Bed</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A single 6 ft x 3 ft bed filled 18 inches deep needs 27 cu ft — exactly <strong className="text-foreground">1.00 cubic yard</strong> before any settling allowance.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Leaf className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Garden Top-Up</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Spreading 6 inches of soil over a 100 sq ft garden area takes 50 cu ft, about <strong className="text-foreground">1.85 cubic yards</strong> before allowance.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Box className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Bags vs Bulk</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">One cubic yard equals <strong className="text-foreground">18 bags</strong> of 1.5 cu ft soil. Once you need a yard or more, a bulk delivery usually costs far less per cubic foot.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant soil volume results as you type" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Raised beds and flat area modes in one tool" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "Built-in waste and settling allowance" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Cubic yards, cubic feet, and bag counts together" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Much Soil Do I Need for a Raised Bed?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Multiply the inside length, width, and soil depth of your bed (all in feet) to get cubic feet, then divide by 27 for cubic yards — the unit bulk topsoil and raised-bed mix are sold by. A standard 4 ft x 8 ft bed filled 12 inches deep holds 32 cubic feet, about 1.19 cubic yards. If you are buying bags instead, divide the cubic feet by the bag size: that same bed needs about 22 bags at 1.5 cubic feet each, before any settling allowance.
                </p>
                <p>
                  This free soil calculator handles multiple identical beds, feet-and-inches dimensions, and a flat area-plus-depth mode for topping up garden beds and lawns. Results include cubic yards for bulk ordering, cubic feet, and rounded-up bag counts for both 1.5 and 2 cubic foot bags.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Tips Before You Order</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Measure inside the bed frame — wall thickness reduces the true soil volume",
                    "Add 5-15% for settling; loose soil drops noticeably after watering and rain",
                    "Fill deep beds partway with logs, branches, or straw (hugelkultur style) to cut soil cost",
                    "Leave 1-2 inches below the rim so mulch and watering do not wash soil over the edge",
                    "Bulk soil by the cubic yard is usually much cheaper than bags beyond about 1 cubic yard",
                    "Check delivery access and where the pile will be dumped before ordering several yards",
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
                  q="How much soil do I need for a 4x8 raised bed?"
                  a="A 4 ft x 8 ft bed filled 12 inches (1 ft) deep holds 32 cubic feet, which is about 1.19 cubic yards. With a 10% settling allowance, order about 1.30 cubic yards, or 24 bags at 1.5 cu ft each. At 18 inches deep, the same bed holds 48 cu ft (1.78 cu yd) before allowance."
                />
                <FaqItem
                  q="How many 1.5 cu ft bags are in a cubic yard?"
                  a="One cubic yard is 27 cubic feet, so 27 / 1.5 = 18 bags of 1.5 cu ft soil. For 2 cu ft bags, one cubic yard is 13.5 bags, so buy 14."
                />
                <FaqItem
                  q="Should I add extra soil for settling?"
                  a="Yes. Freshly filled soil is loose and settles after watering and rain, often dropping several inches in a deep bed. Adding 10% extra (this calculator's default) means you can top the bed back up to the rim without another trip to the store."
                />
                <FaqItem
                  q="How deep should soil be in a raised bed?"
                  a="Most vegetables do well with 12 inches of good soil, while root crops like carrots and potatoes prefer 18 inches or more. If your bed sits on open ground, roots can grow below the frame, so 10-12 inches of added soil is usually enough."
                />
                <FaqItem
                  q="Is it cheaper to buy soil in bags or in bulk?"
                  a="Bulk soil by the cubic yard is usually far cheaper per cubic foot once you need about 1 cubic yard (18 bags) or more, even with a delivery fee. Bags make sense for small beds, top-ups, and places a delivery truck cannot reach."
                />
                <FaqItem
                  q="Is this soil calculator free to use?"
                  a="100% free with no signup and no data collection. It runs entirely in your browser — your garden plans never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including concrete and paver calculators, unit converters, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others calculate soil for their raised beds and gardens.</p>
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
