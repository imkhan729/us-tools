import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Ruler, Layers, Hammer, Package, Percent,
} from "lucide-react";

// ── Calculator Logic ──
// Material rates (stated on the page, applied to the area including the
// waste allowance so the shopping list does not run short):
//   Joint compound: 1 gallon per 100 sq ft of drywall (a common rule of
//     thumb for taping and finishing); premixed compound weighs roughly
//     13 lb per gallon, so pounds = gallons x 13.
//   Joint tape: 0.5 linear ft per sq ft (a 500 ft roll covers roughly
//     1,000 sq ft of board).
//   Screws: about 1 screw per sq ft (roughly 32 screws per 4x8 sheet);
//     1-1/4 in. drywall screws run about 200 per pound.
type Mode = "walls" | "area";
type SheetSize = "4x8" | "4x12";

const SHEET_AREA: Record<SheetSize, number> = { "4x8": 32, "4x12": 48 };
const COMPOUND_SQFT_PER_GALLON = 100;
const COMPOUND_LB_PER_GALLON = 13;
const TAPE_FT_PER_SQFT = 0.5;
const SCREWS_PER_SQFT = 1;
const SCREWS_PER_LB = 200;

interface DrywallResult {
  areaSqFt: number;
  areaWithWasteSqFt: number;
  sheets: number;
  compoundGallons: number;
  compoundBuckets: number;
  compoundLbs: number;
  tapeFt: number;
  tapeRolls: number;
  screws: number;
  screwLbs: number;
}

function useDrywallCalc() {
  const [mode, setMode] = useState<Mode>("walls");
  const [wallLength, setWallLength] = useState("");
  const [wallHeight, setWallHeight] = useState("");
  const [wallCount, setWallCount] = useState("1");
  const [totalArea, setTotalArea] = useState("");
  const [sheetSize, setSheetSize] = useState<SheetSize>("4x8");
  const [waste, setWaste] = useState("10");

  const { result, error } = useMemo<{ result: DrywallResult | null; error: string }>(() => {
    const wastePercent = waste.trim() === "" ? NaN : Number(waste);
    if (!Number.isFinite(wastePercent) || wastePercent < 0 || wastePercent > 50)
      return { result: null, error: "Waste allowance must be between 0% and 50%." };

    let areaSqFt: number;
    if (mode === "walls") {
      if (!wallLength.trim() && !wallHeight.trim()) return { result: null, error: "" };
      const length = Number(wallLength);
      const height = Number(wallHeight);
      const count = Number(wallCount);
      if (!wallLength.trim() || !wallHeight.trim())
        return { result: null, error: "Enter both the wall length and the wall height." };
      if (!Number.isFinite(length) || length <= 0 || !Number.isFinite(height) || height <= 0)
        return { result: null, error: "Wall length and height must be greater than 0 feet." };
      if (!Number.isInteger(count) || count < 1 || count > 100)
        return { result: null, error: "Number of walls must be a whole number between 1 and 100." };
      areaSqFt = length * height * count;
    } else {
      if (!totalArea.trim()) return { result: null, error: "" };
      areaSqFt = Number(totalArea);
      if (!Number.isFinite(areaSqFt) || areaSqFt <= 0)
        return { result: null, error: "Total area must be greater than 0 square feet." };
    }
    if (!Number.isFinite(areaSqFt) || areaSqFt <= 0) return { result: null, error: "" };

    const areaWithWasteSqFt = areaSqFt * (1 + wastePercent / 100);
    const sheets = Math.ceil(areaWithWasteSqFt / SHEET_AREA[sheetSize]);
    const compoundGallons = areaWithWasteSqFt / COMPOUND_SQFT_PER_GALLON;
    const tapeFt = areaWithWasteSqFt * TAPE_FT_PER_SQFT;
    const screws = Math.ceil(areaWithWasteSqFt * SCREWS_PER_SQFT);

    return {
      result: {
        areaSqFt,
        areaWithWasteSqFt,
        sheets,
        compoundGallons,
        compoundBuckets: Math.ceil(compoundGallons / 4.5),
        compoundLbs: compoundGallons * COMPOUND_LB_PER_GALLON,
        tapeFt,
        tapeRolls: Math.ceil(tapeFt / 500),
        screws,
        screwLbs: screws / SCREWS_PER_LB,
      },
      error: "",
    };
  }, [mode, wallLength, wallHeight, wallCount, totalArea, sheetSize, waste]);

  return {
    mode, setMode, wallLength, setWallLength, wallHeight, setWallHeight,
    wallCount, setWallCount, totalArea, setTotalArea,
    sheetSize, setSheetSize, waste, setWaste, result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result, sheetSize, waste }: { result: DrywallResult | null; sheetSize: SheetSize; waste: string }) {
  if (!result) return null;
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });
  const message = `For ${fmt(result.areaSqFt)} sq ft of wall (${fmt(result.areaWithWasteSqFt)} sq ft with ${waste}% waste), buy ${result.sheets} sheet${result.sheets !== 1 ? "s" : ""} of ${sheetSize} ft drywall, about ${fmt(result.compoundGallons)} gallon${result.compoundGallons !== 1 ? "s" : ""} of joint compound (${result.compoundBuckets} x 4.5-gallon bucket${result.compoundBuckets !== 1 ? "s" : ""}), ${fmt(Math.ceil(result.tapeFt))} linear ft of joint tape, and roughly ${result.screws.toLocaleString("en-US")} screws (about ${fmt(result.screwLbs)} lb).`;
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
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Ruler className="w-5 h-5" />, color: 25 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
  { title: "Discount Calculator", path: "/finance/discount-calculator", icon: <Calculator className="w-5 h-5" />, color: 265 },
  { title: "Salary Calculator", path: "/finance/online-salary-calculator", icon: <Package className="w-5 h-5" />, color: 152 },
];

// ── Main Component ──
export default function DrywallCalculator() {
  const calc = useDrywallCalc();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const copyLink = () => {
    setCopyError("");
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  const fmt = (n: number | null, digits = 1) => {
    if (n === null || !Number.isFinite(n)) return "--";
    return n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits });
  };

  const result = calc.result;

  return (
    <Layout>
      <SEO
        title="Drywall Calculator - Free Online Drywall Sheet & Materials Calculator"
        description="Free online drywall calculator. Estimate 4x8 and 4x12 sheets, joint compound, tape, and screws for your walls with a waste allowance. Instant results, no signup required."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Drywall Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Layers className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Drywall Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Estimate how many drywall sheets you need — plus joint compound, tape, and screws — from your wall dimensions or total square footage. Free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your wall size below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 30 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Drywall Sheets & Materials Calculator</h3>
                </div>

                {/* Mode Toggle */}
                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Measure By</label>
                  <div className="flex rounded-lg overflow-hidden border border-border">
                    <button
                      onClick={() => calc.setMode("walls")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "walls" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Wall Dimensions (ft)
                    </button>
                    <button
                      onClick={() => calc.setMode("area")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "area" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Total Area (sq ft)
                    </button>
                  </div>
                </div>

                {calc.mode === "walls" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Wall Length (ft)</label>
                      <input type="number" min="0" placeholder="12" className="tool-calc-input w-full" value={calc.wallLength} onChange={e => calc.setWallLength(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Wall Height (ft)</label>
                      <input type="number" min="0" placeholder="8" className="tool-calc-input w-full" value={calc.wallHeight} onChange={e => calc.setWallHeight(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Number of Walls</label>
                      <input type="number" min="1" max="100" step="1" placeholder="1" className="tool-calc-input w-full" value={calc.wallCount} onChange={e => calc.setWallCount(e.target.value)} />
                    </div>
                  </div>
                ) : (
                  <div className="mb-5">
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Total Drywall Area (sq ft)</label>
                    <input type="number" min="0" placeholder="500" className="tool-calc-input w-full" value={calc.totalArea} onChange={e => calc.setTotalArea(e.target.value)} />
                    <p className="text-xs text-muted-foreground mt-1.5">Add up length x height for every wall (and ceiling, if you are boarding it), then enter the total.</p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Sheet Size</label>
                    <select
                      className="tool-calc-input w-full"
                      value={calc.sheetSize}
                      onChange={e => calc.setSheetSize(e.target.value as SheetSize)}
                    >
                      <option value="4x8">4 x 8 ft (32 sq ft per sheet)</option>
                      <option value="4x12">4 x 12 ft (48 sq ft per sheet)</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Waste Allowance (%)</label>
                    <input type="number" min="0" max="50" placeholder="10" className="tool-calc-input w-full" value={calc.waste} onChange={e => calc.setWaste(e.target.value)} />
                  </div>
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                {/* Results */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Sheets Needed</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {result ? result.sheets.toLocaleString("en-US") : "--"}
                    </div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">{calc.sheetSize.replace("x", " x ")} ft sheets</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Wall Area</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {result ? `${fmt(result.areaSqFt, 0)} sq ft` : "--"}
                    </div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">{fmt(result.areaWithWasteSqFt, 0)} sq ft with waste</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Joint Compound</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {result ? `${fmt(result.compoundGallons)} gal` : "--"}
                    </div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">about {fmt(result.compoundLbs, 0)} lb, {result.compoundBuckets} x 4.5-gal bucket{result.compoundBuckets !== 1 ? "s" : ""}</div>}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Joint Tape</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {result ? `${Math.ceil(result.tapeFt).toLocaleString("en-US")} ft` : "--"}
                    </div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">{result.tapeRolls} x 500 ft roll{result.tapeRolls !== 1 ? "s" : ""}</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Drywall Screws</div>
                    <div className="text-lg font-black text-rose-600 dark:text-rose-400">
                      {result ? result.screws.toLocaleString("en-US") : "--"}
                    </div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">about {fmt(result.screwLbs)} lb</div>}
                  </div>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Assumptions: compound at 1 gallon per 100 sq ft (premixed, about 13 lb per gallon), tape at 0.5 linear ft per sq ft, and about 1 screw per sq ft (roughly 32 per 4 x 8 sheet; about 200 screws per lb). Materials are figured on the area including your waste allowance.
                </p>

                <ResultInsight result={result} sheetSize={calc.sheetSize} waste={calc.waste} />
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Measure Your Walls</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Enter a wall's length and height in feet and how many identical walls you have, or switch to total area and enter the combined square footage. Do not subtract doors and windows — the offcuts and waste allowance cover them.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Sheets With Waste</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Sheets = area x (1 + waste %) / sheet area, rounded up. A 4 x 8 sheet covers 32 sq ft and a 4 x 12 covers 48 sq ft. A 10% waste allowance is standard for a simple room; use 15% for many corners, angles, or a ceiling.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Finishing Materials</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Joint compound is estimated at 1 gallon per 100 sq ft (about 13 lb per gallon of premixed mud), tape at 0.5 linear ft per sq ft, and screws at about 1 per sq ft. All three are figured on the area including waste, so your shopping list has a small buffer.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-4 h-4 text-orange-500" />
                    <h4 className="font-bold text-foreground text-sm">One 12 x 8 ft Wall</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 96 sq ft wall with 10% waste needs <strong className="text-foreground">4 sheets</strong> of 4 x 8 drywall, about <strong className="text-foreground">1.1 gallons</strong> of compound, 53 ft of tape, and roughly 106 screws.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Ruler className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">Bedroom, Four Walls</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Four 12 x 8 ft walls are 384 sq ft. With 10% waste that is <strong className="text-foreground">14 sheets</strong> of 4 x 8 (or 9 sheets of 4 x 12), about 4.2 gallons of compound, and 212 ft of tape.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Hammer className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">500 sq ft Basement</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">500 sq ft with 10% waste takes <strong className="text-foreground">18 sheets</strong> of 4 x 8, about 5.5 gallons of compound (2 buckets), 275 ft of tape, and roughly 550 screws.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Package className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Why 4 x 12 Sheets?</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Longer sheets mean fewer seams to tape and finish on long walls, but each sheet is heavier and harder to maneuver through doors and stairs. Many DIYers stick with 4 x 8.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant sheet and materials list as you type" },
                  { icon: <Layers className="w-4 h-4" />, text: "4 x 8 and 4 x 12 sheet sizes supported" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Compound, tape, and screws estimated together" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking — runs in your browser" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works on your phone at the hardware store" },
                  { icon: <Clock className="w-4 h-4" />, text: "Adjustable waste allowance for tricky rooms" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Much Drywall Do I Need?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Estimating drywall starts with square footage: multiply each wall's length by its height and add the walls together. A standard 4 x 8 ft sheet covers 32 sq ft, and a 4 x 12 ft sheet covers 48 sq ft. Divide your total area by the sheet size, add a waste allowance for cuts and mistakes, and round up — that is your sheet count. This free drywall calculator does the math and adds the finishing materials most people forget: joint compound, tape, and screws.
                </p>
                <p>
                  Do not subtract doors and windows from your area. The board you cut out around openings, plus offcuts that do not fit anywhere else, roughly balances the openings, and running one sheet short mid-project costs far more time than returning an unopened sheet.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">How Much Mud, Tape, and Screws?</h3>
                <p>
                  Common rules of thumb: about 1 gallon of joint compound per 100 sq ft of drywall for taping and finishing (premixed compound weighs roughly 13 lb per gallon, so a 4.5-gallon bucket covers about 450 sq ft), about 0.5 linear ft of joint tape per sq ft (a 500 ft roll covers roughly 1,000 sq ft), and about 1 screw per sq ft — roughly 32 screws per 4 x 8 sheet, or about 200 screws per pound of 1-1/4 in. screws.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Drywall Estimating Tips</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Use 10% waste for a simple rectangular room, 15% for angles, soffits, or ceilings",
                    "Hang ceilings before walls, and use 5/8 in. board on ceilings to prevent sagging",
                    "Stagger seams so joints do not line up on opposite sides of a wall",
                    "Buy screws by the pound — you will use more than you expect, and they are cheap",
                    "Keep one extra sheet on hand for patches and mistakes; unopened sheets can be returned",
                    "Check local code for moisture-resistant or fire-rated board in bathrooms and garages",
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
                  q="How many sheets of drywall do I need for a 12x12 room?"
                  a="Four 12 ft walls at 8 ft high are 384 sq ft. With a 10% waste allowance, that is 14 sheets of 4 x 8 drywall (or 9 sheets of 4 x 12) for the walls. Add the ceiling area separately if you are boarding it too."
                />
                <FaqItem
                  q="Should I subtract doors and windows from the area?"
                  a="No. Leave openings in your square footage. The cuts around doors and windows create waste that roughly offsets the opening, and the waste allowance covers the rest. Subtracting openings is the most common cause of running short."
                />
                <FaqItem
                  q="How much joint compound do I need per sheet?"
                  a="A common rule is 1 gallon per 100 sq ft, which works out to about a third of a gallon per 4 x 8 sheet. A 4.5-gallon bucket of premixed compound covers roughly 450 sq ft of board, or about 14 sheets."
                />
                <FaqItem
                  q="How many screws per sheet of drywall?"
                  a="About 32 screws for a 4 x 8 sheet on walls with studs 16 inches on center — roughly 1 screw per sq ft. Ceilings and closer screw spacing use more. A pound of 1-1/4 in. drywall screws contains about 200 screws."
                />
                <FaqItem
                  q="Is 4x8 or 4x12 drywall better?"
                  a="4 x 12 sheets create fewer seams on long walls, which means less taping and a flatter finish, but they are heavier and harder to carry through a house. 4 x 8 sheets are easier for DIYers and solo work. This calculator supports both."
                />
                <FaqItem
                  q="Is this drywall calculator free to use?"
                  a="100% free with no ads, no signup, and no data collection. The calculator runs entirely in your browser — your project data never leaves your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including concrete calculators, length converters, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others estimate drywall for their projects.</p>
                <button
                  onClick={copyLink}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform"
                >
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
                {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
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
