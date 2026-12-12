import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, ArrowLeftRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  Calculator, Lightbulb, Copy, Check,
  Ruler, Box, Scale, Weight, Truck, Mountain, Leaf, Sprout,
} from "lucide-react";

// ── Material densities (typical loose bulk density, US tons per cubic yard) ──
// Actual density varies with moisture, compaction, and supplier — always
// confirm the figure your supplier uses before ordering.
const MATERIALS = [
  { id: "gravel", label: "Gravel (general / pea gravel)", tonsPerCubicYard: 1.35 },
  { id: "crushed-stone", label: "Crushed stone / crushed limestone", tonsPerCubicYard: 1.35 },
  { id: "river-rock", label: "River rock / decorative stone", tonsPerCubicYard: 1.35 },
  { id: "sand", label: "Sand (dry, loose)", tonsPerCubicYard: 1.35 },
  { id: "topsoil", label: "Topsoil (screened, loose)", tonsPerCubicYard: 1.1 },
  { id: "fill-dirt", label: "Fill dirt", tonsPerCubicYard: 1.25 },
  { id: "clay", label: "Clay", tonsPerCubicYard: 1.2 },
  { id: "compost", label: "Compost", tonsPerCubicYard: 0.5 },
  { id: "mulch", label: "Wood / bark mulch", tonsPerCubicYard: 0.35 },
  { id: "riprap", label: "Riprap / large rock", tonsPerCubicYard: 1.5 },
  { id: "custom", label: "Custom density (enter your supplier's figure)", tonsPerCubicYard: 0 },
] as const;

type MaterialId = (typeof MATERIALS)[number]["id"];
type Direction = "yardsToTons" | "tonsToYards";

// ── Calculator Logic ──
function useCubicYardsToTonsCalc() {
  const [direction, setDirection] = useState<Direction>("yardsToTons");
  const [materialId, setMaterialId] = useState<MaterialId>("gravel");
  const [amount, setAmount] = useState("");
  const [customDensity, setCustomDensity] = useState("");

  const material = MATERIALS.find(m => m.id === materialId) ?? MATERIALS[0];
  const density = materialId === "custom" ? parseFloat(customDensity) : material.tonsPerCubicYard;

  const error = useMemo(() => {
    if (amount.trim() !== "" && (!Number.isFinite(Number(amount)) || Number(amount) <= 0))
      return direction === "yardsToTons"
        ? "Cubic yards must be greater than 0."
        : "Tons must be greater than 0.";
    if (materialId === "custom" && customDensity.trim() !== "" &&
        (!Number.isFinite(Number(customDensity)) || Number(customDensity) <= 0))
      return "Custom density must be greater than 0 tons per cubic yard.";
    return "";
  }, [amount, customDensity, direction, materialId]);

  const result = useMemo(() => {
    if (error) return null;
    const value = parseFloat(amount);
    if (!Number.isFinite(value) || value <= 0) return null;
    if (!Number.isFinite(density) || density <= 0) return null;

    const cubicYards = direction === "yardsToTons" ? value : value / density;
    const tons = direction === "yardsToTons" ? value * density : value;
    if (!Number.isFinite(cubicYards) || !Number.isFinite(tons) || cubicYards <= 0 || tons <= 0) return null;

    return {
      cubicYards,
      tons,
      pounds: tons * 2000,
      cubicFeet: cubicYards * 27,
      density,
      materialLabel: material.label,
    };
  }, [amount, density, direction, error, material.label]);

  return {
    direction, setDirection, materialId, setMaterialId,
    amount, setAmount, customDensity, setCustomDensity,
    material, density, result, error,
  };
}

// ── Result Insight Component ──
function ResultInsight({ result }: { result: { cubicYards: number; tons: number; pounds: number; cubicFeet: number; density: number; materialLabel: string } | null }) {
  if (!result) return null;

  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 });

  const message = `${fmt(result.cubicYards)} cubic yards of ${result.materialLabel.toLowerCase()} weighs about ${fmt(result.tons)} US tons (${fmt(result.pounds)} lb) at a typical loose density of ${fmt(result.density)} tons per cubic yard. Wet or compacted material weighs more, so confirm your supplier's density before ordering or loading a truck or trailer.`;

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
  { title: "Soil Calculator", path: "/construction/soil-calculator", icon: <Sprout className="w-5 h-5" />, color: 120 },
  { title: "Paver Calculator", path: "/construction/paver-calculator", icon: <Mountain className="w-5 h-5" />, color: 217 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Ruler className="w-5 h-5" />, color: 265 },
];

// ── Main Component ──
export default function CubicYardsToTonsConverter() {
  const calc = useCubicYardsToTonsCalc();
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
        title="Cubic Yards to Tons Converter - Free Online Tool | Gravel, Sand, Soil & Mulch"
        description="Free cubic yards to tons converter. Convert cubic yards to US tons (and tons back to cubic yards) for gravel, crushed stone, sand, topsoil, mulch and more, with a material density table."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/conversion" className="text-muted-foreground hover:text-foreground transition-colors">Conversion Tools</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Cubic Yards to Tons Converter</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-orange-500/10 text-orange-600 dark:text-orange-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Scale className="w-3.5 h-3.5" />
                Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Cubic Yards to Tons Converter
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Convert cubic yards to US tons — or tons back to cubic yards — for gravel, crushed stone, sand, topsoil, mulch, and more. Pick your material and get instant results, free with no signup.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Choose a material and enter an amount below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 25 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Cubic Yards ⇄ Tons Converter</h3>
                </div>

                {/* Direction Toggle */}
                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Conversion Direction</label>
                  <div className="flex rounded-lg overflow-hidden border border-border">
                    <button
                      onClick={() => calc.setDirection("yardsToTons")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.direction === "yardsToTons" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Cubic Yards → Tons
                    </button>
                    <button
                      onClick={() => calc.setDirection("tonsToYards")}
                      className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.direction === "tonsToYards" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}
                    >
                      Tons → Cubic Yards
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Material</label>
                    <select
                      className="tool-calc-input w-full"
                      value={calc.materialId}
                      onChange={e => calc.setMaterialId(e.target.value as MaterialId)}
                    >
                      {MATERIALS.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.id === "custom" ? m.label : `${m.label} — ${m.tonsPerCubicYard} tons/cu yd`}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">
                      {calc.direction === "yardsToTons" ? "Cubic Yards (cu yd)" : "US Tons (2,000 lb each)"}
                    </label>
                    <input
                      type="number"
                      min="0"
                      placeholder={calc.direction === "yardsToTons" ? "5" : "6.75"}
                      className="tool-calc-input w-full"
                      value={calc.amount}
                      onChange={e => calc.setAmount(e.target.value)}
                    />
                  </div>
                  {calc.materialId === "custom" && (
                    <div className="sm:col-span-2">
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Custom Density (US tons per cubic yard)</label>
                      <input
                        type="number"
                        min="0"
                        placeholder="1.35"
                        className="tool-calc-input w-full"
                        value={calc.customDensity}
                        onChange={e => calc.setCustomDensity(e.target.value)}
                      />
                    </div>
                  )}
                </div>

                <p className="text-xs text-muted-foreground mb-5">
                  Densities are typical loose bulk values. Moisture and compaction change the real weight — confirm the tons-per-cubic-yard figure your supplier uses before ordering.
                </p>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                {/* Results */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">US Tons</div>
                    <div className="text-lg font-black text-orange-600 dark:text-orange-400">
                      {calc.result ? fmt(calc.result.tons) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Yards</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {calc.result ? fmt(calc.result.cubicYards) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Pounds (lb)</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {calc.result ? fmt(calc.result.pounds) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Cubic Feet</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? fmt(calc.result.cubicFeet) : "--"}
                    </div>
                  </div>
                </div>

                <ResultInsight result={calc.result} />
              </div>
            </section>

            {/* ── 4. DENSITY TABLE ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Material Density Table (Tons per Cubic Yard)</h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-5">
                Typical loose bulk densities used by this converter. One cubic yard of gravel weighs far more than one cubic yard of mulch — that is why there is no single yards-to-tons conversion without naming the material.
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="py-2 pr-4 font-bold text-foreground">Material</th>
                      <th className="py-2 pr-4 font-bold text-foreground">US Tons / Cu Yd</th>
                      <th className="py-2 font-bold text-foreground">Lb / Cu Yd</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MATERIALS.filter(m => m.id !== "custom").map(m => (
                      <tr key={m.id} className="border-b border-border/60">
                        <td className="py-2 pr-4 text-muted-foreground">{m.label}</td>
                        <td className="py-2 pr-4 font-semibold text-foreground">{fmt(m.tonsPerCubicYard)}</td>
                        <td className="py-2 text-muted-foreground">{(m.tonsPerCubicYard * 2000).toLocaleString("en-US")}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Pick Your Material</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Each material has a typical loose density in US tons per cubic yard — for example, gravel and crushed stone are about 1.35 tons/cu yd, screened topsoil about 1.10, and wood mulch only about 0.35. Choose "Custom density" if your supplier quotes a different figure.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Cubic Yards to Tons</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Multiply volume by density: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Tons = Cubic Yards x Tons per Cubic Yard</code>. For example, 5 cu yd of gravel x 1.35 = 6.75 tons.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Tons to Cubic Yards</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Divide weight by density: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Cubic Yards = Tons / Tons per Cubic Yard</code>. For example, 6.75 tons of gravel / 1.35 = 5.00 cu yd. One US ton equals 2,000 lb, and one cubic yard equals 27 cubic feet.</p>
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
                    <Truck className="w-4 h-4 text-orange-500" />
                    <h4 className="font-bold text-foreground text-sm">Gravel Delivery</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Your driveway needs 5 cubic yards of gravel. At 1.35 tons/cu yd that is <strong className="text-foreground">6.75 tons</strong> — the figure to check against your truck or trailer payload.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Weight className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">Sand Sold by the Ton</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A supplier quotes 3 tons of sand. At 1.35 tons/cu yd you receive about <strong className="text-foreground">2.22 cubic yards</strong> (60 cu ft) of material.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Sprout className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Topsoil for Raised Beds</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">2 cubic yards of screened topsoil at 1.10 tons/cu yd weighs about <strong className="text-foreground">2.20 tons</strong> (4,400 lb).</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Leaf className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Mulch Is Much Lighter</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">The same 5 cubic yards in wood mulch at 0.35 tons/cu yd weighs only <strong className="text-foreground">1.75 tons</strong> — nearly four times lighter than gravel.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Converter?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <ArrowLeftRight className="w-4 h-4" />, text: "Converts both directions: yards to tons and back" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Density table for 10 common landscape materials" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "Instant results as you type" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Custom density for your supplier's exact figure" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Many Tons Are in a Cubic Yard?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  It depends entirely on the material. A cubic yard is a measure of volume (27 cubic feet, roughly a cube 3 ft on each side), while a US ton is a measure of weight (2,000 lb). Gravel, crushed stone, and sand typically weigh about 1.35 tons per cubic yard, screened topsoil about 1.10 tons, compost about 0.50 tons, and wood mulch only about 0.35 tons. Suppliers often sell aggregate and sand by the ton but quote coverage by the cubic yard, so converting between the two is essential for ordering the right amount and for checking truck and trailer payload limits.
                </p>
                <p>
                  This free converter handles both directions: enter cubic yards to get tons, pounds, and cubic feet, or enter tons to get the cubic yards you will actually receive. If your supplier publishes its own density, select the custom option and enter that figure for an exact match with their scale tickets.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">What Changes a Material's Density?</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Moisture: wet sand, soil, and gravel weigh noticeably more than dry material",
                    "Compaction: compacted base material packs more weight into the same volume than loose material",
                    "Particle size: fine, well-graded material packs tighter than coarse, open-graded stone",
                    "Organic content: topsoil and compost with more organic matter are lighter per cubic yard",
                    "Supplier variation: quarries and landscape yards use their own tested density figures",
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
                  q="How many tons are in a cubic yard of gravel?"
                  a="About 1.35 US tons per cubic yard for typical loose gravel or crushed stone. So 1 cu yd ≈ 1.35 tons (2,700 lb), 5 cu yd ≈ 6.75 tons, and 10 cu yd ≈ 13.5 tons. Your supplier's figure may differ slightly with moisture and stone type."
                />
                <FaqItem
                  q="How do I convert cubic yards to tons?"
                  a="Multiply the cubic yards by the material's density in tons per cubic yard: Tons = Cubic Yards x Density. For example, 4 cu yd of topsoil at 1.10 tons/cu yd = 4.40 tons. To go the other way, divide tons by the density."
                />
                <FaqItem
                  q="How many cubic yards are in a ton of sand?"
                  a="At a typical dry sand density of 1.35 tons per cubic yard, one ton of sand is about 0.74 cubic yards (20 cubic feet). Wet sand is heavier per yard, so a ton of wet sand covers a little less volume."
                />
                <FaqItem
                  q="Why is mulch so much lighter than gravel per cubic yard?"
                  a="Wood and bark mulch is mostly air and low-density organic material, at roughly 0.35 tons per cubic yard, while stone is dense mineral material at about 1.35 tons per cubic yard. The same truck bed of mulch weighs nearly four times less than a bed of gravel."
                />
                <FaqItem
                  q="Is a US ton the same as a metric tonne?"
                  a="No. This converter uses US (short) tons of 2,000 lb, the unit US landscape and aggregate suppliers sell by. A metric tonne is 1,000 kg, about 2,205 lb — roughly 10% heavier than a US ton."
                />
                <FaqItem
                  q="Is this converter free to use?"
                  a="100% free with no signup and no data collection. It runs entirely in your browser — your numbers never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including concrete, soil, and paver calculators, unit converters, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others convert cubic yards to tons for their projects.</p>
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
