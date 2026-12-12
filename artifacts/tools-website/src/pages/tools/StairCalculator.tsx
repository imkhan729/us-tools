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
  { title: "Deck Calculator", path: "/construction/deck-area-calculator", icon: <Calculator className="w-5 h-5" />, color: 152 },
  { title: "Lumber Calculator", path: "/construction/lumber-calculator", icon: <Ruler className="w-5 h-5" />, color: 32 },
  { title: "Concrete Calculator", path: "/construction/concrete-calculator", icon: <Layers className="w-5 h-5" />, color: 45 },
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Box className="w-5 h-5" />, color: 265 },
];

function useStairCalc() {
  const [totalRiseIn, setTotalRiseIn] = useState("108");
  const [targetRiserIn, setTargetRiserIn] = useState("7.5");
  const [treadDepthIn, setTreadDepthIn] = useState("10.5");

  const error = useMemo(() =>
    badPos(totalRiseIn, "Total rise") ||
    (badPos(targetRiserIn, "Target riser height") ||
      (Number(targetRiserIn) < 3 || Number(targetRiserIn) > 15
        ? "Target riser height should be between 3 and 15 inches." : "")) ||
    (badPos(treadDepthIn, "Tread depth") ||
      (Number(treadDepthIn) < 5 || Number(treadDepthIn) > 20
        ? "Tread depth should be between 5 and 20 inches." : "")),
  [totalRiseIn, targetRiserIn, treadDepthIn]);

  const result = useMemo(() => {
    if (error) return null;
    const rise = Number(totalRiseIn), tread = Number(treadDepthIn);
    const risers = Math.max(1, Math.round(rise / Number(targetRiserIn)));
    const actualRiser = rise / risers;
    const treads = Math.max(0, risers - 1); // top step is the upper floor
    const totalRun = treads * tread;
    const stringerIn = Math.hypot(rise, totalRun);
    const angleDeg = (Math.atan2(rise, totalRun) * 180) / Math.PI;
    if (![actualRiser, totalRun, stringerIn, angleDeg].every(Number.isFinite)) return null;
    return { risers, actualRiser, treads, totalRun, tread, rise, stringerIn,
      stringerFt: stringerIn / 12, angleDeg, twoRT: 2 * actualRiser + tread,
      suggestedBoardFt: Math.ceil(stringerIn / 12 / 2) * 2 };
  }, [error, totalRiseIn, targetRiserIn, treadDepthIn]);

  return { totalRiseIn, setTotalRiseIn, targetRiserIn, setTargetRiserIn,
    treadDepthIn, setTreadDepthIn, result, error };
}

export default function StairCalculator() {
  const calc = useStairCalc();
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const r = calc.result;

  const copyResult = () => {
    if (!r) return;
    navigator.clipboard.writeText(`Stairs: ${r.rise} in total rise = ${r.risers} risers at ${fmt(r.actualRiser)} in, ${r.treads} treads at ${r.tread} in, total run ${fmt(r.totalRun)} in, stringer ${fmt(r.stringerIn)} in (${fmt(r.stringerFt)} ft), angle ${fmt(r.angleDeg, 1)} degrees. Check local code.`)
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
      <SEO title="Stair Calculator: Rise, Run & Stringer Length | US Online Tools" description="Stair calculator: enter total rise and tread depth to get riser count, actual riser height, total run, stringer length and stair angle. Free tool." />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/construction" className="text-muted-foreground hover:text-foreground transition-colors">Construction & DIY</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Stair Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-green-500/10 text-green-600 dark:text-green-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Hammer className="w-3.5 h-3.5" /> Construction & DIY
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Stair Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Plan a straight stair run from the total rise. Get riser count, actual riser height, total run, stringer length and angle — with common comfort guidance, not a code-compliance claim.</p>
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
              <div className="tool-calc-card" style={{ "--calc-hue": 265 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Stair Calculator</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <Field label="Total Rise (inches)" placeholder="108" hint="Floor to floor, finished surface to finished surface. 9 ft = 108 in." value={calc.totalRiseIn} onChange={e => calc.setTotalRiseIn(e.target.value)} />
                  <Field label="Target Riser Height (inches)" placeholder="7.5" hint="Common guidance: about 7 to 7.75 in per riser." value={calc.targetRiserIn} onChange={e => calc.setTargetRiserIn(e.target.value)} />
                  <Field label="Tread Depth (inches)" placeholder="10.5" hint="Common guidance: about 10 to 11 in per tread." value={calc.treadDepthIn} onChange={e => calc.setTreadDepthIn(e.target.value)} />
                </div>
                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <ResultBox label="Risers" value={r ? fmt(r.risers, 0) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Actual Riser (in)" value={r ? fmt(r.actualRiser) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Treads" value={r ? fmt(r.treads, 0) : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="Total Run (in)" value={r ? fmt(r.totalRun) : "--"} color="text-purple-600 dark:text-purple-400" />
                  <ResultBox label="Stringer Length (in)" value={r ? fmt(r.stringerIn) : "--"} color="text-green-600 dark:text-green-400" />
                  <ResultBox label="Stringer Length (ft)" value={r ? fmt(r.stringerFt) : "--"} color="text-orange-600 dark:text-orange-400" />
                  <ResultBox label="Stair Angle" value={r ? `${fmt(r.angleDeg, 1)}°` : "--"} color="text-blue-600 dark:text-blue-400" />
                  <ResultBox label="2 x Riser + Tread" value={r ? `${fmt(r.twoRT)} in` : "--"} color="text-purple-600 dark:text-purple-400" />
                </div>
                {r && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">{r.risers} risers at {fmt(r.actualRiser)} in each and {r.treads} treads at {r.tread} in give a total run of {fmt(r.totalRun)} in ({fmt(r.totalRun / 12)} ft) at a {fmt(r.angleDeg, 1)}° angle. Common comfort guidance is a 7–7.75 in riser, 10–11 in tread and 2 x riser + tread of 24–26 in (yours: {fmt(r.twoRT)} in) — always check your local building code.</p>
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
                    <h4 className="font-bold text-foreground mb-1">Count the Risers</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Risers = total rise / target riser height</code>, rounded to a whole number. Actual riser height = total rise / risers, so every step is exactly the same height — uneven risers are a trip hazard.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Treads and Total Run</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">There is always one fewer tread than risers, because the top step lands on the upper floor. Total run = treads x tread depth. Make sure that run, plus landings, fits your available floor space.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Stringer Length and Angle</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Stringer = sqrt(total rise² + total run²)</code>. That is the theoretical diagonal; buy stringer boards longer (the next even foot length) to allow for the top and bottom cuts.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-green-500/5 border border-green-500/15">
                <h2 className="font-black text-foreground mb-2">Worked Example</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">A 108 in (9 ft) floor-to-floor rise with a 7.5 in target riser: 108 / 7.5 = 14.4, so <strong className="text-foreground">14 risers</strong> at 108 / 14 = <strong className="text-foreground">7.71 in</strong> each. That means 13 treads; at 10.5 in each the total run is <strong className="text-foreground">136.5 in</strong> (11.38 ft), the stringer diagonal is <strong className="text-foreground">174.06 in</strong> (14.50 ft — buy 16 ft boards), and the angle is about <strong className="text-foreground">38.4°</strong>.</p>
              </div>
              <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15">
                <h2 className="font-black text-foreground mb-2">Assumptions</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">Straight single run with equal risers and the top tread formed by the upper floor. Riser 7–7.75 in, tread 10–11 in and 2r + t of 24–26 in are common comfort guidance only — maximum riser, minimum tread, headroom, landing, handrail and guard rules come from your local building code, and this calculator does not certify compliance.</p>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How many risers do I need for a 9 foot rise?" a="108 inches divided by a 7.5 in target riser is 14.4, so 14 risers at 7.71 in each \u2014 inside the common 7\u20137.75 in guidance range." />
                <FaqItem q="Why is there one fewer tread than risers?" a="The last riser steps onto the upper floor itself, so it needs no tread board. 14 risers means 13 treads plus the landing floor." />
                <FaqItem q="What is the 2r + t rule?" a="A comfort guideline: twice the riser height plus the tread depth should total about 24\u201326 inches, matching a natural stride. It is guidance, not a substitute for code limits." />
                <FaqItem q="How long should my stringer boards be?" a="At least the calculated diagonal, rounded up to the next stocked length \u2014 the example's 14.50 ft diagonal means 16 ft boards, leaving room for plumb and seat cuts." />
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
