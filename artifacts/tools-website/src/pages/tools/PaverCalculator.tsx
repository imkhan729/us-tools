import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Ruler, Box, LayoutGrid, Layers, Mountain, Scale, Sprout, Fence,
} from "lucide-react";

// ── Assumptions (stated on the page) ──
// Compacted gravel base: 4 inches deep. Bedding sand: 1 inch deep.
// Loose densities: gravel/crushed stone and sand ≈ 1.35 US tons per cubic yard.
const BASE_DEPTH_IN = 4;
const SAND_DEPTH_IN = 1;
const GRAVEL_TONS_PER_CUBIC_YARD = 1.35;
const SAND_TONS_PER_CUBIC_YARD = 1.35;

const PAVER_PRESETS = [
  { id: "4x8", label: "4 x 8 in (standard brick paver)", lengthIn: 8, widthIn: 4 },
  { id: "6x6", label: "6 x 6 in (square paver)", lengthIn: 6, widthIn: 6 },
  { id: "12x12", label: "12 x 12 in (square paver / stepping stone)", lengthIn: 12, widthIn: 12 },
  { id: "custom", label: "Custom size (enter below)", lengthIn: 0, widthIn: 0 },
] as const;

type PresetId = (typeof PAVER_PRESETS)[number]["id"];

// ── Calculator Logic ──
function usePaverCalc() {
  const [patioLengthFt, setPatioLengthFt] = useState("");
  const [patioLengthIn, setPatioLengthIn] = useState("");
  const [patioWidthFt, setPatioWidthFt] = useState("");
  const [patioWidthIn, setPatioWidthIn] = useState("");
  const [presetId, setPresetId] = useState<PresetId>("4x8");
  const [customLengthIn, setCustomLengthIn] = useState("");
  const [customWidthIn, setCustomWidthIn] = useState("");
  const [wastePercent, setWastePercent] = useState("10");

  const preset = PAVER_PRESETS.find(p => p.id === presetId) ?? PAVER_PRESETS[0];
  const paverLengthIn = presetId === "custom" ? parseFloat(customLengthIn) : preset.lengthIn;
  const paverWidthIn = presetId === "custom" ? parseFloat(customWidthIn) : preset.widthIn;

  const error = useMemo(() => {
    const patioFields = [patioLengthFt, patioLengthIn, patioWidthFt, patioWidthIn];
    if (patioFields.some(f => f.trim() !== "" && (!Number.isFinite(Number(f)) || Number(f) < 0)))
      return "Patio dimensions cannot be negative.";
    if (presetId === "custom") {
      const customFields = [customLengthIn, customWidthIn];
      if (customFields.some(f => f.trim() !== "" && (!Number.isFinite(Number(f)) || Number(f) <= 0)))
        return "Custom paver length and width must be greater than 0 inches.";
    }
    if (wastePercent.trim() !== "" &&
        (!Number.isFinite(Number(wastePercent)) || Number(wastePercent) < 0 || Number(wastePercent) > 100))
      return "Waste allowance must be between 0% and 100%.";
    return "";
  }, [patioLengthFt, patioLengthIn, patioWidthFt, patioWidthIn, presetId, customLengthIn, customWidthIn, wastePercent]);

  const result = useMemo(() => {
    if (error) return null;
    const lengthFt = (parseFloat(patioLengthFt) || 0) + (parseFloat(patioLengthIn) || 0) / 12;
    const widthFt = (parseFloat(patioWidthFt) || 0) + (parseFloat(patioWidthIn) || 0) / 12;
    if (lengthFt <= 0 || widthFt <= 0) return null;
    if (!Number.isFinite(paverLengthIn) || !Number.isFinite(paverWidthIn) ||
        paverLengthIn <= 0 || paverWidthIn <= 0) return null;
    const waste = wastePercent.trim() === "" ? 0 : parseFloat(wastePercent);
    if (!Number.isFinite(waste) || waste < 0 || waste > 100) return null;

    const areaSqFt = lengthFt * widthFt;
    const paverAreaSqFt = (paverLengthIn * paverWidthIn) / 144;
    const paversExact = areaSqFt / paverAreaSqFt;
    const paversWithWaste = Math.ceil(paversExact * (1 + waste / 100));

    const baseCubicYards = (areaSqFt * (BASE_DEPTH_IN / 12)) / 27;
    const sandCubicYards = (areaSqFt * (SAND_DEPTH_IN / 12)) / 27;

    const values = [areaSqFt, paversExact, baseCubicYards, sandCubicYards];
    if (values.some(v => !Number.isFinite(v) || v <= 0)) return null;

    return {
      areaSqFt,
      paversExact,
      paversNoWaste: Math.ceil(paversExact),
      paversWithWaste,
      wastePercent: waste,
      baseCubicYards,
      baseTons: baseCubicYards * GRAVEL_TONS_PER_CUBIC_YARD,
      sandCubicYards,
      sandTons: sandCubicYards * SAND_TONS_PER_CUBIC_YARD,
      edgeRestraintFt: 2 * (lengthFt + widthFt),
    };
  }, [patioLengthFt, patioLengthIn, patioWidthFt, patioWidthIn, paverLengthIn, paverWidthIn, wastePercent, error]);

  return {
    patioLengthFt, setPatioLengthFt, patioLengthIn, setPatioLengthIn,
    patioWidthFt, setPatioWidthFt, patioWidthIn, setPatioWidthIn,
    presetId, setPresetId, customLengthIn, setCustomLengthIn,
    customWidthIn, setCustomWidthIn, wastePercent, setWastePercent,
    result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result }: { result: { areaSqFt: number; paversExact: number; paversNoWaste: number; paversWithWaste: number; wastePercent: number; baseCubicYards: number; baseTons: number; sandCubicYards: number; sandTons: number; edgeRestraintFt: number } | null }) {
  if (!result) return null;

  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

  const message = `For a ${fmt(result.areaSqFt)} sq ft patio you need ${result.paversWithWaste.toLocaleString()} pavers including a ${fmt(result.wastePercent)}% waste allowance (${result.paversNoWaste.toLocaleString()} with no waste). Plan on about ${fmt(result.baseTons)} tons of base gravel for a ${BASE_DEPTH_IN}-inch compacted base, ${fmt(result.sandTons)} tons of bedding sand for a ${SAND_DEPTH_IN}-inch layer, and ${fmt(result.edgeRestraintFt)} linear feet of edge restraint around the perimeter.`;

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
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Box className="w-5 h-5" />, color: 25 },
  { title: "Cubic Yards to Tons Converter", path: "/construction/cubic-yards-to-tons-converter", icon: <Scale className="w-5 h-5" />, color: 217 },
  { title: "Soil Calculator", path: "/construction/soil-calculator", icon: <Sprout className="w-5 h-5" />, color: 120 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Ruler className="w-5 h-5" />, color: 265 },
];

// ── Main Component ──
export default function PaverCalculator() {
  const calc = usePaverCalc();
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
        title="Paver Calculator - Free Online Tool | How Many Pavers Do I Need?"
        description="Free online paver calculator. Calculate how many pavers you need for a patio, plus base gravel tons (4-inch base), bedding sand tons (1-inch layer), and edge restraint in linear feet."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Paver Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <LayoutGrid className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Paver Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Calculate how many pavers you need for your patio or walkway — plus base gravel, bedding sand, and edge restraint. Free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your patio size and paver size below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 217 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Paver & Base Material Calculator</h3>
                </div>

                <div className="space-y-4 mb-5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Patio Length (feet)</label>
                      <input type="number" min="0" placeholder="12" className="tool-calc-input w-full" value={calc.patioLengthFt} onChange={e => calc.setPatioLengthFt(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Patio Length (inches)</label>
                      <input type="number" min="0" placeholder="0" className="tool-calc-input w-full" value={calc.patioLengthIn} onChange={e => calc.setPatioLengthIn(e.target.value)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Patio Width (feet)</label>
                      <input type="number" min="0" placeholder="10" className="tool-calc-input w-full" value={calc.patioWidthFt} onChange={e => calc.setPatioWidthFt(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Patio Width (inches)</label>
                      <input type="number" min="0" placeholder="0" className="tool-calc-input w-full" value={calc.patioWidthIn} onChange={e => calc.setPatioWidthIn(e.target.value)} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Paver Size</label>
                      <select
                        className="tool-calc-input w-full"
                        value={calc.presetId}
                        onChange={e => calc.setPresetId(e.target.value as PresetId)}
                      >
                        {PAVER_PRESETS.map(p => (
                          <option key={p.id} value={p.id}>{p.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Waste / Cuts Allowance (%)</label>
                      <input type="number" min="0" max="100" placeholder="10" className="tool-calc-input w-full" value={calc.wastePercent} onChange={e => calc.setWastePercent(e.target.value)} />
                    </div>
                  </div>
                  {calc.presetId === "custom" && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Custom Paver Length (inches)</label>
                        <input type="number" min="0" placeholder="9" className="tool-calc-input w-full" value={calc.customLengthIn} onChange={e => calc.setCustomLengthIn(e.target.value)} />
                      </div>
                      <div>
                        <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Custom Paver Width (inches)</label>
                        <input type="number" min="0" placeholder="6" className="tool-calc-input w-full" value={calc.customWidthIn} onChange={e => calc.setCustomWidthIn(e.target.value)} />
                      </div>
                    </div>
                  )}
                </div>

                <p className="text-xs text-muted-foreground mb-5">
                  Assumptions: {BASE_DEPTH_IN}-inch compacted gravel base and {SAND_DEPTH_IN}-inch bedding sand layer, each at about {GRAVEL_TONS_PER_CUBIC_YARD} US tons per cubic yard. Paver count uses nominal paver size and does not add extra for joint gaps. Driveways and soft soils usually need a thicker base — check local guidance.
                </p>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                {/* Results */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Pavers Needed</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {calc.result ? calc.result.paversWithWaste.toLocaleString() : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Patio Area (sq ft)</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {calc.result ? fmt(calc.result.areaSqFt) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Edge Restraint (lin ft)</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? fmt(calc.result.edgeRestraintFt) : "--"}
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Base Gravel ({BASE_DEPTH_IN} in)</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {calc.result ? `${fmt(calc.result.baseTons)} tons` : "--"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {calc.result ? `${fmt(calc.result.baseCubicYards)} cu yd` : ""}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Bedding Sand ({SAND_DEPTH_IN} in)</div>
                    <div className="text-lg font-black text-rose-600 dark:text-rose-400">
                      {calc.result ? `${fmt(calc.result.sandTons)} tons` : "--"}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {calc.result ? `${fmt(calc.result.sandCubicYards)} cu yd` : ""}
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
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Paver Count</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Patio area divided by one paver's area: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Pavers = (L x W) / (Paver L x Paver W / 144)</code>, then your waste percentage is added and the total is rounded up. A 4x8 in paver covers 0.22 sq ft, so a 120 sq ft patio needs 540 pavers before waste.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Base Gravel and Bedding Sand</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Base gravel assumes a <strong className="text-foreground">{BASE_DEPTH_IN}-inch compacted base</strong> and bedding sand a <strong className="text-foreground">{SAND_DEPTH_IN}-inch layer</strong>: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Cu Yd = Area x Depth (in) / 12 / 27</code>, converted to tons at about {GRAVEL_TONS_PER_CUBIC_YARD} tons per cubic yard.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Edge Restraint</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Edge restraint runs around the full perimeter: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Linear Ft = 2 x (Length + Width)</code>. If one side butts against a house or wall, you can subtract that side from your order.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <LayoutGrid className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">10x12 Patio, 4x8 Pavers</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 10 ft x 12 ft patio (120 sq ft) with 4x8 in pavers needs 540 pavers, or <strong className="text-foreground">594 with 10% waste</strong>, plus 44 linear feet of edge restraint.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Mountain className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Base and Sand for 120 Sq Ft</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">The same patio needs about <strong className="text-foreground">2.00 tons</strong> of base gravel at {BASE_DEPTH_IN} inches deep and <strong className="text-foreground">0.50 tons</strong> of bedding sand at {SAND_DEPTH_IN} inch deep.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Layers className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">12x12 Pavers</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Each 12x12 in paver covers exactly 1 sq ft, so a 10x12 patio needs 120 pavers — <strong className="text-foreground">132 with 10% waste</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-orange-500/5 border border-orange-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Fence className="w-4 h-4 text-orange-500" />
                    <h4 className="font-bold text-foreground text-sm">Walkway</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A 3 ft x 20 ft walkway (60 sq ft) with 6x6 in pavers needs 240 pavers, or <strong className="text-foreground">264 with 10% waste</strong>, and 46 linear feet of edge restraint.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant paver counts as you type" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Preset and custom paver sizes supported" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "Base gravel, sand, and edging in one result" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Adjustable waste allowance for cuts and breakage" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Many Pavers Do I Need?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Divide your patio area in square feet by the area of one paver in square feet, then add 5-10% for cuts, breakage, and spares. A standard 4x8 inch brick paver covers about 0.22 square feet (about 4.5 pavers per square foot), a 6x6 inch paver covers 0.25 square feet (4 per square foot), and a 12x12 inch paver covers exactly 1 square foot. This calculator does the math for preset or custom paver sizes and rounds the final count up so you never come up short mid-project.
                </p>
                <p>
                  Pavers are only part of the order. A typical patio also needs a compacted gravel base (this calculator assumes {BASE_DEPTH_IN} inches), a {SAND_DEPTH_IN}-inch bedding sand layer, and edge restraint around the perimeter to keep the field from spreading. All four quantities are estimated together so you can order everything in one trip.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Planning Tips</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Add 10% waste for straight patterns and 15% or more for diagonal or curved layouts",
                    "Excavation depth = base + sand + paver thickness, minus how high the finished patio should sit",
                    "Compact the gravel base in lifts of about 2 inches for a stable, even foundation",
                    "Order a few extra pavers from the same batch — colors vary between production runs",
                    "Driveways carry vehicle loads and generally need a thicker base than a pedestrian patio",
                    "Slope the finished surface about 1/4 inch per foot away from the house for drainage",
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
                  q="How many 4x8 pavers do I need for a 10x12 patio?"
                  a="A 10 ft x 12 ft patio is 120 sq ft. Each 4x8 in paver covers 32 sq in (0.22 sq ft), so you need 540 pavers, or 594 with a 10% waste allowance for cuts and breakage."
                />
                <FaqItem
                  q="How much base gravel do I need under pavers?"
                  a="This calculator assumes a 4-inch compacted gravel base, typical for a pedestrian patio on firm soil. For 120 sq ft that is about 1.48 cubic yards, or 2.00 tons at 1.35 tons per cubic yard. Driveways and soft or clay soils usually need 6-12 inches of base instead."
                />
                <FaqItem
                  q="How much bedding sand do I need?"
                  a="A 1-inch bedding sand layer over 120 sq ft is about 0.37 cubic yards, or 0.50 tons. Screed the sand level and do not compact it before laying pavers — the final compaction after laying locks everything together."
                />
                <FaqItem
                  q="How much edge restraint do I need?"
                  a="Measure the patio perimeter: 2 x (length + width). A 10x12 patio needs 44 linear feet. If one side runs against a house foundation or concrete, you can subtract that side."
                />
                <FaqItem
                  q="How much extra should I add for waste and cuts?"
                  a="Add 5-10% for a simple rectangular patio with a straight running-bond pattern, and 15% or more for diagonal patterns, curves, or lots of edge cuts. Keeping a few spare pavers also helps with future repairs, since colors shift between batches."
                />
                <FaqItem
                  q="Is this paver calculator free to use?"
                  a="100% free with no signup and no data collection. It runs entirely in your browser — your project dimensions never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including concrete and soil calculators, unit converters, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others calculate pavers and base material for their patio.</p>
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
