import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2,
  Lightbulb, Copy, Check, Box, Calculator, Layers, PaintRoller,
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
// Batts/rolls: packages = area × (1 + waste) ÷ coverage per package (check the package).
// Blown-in (fiberglass estimate): sq ft per bag by target R — manufacturer chart governs.
const BLOWN_COVERAGE: Record<string, number> = { "19": 90, "30": 60, "38": 48, "49": 37 };
function useInsulationCalc() {
  const [mode, setMode] = useState("dimensions");
  const [lengthFt, setLengthFt] = useState("20");
  const [widthFt, setWidthFt] = useState("15");
  const [areaSqFt, setAreaSqFt] = useState("300");
  const [type, setType] = useState("batts");
  const [pkgCoverage, setPkgCoverage] = useState("106");
  const [rValue, setRValue] = useState("30");
  const [wastePct, setWastePct] = useState("10");

  const error = useMemo(() => {
    const e = mode === "dimensions"
      ? reqPos(lengthFt, "Length") || reqPos(widthFt, "Width")
      : reqPos(areaSqFt, "Area");
    if (e) return e;
    if (type === "batts") { const e2 = reqPos(pkgCoverage, "Coverage per package"); if (e2) return e2; }
    return reqPct(wastePct);
  }, [mode, lengthFt, widthFt, areaSqFt, type, pkgCoverage, wastePct]);

  const result = useMemo(() => {
    if (error) return null;
    const area = mode === "dimensions" ? Number(lengthFt) * Number(widthFt) : Number(areaSqFt);
    const waste = Number(wastePct);
    const coverage = type === "batts" ? Number(pkgCoverage) : BLOWN_COVERAGE[rValue];
    if (!Number.isFinite(area) || area <= 0 || !Number.isFinite(coverage) || coverage <= 0) return null;
    const areaWithWaste = area * (1 + waste / 100);
    const units = ceilEps(areaWithWaste / coverage);
    return { area, areaWithWaste, coverage, units, waste, type, rValue };
  }, [error, mode, lengthFt, widthFt, areaSqFt, type, pkgCoverage, rValue, wastePct]);

  return { mode, setMode, lengthFt, setLengthFt, widthFt, setWidthFt, areaSqFt, setAreaSqFt,
    type, setType, pkgCoverage, setPkgCoverage, rValue, setRValue, wastePct, setWastePct, result, error };
}

const RELATED_TOOLS = [
  { title: "Drywall Calculator", path: "/construction/drywall-calculator", icon: <Layers className="w-5 h-5" />, color: 210 },
  { title: "Paint Calculator", path: "/construction/paint-calculator", icon: <PaintRoller className="w-5 h-5" />, color: 265 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
  { title: "Gravel Calculator", path: "/construction/gravel-calculator", icon: <Box className="w-5 h-5" />, color: 25 },
];
const HOW: [string, string][] = [
  ["Measure the Area", "Enter length \u00d7 width in feet (attic floor, wall, or floor bay area) or the total square feet directly. For walls, subtract large openings only if they are a big share of the area."],
  ["Batts & Rolls", "Packages = area \u00d7 (1 + waste %) \u00f7 coverage per package, rounded up. The 106 sq ft default is typical for R-13, 15-inch batts; R-19/R-21 and 23-inch products differ, so enter the coverage printed on your package."],
  ["Blown-In Bags", "Bags use an approximate blown-fiberglass table: about 90 sq ft/bag at R-19, 60 at R-30, 48 at R-38 and 37 at R-49, plus waste. Treat it as an estimate \u2014 the manufacturer's coverage chart for your product and machine governs the real count."],
];
const FAQS: [string, string][] = [
  ["How many packages of insulation do I need?", "Divide your area (plus about 10% waste) by the coverage printed on the package. For 300 sq ft with R-13 batts at ~106 sq ft per package, that is 4 packages."],
  ["What R-value should an attic have?", "US DOE guidance is roughly R-30 to R-60 for attics depending on climate zone, with colder zones at the high end. Check your local energy code for the required value."],
  ["How many bags of blown-in for 1,000 sq ft?", "At R-30, roughly 17 bags before waste (about 60 sq ft per bag for blown fiberglass), or about 19 with 10% extra. Cellulose bags cover differently \u2014 use the manufacturer's chart."],
  ["15 inch or 23 inch batts?", "Match the framing: 15 in batts fit 16 in on-center studs/joists, 23 in fit 24 in on-center. A snug fit without compression keeps the rated R-value."],
];

export default function InsulationCalculator() {
  const calc = useInsulationCalc();
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const summary = calc.result ? `Insulation estimate: ${fmtInt(calc.result.area)} sq ft + ${calc.result.waste}% waste = ${fmtInt(calc.result.areaWithWaste)} sq ft; ${fmtInt(calc.result.units)} ${calc.result.type === "batts" ? "packages" : `bags (blown-in R-${calc.result.rValue}, estimate)`} at ${fmtInt(calc.result.coverage)} sq ft each.` : "";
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
      <SEO title="Insulation Calculator: Batts, Rolls & Blown-In Bags | US Online Tools" description="Insulation calculator for batts, rolls and blown-in: enter area and R-value or package coverage to get packages or bags with waste. Free, no signup." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Insulation Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Layers className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Insulation Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Estimate insulation packages for batts and rolls, or bags for blown-in attic insulation, with a waste allowance — free, instant, and no signup needed.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 190 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Insulation Calculator</h3>
                </div>

                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Area By</label>
                  <Toggle value={calc.mode} onChange={calc.setMode}
                    options={[["dimensions", "Length × Width (ft)"], ["area", "Area (sq ft)"]]} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  {calc.mode === "dimensions" ? (
                    <>
                      <Field label="Length (feet)"><Num value={calc.lengthFt} onChange={calc.setLengthFt} placeholder="20" /></Field>
                      <Field label="Width (feet)"><Num value={calc.widthFt} onChange={calc.setWidthFt} placeholder="15" /></Field>
                    </>
                  ) : (
                    <Field label="Total Area (sq ft)"><Num value={calc.areaSqFt} onChange={calc.setAreaSqFt} placeholder="300" /></Field>
                  )}
                  <Field label="Insulation Type">
                    <Toggle value={calc.type} onChange={calc.setType} options={[["batts", "Batts / Rolls"], ["blown", "Blown-In"]]} />
                  </Field>
                  {calc.type === "batts" ? (
                    <Field label="Coverage per Package (sq ft)" hint="Default ≈106 sq ft is typical for R-13, 15 in batts — check your package label and enter its figure.">
                      <Num value={calc.pkgCoverage} onChange={calc.setPkgCoverage} placeholder="106" />
                    </Field>
                  ) : (
                    <Field label="Target R-Value (blown-in)" hint="Estimate only — blown fiberglass at roughly 90/60/48/37 sq ft per bag for R-19/30/38/49. The manufacturer's coverage chart governs.">
                      <select className="tool-calc-input w-full" value={calc.rValue} onChange={e => calc.setRValue(e.target.value)}>
                        <option value="19">R-19 (~90 sq ft/bag)</option>
                        <option value="30">R-30 (~60 sq ft/bag)</option>
                        <option value="38">R-38 (~48 sq ft/bag)</option>
                        <option value="49">R-49 (~37 sq ft/bag)</option>
                      </select>
                    </Field>
                  )}
                  <Field label="Waste / Extra (%)" hint="10% covers cuts around framing, wires and odd bays.">
                    <Num value={calc.wastePct} onChange={calc.setWastePct} placeholder="10" />
                  </Field>
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

                  <Tile label="Area" value={calc.result ? `${fmtInt(calc.result.area)} sq ft` : "--"} color="text-green-600 dark:text-green-400" />
                  <Tile label="With Waste" value={calc.result ? `${fmtInt(calc.result.areaWithWaste)} sq ft` : "--"} color="text-orange-600 dark:text-orange-400" />
                  <Tile label={calc.type === "batts" ? "Packages" : "Bags (est.)"} value={calc.result ? fmtInt(calc.result.units) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <Tile label="Coverage Used" value={calc.result ? `${fmtInt(calc.result.coverage)} sq ft/${calc.type === "batts" ? "pkg" : "bag"}` : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {calc.result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{calc.result.type === "batts"
                    ? `Covering ${fmtInt(calc.result.area)} sq ft with ${calc.result.waste}% waste (${fmtInt(calc.result.areaWithWaste)} sq ft) at ${fmtInt(calc.result.coverage)} sq ft per package takes ${fmtInt(calc.result.units)} packages, rounded up. Match batt width to your framing (15 in for 16 in on-center, 23 in for 24 in) and check the package coverage before ordering.`
                    : `Blown-in estimate: ${fmtInt(calc.result.areaWithWaste)} sq ft including waste at roughly ${fmtInt(calc.result.coverage)} sq ft per bag for R-${calc.result.rValue} is about ${fmtInt(calc.result.units)} bags. This is an estimate — bag weight, material (fiberglass vs cellulose) and settled depth vary, so the manufacturer's coverage chart for your exact product governs.`}</p>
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
              <p className="text-muted-foreground text-sm leading-relaxed mt-5"><strong className="text-foreground">Assumptions:</strong> Batts default 106 sq ft/package (typical R-13 15 in — check package). Blown-in uses an approximate fiberglass table (R-19/30/38/49 ≈ 90/60/48/37 sq ft per bag); cellulose and other bag weights differ and the manufacturer chart governs.</p>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Worked Example</h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">A 20 × 15 ft area is 300 sq ft. With 10% waste that is 330 sq ft; at 106 sq ft per package of R-13 batts you need 330 ÷ 106 = 3.11, so 4 packages. Blown-in instead: a 1,000 sq ft attic at R-30 with 10% waste is 1,100 ÷ 60 ≈ 19 bags by the estimate table — confirm against the bag's coverage chart.</p>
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
                <p className="text-sm text-muted-foreground mb-4">Help others estimate insulation packages and blown-in bags.</p>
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
