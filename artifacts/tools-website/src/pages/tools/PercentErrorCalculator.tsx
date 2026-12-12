import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Smartphone, Shield, Clock,
  GraduationCap, Calculator, Lightbulb, Copy, Check, Percent, Shuffle, FlaskConical, AlertTriangle, Scale, Target,
} from "lucide-react";

// ── Calculator Logic ──
// Percent error = |experimental − accepted| ÷ |accepted| × 100.
// Signed error = experimental − accepted (keeps the direction: positive
// means the measurement ran high, negative means it ran low).
// Absolute error = |experimental − accepted|.
// An accepted value of 0 makes percent error undefined (division by zero),
// so only the signed/absolute errors are shown in that case.
const fmt = (n: number, digits = 2) => {
  if (!Number.isFinite(n)) return "--";
  const s = n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 });
  return s;
};
const fmtPct = (n: number) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: 2 }) : "--";

// ── FAQ Item Component ──
function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card hover:border-primary/40 transition-colors">
      <button onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between gap-4 p-5 text-left">
        <span className="text-base font-bold text-foreground leading-snug">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="flex-shrink-0 text-primary"><ChevronDown className="w-5 h-5" /></motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22 }} className="overflow-hidden">
            <p className="px-5 pb-5 text-muted-foreground leading-relaxed border-t border-border pt-4">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── Related Tools ──
const RELATED_TOOLS = [
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
  { title: "Fraction Calculator", path: "/math/fraction-calculator", icon: <Calculator className="w-5 h-5" />, color: 152 },
  { title: "Grade Calculator", path: "/education/grade-calculator", icon: <Target className="w-5 h-5" />, color: 265 },
  { title: "Weighted Grade Calculator", path: "/education/weighted-grade-calculator", icon: <Scale className="w-5 h-5" />, color: 340 },
  { title: "GPA Calculator", path: "/education/online-gpa-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 217 },
  { title: "Random Number Generator", path: "/math/random-number-generator", icon: <Shuffle className="w-5 h-5" />, color: 25 },
];

// ── Main Component ──
export default function PercentErrorCalculator() {
  const [experimental, setExperimental] = useState("9.70");
  const [accepted, setAccepted] = useState("9.81");
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    if (!experimental.trim() || !accepted.trim())
      return { result: null, error: "Enter both the experimental (measured) value and the accepted (true) value." };
    const exp = Number(experimental), acc = Number(accepted);
    if (!Number.isFinite(exp) || !Number.isFinite(acc))
      return { result: null, error: "Experimental and accepted values must be numbers." };
    const signedError = exp - acc;
    const absoluteError = Math.abs(signedError);
    const percentError = acc === 0 ? null : (absoluteError / Math.abs(acc)) * 100;
    if (!Number.isFinite(signedError) || (percentError !== null && !Number.isFinite(percentError)))
      return { result: null, error: "Please check your numbers and try again." };
    return { result: { exp, acc, signedError, absoluteError, percentError }, error: "" };
  }, [experimental, accepted]);

  const copyText = (text: string, key: string) => {
    setCopyError("");
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(key); setTimeout(() => setCopied(""), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };
  const copyResult = () => {
    if (!result) return;
    const pct = result.percentError === null ? "undefined (accepted value is 0)" : `${fmtPct(result.percentError)}%`;
    copyText(`Percent error: ${pct} (experimental ${fmt(result.exp, 6)}, accepted ${fmt(result.acc, 6)}; signed error ${fmt(result.signedError, 6)}, absolute error ${fmt(result.absoluteError, 6)})`, "result");
  };

  return (
    <Layout>
      <SEO
        title="Percent Error Calculator: Experimental vs Accepted | US Online Tools"
        description="Percent error calculator: compare an experimental value with the accepted value to get percent error, signed error and absolute error instantly, free."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/math" className="text-muted-foreground hover:text-foreground transition-colors">Math &amp; Calculators</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Percent Error Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <FlaskConical className="w-3.5 h-3.5" /> Math &amp; Calculators
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Percent Error Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                How far was your measurement from the accepted value? Enter the experimental and accepted values to get percent error, signed error and absolute error — free and instant.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Zap className="w-5 h-5 text-primary" /></div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">The example measures gravity at 9.70 against the accepted 9.81 m/s² — edit either value to use your own lab data.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 217 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Experimental vs Accepted Value</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Experimental Value (measured)</label>
                    <input type="number" step="any" placeholder="9.70" className="tool-calc-input w-full" value={experimental} onChange={e => setExperimental(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Accepted Value (true)</label>
                    <input type="number" step="any" placeholder="9.81" className="tool-calc-input w-full" value={accepted} onChange={e => setAccepted(e.target.value)} />
                  </div>
                </div>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}
                {result && result.percentError === null && (
                  <div className="mb-4 flex items-start gap-2 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                      Percent error is undefined when the accepted value is 0 — the formula divides by the accepted value. The signed and absolute errors below are still valid.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Percent Error</div>
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400">
                      {result ? (result.percentError === null ? "Undefined" : `${fmtPct(result.percentError)}%`) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Signed Error</div>
                    <div className="text-2xl font-black text-foreground">{result ? fmt(result.signedError, 6) : "--"}</div>
                    {result && <div className="text-xs text-muted-foreground mt-0.5">{result.signedError > 0 ? "measured high" : result.signedError < 0 ? "measured low" : "exact match"}</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Absolute Error</div>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{result ? fmt(result.absoluteError, 6) : "--"}</div>
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {result.percentError === null ? (
                          <>Your measurement differs from the accepted value of 0 by <strong>{fmt(result.absoluteError, 6)}</strong> (signed error {fmt(result.signedError, 6)}), but a percentage of zero is undefined — report the absolute error instead.</>
                        ) : result.percentError === 0 ? (
                          <>Exact match — your experimental value equals the accepted value, so the percent error is <strong>0.00%</strong>.</>
                        ) : (
                          <>Your value of {fmt(result.exp, 6)} is <strong>{fmtPct(result.percentError)}%</strong> {result.signedError > 0 ? "above" : "below"} the accepted value of {fmt(result.acc, 6)} — an absolute error of {fmt(result.absoluteError, 6)} in the same units as your measurement.</>
                        )}
                      </p>
                    </div>
                  </motion.div>
                )}

                <button onClick={copyResult} disabled={!result} className="mt-4 flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground text-sm font-bold rounded-xl hover:-translate-y-0.5 transition-transform disabled:opacity-40 disabled:hover:translate-y-0">
                  {copied === "result" ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
                </button>
                {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">The Formula</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Percent error = |experimental − accepted| ÷ |accepted| × 100</code>. The absolute value bars mean percent error is always reported as a positive number.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Worked Example</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">A pendulum lab measures g = 9.70 m/s² against the accepted 9.81 m/s². Absolute error = |9.70 − 9.81| = 0.11, so percent error = 0.11 ÷ 9.81 × 100 = <strong className="text-foreground">1.12%</strong>. The signed error is −0.11: the measurement ran low.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Signed vs Absolute Error</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Signed error (experimental − accepted) keeps the direction, which helps spot systematic bias — always low suggests friction or a calibration issue. Absolute error drops the sign and keeps the size, in your measurement's units.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Percent Error in the Lab</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Percent error puts your measurement's miss in proportion: an error of 0.11 is tiny against 9.81 (1.12%) but huge against 0.20 (55%). That is why lab reports ask for percent error rather than the raw difference — it lets results of very different sizes be compared on accuracy.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Use the same units for both values — convert before entering them",
                    "Percent error is always positive; use signed error to report high vs low",
                    "If the accepted value is 0, percent error is undefined — report absolute error",
                    "Percent error measures accuracy against a known value, not precision between trials",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /><span>{item}</span></li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant percent, signed and absolute error" },
                  { icon: <FlaskConical className="w-4 h-4" />, text: "Built for physics and chemistry lab reports" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection — runs in your browser" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Check results at the lab bench on your phone" },
                  { icon: <Clock className="w-4 h-4" />, text: "No signup or downloads required" },
                  { icon: <Copy className="w-4 h-4" />, text: "Copy the result straight into your report" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                    <div className="text-primary">{item.icon}</div>
                    <span className="text-sm font-medium text-foreground">{item.text}</span>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Frequently Asked Questions</h2>
              <div className="space-y-3">
                <FaqItem q="How do you calculate percent error?" a="Subtract the accepted value from the experimental value, take the absolute value, divide by the absolute accepted value, and multiply by 100. Example: |9.70 − 9.81| ÷ 9.81 × 100 = 1.12%." />
                <FaqItem q="Can percent error be negative?" a="By convention, no — the absolute value in the formula makes percent error always positive. If direction matters, report the signed error (experimental − accepted) alongside it: a negative signed error means you measured low." />
                <FaqItem q="What if the accepted value is zero?" a="Percent error is undefined, because the formula divides by the accepted value. Report the absolute error instead — for example, measuring 0.03 when the accepted value is 0 is an absolute error of 0.03." />
                <FaqItem q="What is the difference between percent error and percent difference?" a="Percent error compares a measurement against a known accepted value. Percent difference compares two measurements with each other when neither is known to be correct, dividing by their average instead." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">More Math Tools</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Try the percentage calculator for percent of, change and difference, or the fraction calculator with step-by-step working.</p>
                <Link href="/" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-primary font-bold rounded-xl hover:-translate-y-0.5 transition-transform">Explore All Tools <ArrowRight className="w-4 h-4" /></Link>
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
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white flex-shrink-0" style={{ background: `linear-gradient(135deg, hsl(${tool.color} 70% 55%), hsl(${tool.color} 75% 42%))` }}>{tool.icon}</div>
                      <span className="text-sm font-semibold text-muted-foreground group-hover:text-foreground transition-colors leading-snug">{tool.title}</span>
                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary ml-auto opacity-0 group-hover:opacity-100 transition-all" />
                    </Link>
                  ))}
                </div>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3>
                <p className="text-sm text-muted-foreground mb-4">Help lab partners check their percent error.</p>
                <button onClick={() => copyText(window.location.href, "link")} className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-primary-foreground font-bold rounded-xl hover:-translate-y-0.5 active:translate-y-0 transition-transform">
                  {copied === "link" ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Link</>}
                </button>
                {copyError && <p className="text-sm font-medium text-red-500 mt-2">{copyError}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
