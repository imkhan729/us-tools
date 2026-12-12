import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Lightbulb, Copy, Check, Blocks, Box, BrickWall, Calculator, Construction,
} from "lucide-react";

// ── Helpers ──
const fmt = (n: number | null | undefined, d = 2) =>
  n === null || n === undefined || !Number.isFinite(n)
    ? "--"
    : n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });
const ceilEps = (n: number) => Math.ceil(n - 1e-9);
const fmtInt = (n: number | null | undefined) =>
  n === null || n === undefined || !Number.isFinite(n) ? "--" : Math.round(n).toLocaleString("en-US");
function reqPos(v: string, label: string) {
  if (v.trim() === "") return `Enter ${label.toLowerCase()}.`;
  if (!Number.isFinite(Number(v)) || Number(v) <= 0) return `${label} must be greater than 0.`;
  return "";
}
function reqCount(v: string, label: string) {
  if (v.trim() === "") return `Enter ${label.toLowerCase()} (0 is allowed).`;
  if (!Number.isFinite(Number(v)) || Number(v) < 0 || !Number.isInteger(Number(v)))
    return `${label} must be a whole number, 0 or more.`;
  return "";
}
function reqPct(v: string, label = "Waste") {
  if (v.trim() === "") return `Enter a ${label.toLowerCase()} percentage, or 0 for none.`;
  if (!Number.isFinite(Number(v)) || Number(v) < 0 || Number(v) > 100)
    return `${label} must be between 0% and 100%.`;
  return "";
}
function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">{label}</label>
      {children}
      {hint && <p className="text-xs text-muted-foreground mt-1.5">{hint}</p>}
    </div>
  );
}
function Num({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return <input type="number" min="0" step="any" placeholder={placeholder} className="tool-calc-input w-full" value={value} onChange={e => onChange(e.target.value)} />;
}
function Toggle({ options, value, onChange }: { options: [string, string][]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex rounded-lg overflow-hidden border border-border">
      {options.map(([v, label]) => (
        <button key={v} onClick={() => onChange(v)}
          className={`flex-1 py-2.5 px-2 text-sm font-bold transition-colors ${value === v ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:text-foreground"}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
function Tile({ label, value, color }: { label: string; value: string; color: string }) {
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

// ── Calculator Logic ──
// Count in each direction = floor(dimension in inches ÷ spacing) + 1,
// i.e. a bar at each edge before clearance. Bar weights (lb/ft):
// #3 0.376, #4 0.668, #5 1.043, #6 1.502. Waste/lap % added to length
// before rounding up to whole sticks.
const BAR_WEIGHTS: Record<string, number> = { "3": 0.376, "4": 0.668, "5": 1.043, "6": 1.502 };
function useRebarCalc() {
  const [lengthFt, setLengthFt] = useState("20");
  const [widthFt, setWidthFt] = useState("12");
  const [spacingLengthwise, setSpacingLengthwise] = useState("18");
  const [spacingCrosswise, setSpacingCrosswise] = useState("18");
  const [barSize, setBarSize] = useState("4");
  const [stickFt, setStickFt] = useState("20");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() =>
    reqPos(lengthFt, "Slab length") || reqPos(widthFt, "Slab width") ||
    reqPos(spacingLengthwise, "Lengthwise spacing") || reqPos(spacingCrosswise, "Crosswise spacing") ||
    reqPos(stickFt, "Stick length") || reqPct(wastePct, "Lap / waste"),
  [lengthFt, widthFt, spacingLengthwise, spacingCrosswise, stickFt, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const L = Number(lengthFt), W = Number(widthFt), waste = Number(wastePct);
    const lbPerFt = BAR_WEIGHTS[barSize];
    if (![L, W, waste, lbPerFt].every(Number.isFinite) || L <= 0 || W <= 0) return null;
    const lengthwiseBars = Math.floor((W * 12) / Number(spacingLengthwise)) + 1;
    const crosswiseBars = Math.floor((L * 12) / Number(spacingCrosswise)) + 1;
    const linearFt = lengthwiseBars * L + crosswiseBars * W;
    const buyFt = linearFt * (1 + waste / 100);
    const sticks = ceilEps(buyFt / Number(stickFt));
    const weightLb = linearFt * lbPerFt;
    const buyWeightLb = sticks * Number(stickFt) * lbPerFt;
    if (!Number.isFinite(linearFt) || linearFt <= 0) return null;
    return { lengthwiseBars, crosswiseBars, linearFt, buyFt, sticks, weightLb, buyWeightLb, waste, barSize, stickFt: Number(stickFt) };
  }, [error, lengthFt, widthFt, spacingLengthwise, spacingCrosswise, barSize, stickFt, wastePct]);

  return { lengthFt, setLengthFt, widthFt, setWidthFt, spacingLengthwise, setSpacingLengthwise,
    spacingCrosswise, setSpacingCrosswise, barSize, setBarSize, stickFt, setStickFt,
    wastePct, setWastePct, result, error };
}

const RELATED_TOOLS = [
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
  { title: "Concrete Block Calculator", path: "/construction/concrete-block-calculator", icon: <Blocks className="w-5 h-5" />, color: 30 },
  { title: "Brick Calculator", path: "/construction/brick-calculator", icon: <BrickWall className="w-5 h-5" />, color: 15 },
  { title: "Gravel Calculator", path: "/construction/gravel-calculator", icon: <Box className="w-5 h-5" />, color: 25 },
];
const HOW: [string, string][] = [
  ["Count the Bars", "Bars in each direction = floor(dimension in inches \u00f7 spacing) + 1 \u2014 a bar at each edge, then one per spacing interval. Lengthwise bars are counted across the width and run the slab length; crosswise bars are counted along the length and run the width."],
  ["Linear Feet & Sticks", "Total linear feet = (lengthwise bars \u00d7 length) + (crosswise bars \u00d7 width). Lap/waste % is added, then divided by stick length (20 ft default) and rounded up to whole sticks."],
  ["Weight", "Grid weight = linear feet \u00d7 bar weight: #3 0.376, #4 0.668, #5 1.043, #6 1.502 lb/ft. Edge clearance (typically 2\u20133 in of concrete cover) is not deducted, so bar lengths run slightly long \u2014 a small built-in cushion."],
];
const FAQS: [string, string][] = [
  ["How much rebar for a 20x12 slab?", "At 18 in spacing both ways in #4 bar: 9 + 14 = 23 bars, 348 linear ft, about 232.5 lb in the grid \u2014 buy 20 sticks of 20 ft allowing 10% for laps and cuts."],
  ["What spacing should slab rebar be?", "18\u201324 in on-center each way is common for residential slabs, with #3 or #4 bar; driveways and structural slabs often go tighter. Local code and your plans govern \u2014 this calculator only counts material."],
  ["How much does #4 rebar weigh per foot?", "0.668 lb/ft. #3 is 0.376, #5 is 1.043 and #6 is 1.502 lb/ft, so a 20 ft #4 stick weighs about 13.4 lb."],
  ["Does the count include edge clearance?", "Counts assume a bar at each edge (floor(dimension \u00f7 spacing) + 1) and full slab-length bars. Real cover of 2\u20133 in shortens each bar slightly, so the estimate runs a touch long rather than short."],
];

export default function RebarCalculator() {
  const calc = useRebarCalc();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const summary = calc.result ? `Rebar estimate: ${fmtInt(calc.result.lengthwiseBars)} + ${fmtInt(calc.result.crosswiseBars)} #${calc.result.barSize} bars = ${fmtInt(calc.result.linearFt)} linear ft (${fmt(calc.result.weightLb, 1)} lb); buy ${fmtInt(calc.result.sticks)} x ${fmtInt(calc.result.stickFt)} ft sticks incl. ${calc.result.waste}% lap/waste.` : "";
  const copyResult = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };
  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopiedLink(true); setTimeout(() => setCopiedLink(false), 2000); })
      .catch(() => {});
  };

  return (
    <Layout>
      <SEO title="Rebar Calculator: Grid Length, Pieces & Weight | US Online Tools" description="Rebar calculator for slabs: spacing and bar size to bars each direction, total linear feet, 20 ft pieces and weight in pounds. Free, no signup." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Rebar Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Construction className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Rebar Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate a slab rebar grid: bars in each direction, total linear feet, 20 ft sticks to buy and total weight by bar size — free and instant.</p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Defaults are prefilled — change any value and results update as you type. No button needed.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 200 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Rebar Calculator</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <Field label="Slab Length (feet)"><Num value={calc.lengthFt} onChange={calc.setLengthFt} placeholder="20" /></Field>
                  <Field label="Slab Width (feet)"><Num value={calc.widthFt} onChange={calc.setWidthFt} placeholder="12" /></Field>
                  <Field label="Spacing — Lengthwise Bars (in)" hint="Bars running along the length, spaced across the width. Count = floor(width ÷ spacing) + 1.">
                    <Num value={calc.spacingLengthwise} onChange={calc.setSpacingLengthwise} placeholder="18" />
                  </Field>
                  <Field label="Spacing — Crosswise Bars (in)" hint="Bars running across the width, spaced along the length. Count = floor(length ÷ spacing) + 1.">
                    <Num value={calc.spacingCrosswise} onChange={calc.setSpacingCrosswise} placeholder="18" />
                  </Field>
                  <Field label="Bar Size" hint="Weights: #3 0.376, #4 0.668, #5 1.043, #6 1.502 lb per foot.">
                    <select className="tool-calc-input w-full" value={calc.barSize} onChange={e => calc.setBarSize(e.target.value)}>
                      <option value="3">#3 (3/8 in) — 0.376 lb/ft</option>
                      <option value="4">#4 (1/2 in) — 0.668 lb/ft</option>
                      <option value="5">#5 (5/8 in) — 1.043 lb/ft</option>
                      <option value="6">#6 (3/4 in) — 1.502 lb/ft</option>
                    </select>
                  </Field>
                  <Field label="Stick Length (feet)" hint="20 ft is the common stock length; 10 ft is also sold.">
                    <Num value={calc.stickFt} onChange={calc.setStickFt} placeholder="20" />
                  </Field>
                  <Field label="Lap / Waste (%)" hint="Covers lap splices, cuts and offcuts. 10% is a common planning figure.">
                    <Num value={calc.wastePct} onChange={calc.setWastePct} placeholder="10" />
                  </Field>
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                  <Tile label="Bars (L × W dirs)" value={calc.result ? `${fmtInt(calc.result.lengthwiseBars)} + ${fmtInt(calc.result.crosswiseBars)}` : "--"} color="text-green-600 dark:text-green-400" />
                  <Tile label="Total Linear Ft" value={calc.result ? `${fmtInt(calc.result.linearFt)} ft` : "--"} color="text-orange-600 dark:text-orange-400" />
                  <Tile label={calc.result ? `${fmtInt(calc.result.stickFt)} ft Sticks` : "Sticks"} value={calc.result ? fmtInt(calc.result.sticks) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <Tile label="Grid Weight" value={calc.result ? `${fmt(calc.result.weightLb, 1)} lb` : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {calc.result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{`Your grid is ${fmtInt(calc.result.lengthwiseBars)} lengthwise + ${fmtInt(calc.result.crosswiseBars)} crosswise #${calc.result.barSize} bars = ${fmtInt(calc.result.linearFt)} linear ft, weighing about ${fmt(calc.result.weightLb, 1)} lb in the slab. With ${calc.result.waste}% for laps and cuts (${fmtInt(calc.result.buyFt)} ft), buy ${fmtInt(calc.result.sticks)} sticks of ${fmtInt(calc.result.stickFt)} ft (about ${fmt(calc.result.buyWeightLb, 1)} lb as purchased). Counts put a bar at each edge before clearance — real layouts inset bars 2–3 in for concrete cover, which shortens bars slightly; your plans and local code govern spacing and size.`}</p>
                    </div>
                  </motion.div>
                )}
                <button onClick={copyResult} disabled={!summary}
                  className="mt-4 w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground font-bold rounded-xl disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result Summary</>}
                </button>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                {HOW.map(([title, body], i) => (
                  <div key={title} className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">{i + 1}</div>
                    <div>
                      <h4 className="font-bold text-foreground mb-1">{title}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed mt-5"><strong className="text-foreground">Assumptions:</strong> Bar count = floor(dimension ÷ spacing) + 1 per direction with a bar at each edge; 2–3 in concrete cover/clearance not deducted. Weights #3 0.376, #4 0.668, #5 1.043, #6 1.502 lb/ft. Lap splices covered only by the waste %.</p>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Worked Example</h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">A 20 × 12 ft slab at 18 in spacing both ways: lengthwise bars = floor(144 ÷ 18) + 1 = 9 bars of 20 ft (180 ft); crosswise = floor(240 ÷ 18) + 1 = 14 bars of 12 ft (168 ft). Total 348 linear ft of #4 at 0.668 lb/ft weighs about 232.5 lb. With 10% for laps and cuts (382.8 ft), buy 20 sticks of 20 ft.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5">
                {["Instant results as you type", "US units first (feet, inches, sq ft)", "Free, private, no signup"].map(text => (
                  <div key={text} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                    <span className="text-sm font-medium text-foreground">{text}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                {FAQS.map(([q, a]) => <FaqItem key={q} q={q} a={a} />)}
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Construction Calculators?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Explore free tools for concrete, gravel, mulch, drywall, pavers and more — all free, all instant.</p>
                <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">
                  Explore All Tools <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <div className="sticky top-28 space-y-6">
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-4">Related Tools</h3>
                <div className="space-y-2">
                  {RELATED_TOOLS.map(tool => (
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
                <p className="text-sm text-muted-foreground mb-4">Help others estimate rebar for a slab grid.</p>
                <button onClick={copyLink}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {copiedLink ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
