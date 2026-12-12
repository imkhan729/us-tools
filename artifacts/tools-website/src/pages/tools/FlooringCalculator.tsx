import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Calculator, Lightbulb, Copy, Check, Ruler, Box, Layers, Hammer,
} from "lucide-react";

const fmt = (n: number, d = 2) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d }) : "--";
const money = (n: number | null) => (n === null || !Number.isFinite(n) ? "--" : `$${fmt(n)}`);
const badPos = (v: string, l: string) =>
  v.trim() === "" ? `Enter ${l}.` : !Number.isFinite(Number(v)) || Number(v) <= 0 ? `${l} must be greater than 0.` : "";
const badOpt = (v: string, l: string) =>
  v.trim() !== "" && (!Number.isFinite(Number(v)) || Number(v) < 0) ? `${l} cannot be negative.` : "";
const badInt = (v: string, l: string) =>
  badPos(v, l) || (!Number.isInteger(Number(v)) ? `${l} must be a whole number.` : "");
const badWaste = (v: string) =>
  v.trim() === "" ? "Enter a waste percentage, or 0 for no extra."
  : !Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100 ? "Waste must be between 0% and 100%." : "";

function Field({ label, hint, ...props }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">{label}</label>
      <input type="number" min="0" step="any" className="tool-calc-input w-full" {...props} />
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}

function ResultBox({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="tool-calc-result text-center">
      <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</div>
      <div className={`text-lg font-black ${color}`}>{value}</div>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/40 transition-colors">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-4 p-5 text-left">
        <span className="text-base font-bold text-foreground leading-snug">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0 text-primary">
          <ChevronDown className="w-5 h-5" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const RELATED_TOOLS = [
  { title: "Tile Calculator", path: "/construction/tile-calculator", icon: <Calculator className="w-5 h-5" />, color: 200 },
  { title: "Drywall Calculator", path: "/construction/drywall-calculator", icon: <Ruler className="w-5 h-5" />, color: 220 },
  { title: "Paver Calculator", path: "/construction/paver-calculator", icon: <Layers className="w-5 h-5" />, color: 25 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Box className="w-5 h-5" />, color: 265 },
];

function useFlooringCalc() {
  const [mode, setMode] = useState<"dimensions" | "area">("dimensions");
  const [lengthFt, setLengthFt] = useState("12");
  const [widthFt, setWidthFt] = useState("10");
  const [areaSqFt, setAreaSqFt] = useState("120");
  const [wastePct, setWastePct] = useState("10");
  const [sqFtPerBox, setSqFtPerBox] = useState("20");

  const error = useMemo(() =>
    (mode === "dimensions"
      ? badPos(lengthFt, "Room length") || badPos(widthFt, "Room width")
      : badPos(areaSqFt, "Area")) ||
    badWaste(wastePct) || badPos(sqFtPerBox, "Square feet per box"),
  [mode, lengthFt, widthFt, areaSqFt, wastePct, sqFtPerBox]);

  const result = useMemo(() => {
    if (error) return null;
    const area = mode === "dimensions" ? Number(lengthFt) * Number(widthFt) : Number(areaSqFt);
    const waste = Number(wastePct);
    const needed = area * (1 + waste / 100);
    const boxes = Math.ceil(needed / Number(sqFtPerBox));
    const boxCoverage = boxes * Number(sqFtPerBox);
    // Underlayment: same waste-adjusted area, 100 sq ft per roll assumed.
    const underlaymentSqFt = needed;
    const underlaymentRolls = Math.ceil(underlaymentSqFt / 100);
    if (![area, needed, boxes, boxCoverage, underlaymentRolls].every(Number.isFinite)) return null;
    return { area, needed, boxes, boxCoverage, leftover: boxCoverage - needed,
      underlaymentSqFt, underlaymentRolls, waste };
  }, [error, mode, lengthFt, widthFt, areaSqFt, wastePct, sqFtPerBox]);

  return { mode, setMode, lengthFt, setLengthFt, widthFt, setWidthFt, areaSqFt, setAreaSqFt,
    wastePct, setWastePct, sqFtPerBox, setSqFtPerBox, result, error };
}

export default function FlooringCalculator() {
  const calc = useFlooringCalc();
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const r = calc.result;

  const copyResult = () => {
    if (!r) return;
    navigator.clipboard.writeText(`Flooring: ${fmt(r.area)} sq ft room + ${r.waste}% waste = ${fmt(r.needed)} sq ft needed; ${r.boxes} boxes (${fmt(r.boxCoverage)} sq ft coverage); underlayment ${fmt(r.underlaymentSqFt)} sq ft = ${r.underlaymentRolls} x 100 sq ft rolls.`)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setLinkCopied(true); setTimeout(() => setLinkCopied(false), 2000); })
      .catch(() => {});
  };

  return (
    <Layout>
      <SEO title="Flooring Calculator: Square Feet, Boxes & Waste | US Online Tools" description="Flooring calculator: enter room size to get square feet needed, boxes of flooring and underlayment rolls, including a waste allowance. Free tool." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Flooring Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Hammer className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Flooring Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Work out how many boxes of laminate, vinyl plank or hardwood a room needs, plus underlayment. Enter the room size, waste allowance and the square feet per box from the product label.</p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Results update as you type — sensible defaults are prefilled so you can see the format. No button needed.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 95 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Flooring Calculator</h3>
                </div>
                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Room Size</label>
                  <div className="flex rounded-lg overflow-hidden border border-border">
                    <button onClick={() => calc.setMode("dimensions")} className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "dimensions" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>Length x Width (ft)</button>
                    <button onClick={() => calc.setMode("area")} className={`flex-1 py-2.5 text-sm font-bold transition-colors ${calc.mode === "area" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>Area (sq ft)</button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1.5">Multiple rooms? Add each room's area together and use Area mode — include closets.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {calc.mode === "dimensions" ? (
                    <>
                      <Field label="Room Length (feet)" placeholder="12" value={calc.lengthFt} onChange={e => calc.setLengthFt(e.target.value)} />
                      <Field label="Room Width (feet)" placeholder="10" value={calc.widthFt} onChange={e => calc.setWidthFt(e.target.value)} />
                    </>
                  ) : (
                    <Field label="Total Area (square feet)" placeholder="120" value={calc.areaSqFt} onChange={e => calc.setAreaSqFt(e.target.value)} />
                  )}
                  <Field label="Waste / Extra (%)" placeholder="10" hint="10% standard; 15% for diagonal or herringbone patterns." value={calc.wastePct} onChange={e => calc.setWastePct(e.target.value)} />
                  <Field label="Square Feet per Box" placeholder="20" hint="Printed on the box; laminate and vinyl plank often cover 18–24 sq ft." value={calc.sqFtPerBox} onChange={e => calc.setSqFtPerBox(e.target.value)} />
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <ResultBox label="Room Area (sq ft)" value={r ? fmt(r.area) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Needed + Waste (sq ft)" value={r ? fmt(r.needed) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Boxes" value={r ? fmt(r.boxes, 0) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Box Coverage (sq ft)" value={r ? fmt(r.boxCoverage) : "--"} color="text-purple-600 dark:text-purple-400" />
                  <ResultBox label="Underlayment (sq ft)" value={r ? fmt(r.underlaymentSqFt) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Underlayment Rolls" value={r ? fmt(r.underlaymentRolls, 0) : "--"} color="text-orange-600 dark:text-orange-400" />
                </div>
                {r && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{fmt(r.area)} sq ft plus {r.waste}% waste means ordering {fmt(r.needed)} sq ft — {r.boxes} boxes covering {fmt(r.boxCoverage)} sq ft, leaving about {fmt(r.leftover)} sq ft spare for cuts and future repairs. Underlayment assumes 100 sq ft rolls; skip it if your flooring has an attached pad and the manufacturer says so.</p>
                    </div>
                  </motion.div>
                )}
                <button onClick={copyResult} disabled={!r}
                  className="mt-4 w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform disabled:opacity-50">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
                </button>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Measure the Room</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Length x width in feet, including closets and alcoves. For several rooms, add the areas and use Area mode. Measure at the widest points — rooms are rarely perfectly square.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Add Waste, Divide by Box Coverage</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Boxes = area x (1 + waste %) / sq ft per box</code>, rounded up. Use 10% waste for straight plank runs, 15% for diagonal or herringbone.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Underlayment</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Underlayment quantity matches the waste-adjusted area, in rolls of 100 sq ft assumed. Many vinyl and laminate products include an attached pad — adding separate underlayment can void the warranty, so check first.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/15">
                <h2 className="font-black text-foreground mb-2">Worked Example</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">A 12 x 10 ft room is 120 sq ft. With 10% waste you need 132 sq ft; at 20 sq ft per box that is 6.6, so <strong className="text-foreground">7 boxes</strong> covering 140 sq ft. Underlayment for 132 sq ft means <strong className="text-foreground">2 rolls</strong> at 100 sq ft per roll.</p>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15">
                <h2 className="font-black text-foreground mb-2">Assumptions</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Underlayment rolls cover 100 sq ft each and underlayment area matches the waste-adjusted flooring area. Box coverage is taken from your input — always confirm the sq ft per box on the actual product, and buy all boxes from the same lot for consistent color.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How many boxes of flooring do I need for 120 sq ft?" a="Add 10% waste for 132 sq ft, then divide by the box coverage. At 20 sq ft per box that is 7 boxes." />
                <FaqItem q="How much extra flooring should I buy?" a="10% over the room area for straight layouts, 15% for diagonal or herringbone. Keeping a spare box from the same lot makes future plank repairs invisible." />
                <FaqItem q="Do I need underlayment under vinyl plank?" a="Only if the manufacturer requires or allows it. Many vinyl planks have an attached pad and prohibit extra underlayment; laminate usually needs a separate underlayment with a vapor barrier over concrete." />
                <FaqItem q="Should I include closets in the measurement?" a="Yes \u2014 include closets, alcoves and doorways you plan to floor. It is far cheaper to have a little left over than to run one box short from a different lot." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Explore free tools for concrete, gravel, mulch, drywall and more — all free, all instant, no signup.</p>
                <Link href="/category/construction" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">
                  Explore Construction Tools <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3>
                <div className="space-y-2">
                  {RELATED_TOOLS.map((tool) => (
                    <Link key={tool.path} href={tool.path} className="group flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-all">
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                        style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}>
                        {tool.icon}
                      </div>
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">{tool.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3>
                <p className="text-sm text-muted-foreground mb-4">Help someone else plan their project quantities.</p>
                <button onClick={copyLink} className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {linkCopied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Good to Know</h3>
                <ul className="space-y-2.5">
                  {["US units first — feet and inches", "Estimates only; confirm before ordering", "Free, no signup, runs in your browser"].map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /> {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
