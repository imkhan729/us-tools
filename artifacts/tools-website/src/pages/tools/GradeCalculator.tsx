import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Smartphone, Shield, Clock,
  GraduationCap, Calculator, Lightbulb, Copy, Check, Percent, Shuffle, Plus, Trash2, Target, Scale,
} from "lucide-react";

// ── Calculator Logic ──
// Percentage = points earned ÷ total points × 100. Two modes: a single
// earned/total score, or a list of assignments whose points are summed.
// Letter grades use the common scale (A 90+, B 80+, C 70+, D 60+); schools
// vary. "Points to next letter" assumes the total stays fixed.
type Row = { name: string; earned: string; total: string };
type Mode = "single" | "list";

const SCALE = [
  { letter: "A", min: 90, range: "90–100%" },
  { letter: "B", min: 80, range: "80–89%" },
  { letter: "C", min: 70, range: "70–79%" },
  { letter: "D", min: 60, range: "60–69%" },
  { letter: "F", min: 0, range: "Below 60%" },
];

function letterFor(percent: number): string {
  if (percent >= 90) return "A";
  if (percent >= 80) return "B";
  if (percent >= 70) return "C";
  if (percent >= 60) return "D";
  return "F";
}

const fmt = (n: number, digits = 1) =>
  Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: digits }) : "--";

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
  { title: "Weighted Grade Calculator", path: "/education/weighted-grade-calculator", icon: <Scale className="w-5 h-5" />, color: 265 },
  { title: "Final Grade Calculator", path: "/education/final-grade-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 217 },
  { title: "GPA Calculator", path: "/education/online-gpa-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 340 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
  { title: "Fraction Calculator", path: "/math/fraction-calculator", icon: <Calculator className="w-5 h-5" />, color: 152 },
  { title: "Random Number Generator", path: "/math/random-number-generator", icon: <Shuffle className="w-5 h-5" />, color: 25 },
];

// ── Main Component ──
export default function GradeCalculator() {
  const [mode, setMode] = useState<Mode>("single");
  const [earned, setEarned] = useState("42");
  const [total, setTotal] = useState("50");
  const [rows, setRows] = useState<Row[]>([
    { name: "Quiz", earned: "18", total: "20" },
    { name: "Homework", earned: "24", total: "30" },
  ]);
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");

  const updateRow = (i: number, field: keyof Row, value: string) =>
    setRows(r => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  const addRow = () => setRows(r => [...r, { name: "", earned: "", total: "" }]);
  const removeRow = (i: number) => setRows(r => r.filter((_, idx) => idx !== i));

  const { result, error } = useMemo(() => {
    let e = 0, t = 0;
    if (mode === "single") {
      if (!earned.trim() || !total.trim()) return { result: null, error: "Enter both points earned and total points." };
      e = Number(earned); t = Number(total);
      if (!Number.isFinite(e) || !Number.isFinite(t)) return { result: null, error: "Points earned and total points must be numbers." };
      if (e < 0) return { result: null, error: "Points earned cannot be negative." };
      if (t <= 0) return { result: null, error: "Total points must be greater than 0." };
    } else {
      for (let i = 0; i < rows.length; i++) {
        const label = rows[i].name.trim() || `Assignment ${i + 1}`;
        if (!rows[i].earned.trim() || !rows[i].total.trim())
          return { result: null, error: `Enter points earned and total points for ${label}, or remove that row.` };
        const re = Number(rows[i].earned), rt = Number(rows[i].total);
        if (!Number.isFinite(re) || !Number.isFinite(rt)) return { result: null, error: `Points for ${label} must be numbers.` };
        if (re < 0) return { result: null, error: `Points earned for ${label} cannot be negative.` };
        if (rt <= 0) return { result: null, error: `Total points for ${label} must be greater than 0.` };
        e += re; t += rt;
      }
      if (t <= 0) return { result: null, error: "Add at least one assignment with total points above 0." };
    }
    const percent = (e / t) * 100;
    if (!Number.isFinite(percent)) return { result: null, error: "Please check your numbers and try again." };
    const next = [...SCALE].reverse().find(s => s.min > 0 && percent < s.min);
    const pointsToNext = next ? Math.max(0, (next.min / 100) * t - e) : null;
    return {
      result: { earned: e, total: t, percent, letter: letterFor(percent), lost: t - e, nextLetter: next?.letter ?? null, nextMin: next?.min ?? null, pointsToNext },
      error: "",
    };
  }, [mode, earned, total, rows]);

  const copyText = (text: string, key: string) => {
    setCopyError("");
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(key); setTimeout(() => setCopied(""), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };
  const copyResult = () => {
    if (!result) return;
    copyText(`Grade: ${fmt(result.earned, 2).replace(/\.?0+$/, "")}/${fmt(result.total, 2).replace(/\.?0+$/, "")} = ${fmt(result.percent)}% (${result.letter})`, "result");
  };

  return (
    <Layout>
      <SEO
        title="Grade Calculator: Points to Percentage & Letter | US Online Tools"
        description="Grade calculator: turn points earned out of total points into a percentage and letter grade, add assignments, and see points needed for the next grade."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/education" className="text-muted-foreground hover:text-foreground transition-colors">Student &amp; Education</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Grade Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <GraduationCap className="w-3.5 h-3.5" /> Student &amp; Education
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Grade Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Turn points into a percentage and letter grade. Enter one score, or add up a list of assignments — and see how many more points the next letter grade would take.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Zap className="w-5 h-5 text-primary" /></div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">The example below is 42 out of 50 points — change the numbers and the grade updates as you type.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 265 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Points to Percentage</h3>
                </div>

                <div className="flex flex-wrap gap-2 mb-5">
                  {([["single", "Single score"], ["list", "Assignment list"]] as [Mode, string][]).map(([m, label]) => (
                    <button key={m} onClick={() => setMode(m)} className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${mode === m ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>{label}</button>
                  ))}
                </div>

                {mode === "single" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Points Earned</label>
                      <input type="number" min="0" step="any" placeholder="42" className="tool-calc-input w-full" value={earned} onChange={e => setEarned(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Total Points</label>
                      <input type="number" min="0" step="any" placeholder="50" className="tool-calc-input w-full" value={total} onChange={e => setTotal(e.target.value)} />
                    </div>
                  </div>
                ) : (
                  <div className="mb-5">
                    <div className="space-y-3 mb-4">
                      <div className="grid grid-cols-[1fr_90px_90px_40px] gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        <span>Assignment</span><span>Earned</span><span>Total</span><span></span>
                      </div>
                      {rows.map((row, i) => (
                        <div key={i} className="grid grid-cols-[1fr_90px_90px_40px] gap-2">
                          <input type="text" placeholder={`Assignment ${i + 1}`} aria-label={`Assignment ${i + 1} name`} className="tool-calc-input w-full text-sm" value={row.name} onChange={e => updateRow(i, "name", e.target.value)} />
                          <input type="number" min="0" step="any" aria-label={`${row.name || `Assignment ${i + 1}`} points earned`} className="tool-calc-input w-full text-sm text-center" value={row.earned} onChange={e => updateRow(i, "earned", e.target.value)} />
                          <input type="number" min="0" step="any" aria-label={`${row.name || `Assignment ${i + 1}`} total points`} className="tool-calc-input w-full text-sm text-center" value={row.total} onChange={e => updateRow(i, "total", e.target.value)} />
                          <button onClick={() => removeRow(i)} aria-label={`Remove ${row.name || `assignment ${i + 1}`}`} className="flex items-center justify-center text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-30" disabled={rows.length <= 1}><Trash2 className="w-4 h-4" /></button>
                        </div>
                      ))}
                    </div>
                    <button onClick={addRow} className="flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80"><Plus className="w-4 h-4" /> Add Assignment</button>
                  </div>
                )}

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Percentage</div>
                    <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{result ? `${fmt(result.percent)}%` : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Letter Grade</div>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{result ? result.letter : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Points</div>
                    <div className="text-lg font-black text-foreground">{result ? `${fmt(result.earned, 2).replace(/\.?0+$/, "")} / ${fmt(result.total, 2).replace(/\.?0+$/, "")}` : "--"}</div>
                    {result && result.lost > 0 && <div className="text-xs text-muted-foreground mt-0.5">{fmt(result.lost, 2).replace(/\.?0+$/, "")} points lost</div>}
                    {result && result.lost < 0 && <div className="text-xs text-muted-foreground mt-0.5">extra credit above 100%</div>}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">To Next Letter</div>
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {result ? (result.pointsToNext !== null ? `${fmt(result.pointsToNext, 2).replace(/\.?0+$/, "")} pts` : "—") : "--"}
                    </div>
                    {result && result.nextLetter && <div className="text-xs text-muted-foreground mt-0.5">more for {result.nextLetter === "A" ? "an" : "a"} {result.nextLetter} ({result.nextMin}%)</div>}
                    {result && !result.nextLetter && <div className="text-xs text-muted-foreground mt-0.5">already an A</div>}
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        {fmt(result.earned, 2).replace(/\.?0+$/, "")} out of {fmt(result.total, 2).replace(/\.?0+$/, "")} points is <strong>{fmt(result.percent)}%</strong>, a <strong>{result.letter}</strong> on the common scale below (schools vary).
                        {result.pointsToNext !== null && result.nextLetter
                          ? ` With the same total, ${fmt(result.pointsToNext, 2).replace(/\.?0+$/, "")} more point${result.pointsToNext === 1 ? "" : "s"} would reach ${result.nextMin}% — ${result.nextLetter === "A" ? "an" : "a"} ${result.nextLetter}.`
                          : " That is already in A territory."}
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
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">The Formula</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed"><code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Percentage = points earned ÷ total points × 100</code>. In assignment-list mode the earned and total points are summed across every row first, so bigger assignments naturally count more.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Worked Example</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">The prefilled example: 42 ÷ 50 × 100 = <strong className="text-foreground">84.0%</strong>, a B. An A starts at 90% of 50 = 45 points, so 3 more points would have reached it. The assignment list (18/20 + 24/30) sums to the same 42/50.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Points to the Next Letter</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">The calculator finds the next cutoff above your percentage and converts it back to points at your current total — useful for seeing whether one question made the difference.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Letter Grade Scale</h2>
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">The common US scale used by this calculator. Schools and instructors vary — some use plus/minus grades, round up at .5, or set different cutoffs — so always check your syllabus.</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-border"><th className="text-left py-2 px-3 font-bold text-foreground">Letter</th><th className="text-left py-2 px-3 font-bold text-foreground">Percentage</th><th className="text-left py-2 px-3 font-bold text-foreground">Meaning</th></tr></thead>
                  <tbody>
                    {SCALE.map((s, i) => (
                      <tr key={s.letter} className={`border-b border-border/50 ${result && result.letter === s.letter ? "bg-primary/5" : ""}`}>
                        <td className="py-2 px-3 font-black text-foreground">{s.letter}</td>
                        <td className="py-2 px-3 font-mono">{s.range}</td>
                        <td className="py-2 px-3 text-muted-foreground">{["Excellent", "Good", "Average", "Below average", "Failing"][i]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant percentage and letter as you type" },
                  { icon: <Target className="w-4 h-4" />, text: "See points needed for the next letter grade" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection — runs in your browser" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Check a test score from your phone" },
                  { icon: <Clock className="w-4 h-4" />, text: "Single score or a whole assignment list" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Extra credit above 100% handled too" },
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
                <FaqItem q="What grade is 42 out of 50?" a="42 ÷ 50 × 100 = 84.0%, which is a B on the common scale (A 90+, B 80+, C 70+, D 60+). Three more points (45/50) would have reached 90%, an A." />
                <FaqItem q="How do I convert points to a percentage?" a="Divide points earned by total points and multiply by 100. For a set of assignments, add all earned points and all total points first, then divide — that weights bigger assignments more, which is how points-based classes work." />
                <FaqItem q="What percentage is an A, B, C, D or F?" a="On the common scale: A is 90% and above, B is 80–89%, C is 70–79%, D is 60–69%, and F is below 60%. Schools vary — some use plus/minus cutoffs or round — so check your syllabus for the official scale." />
                <FaqItem q="Can my grade be over 100%?" a="Yes, with extra credit. Enter earned points above the total and the calculator shows a percentage over 100%, still an A. For weighted categories (homework 20%, tests 40%…), use the Weighted Grade Calculator instead." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Education Tools?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Try the weighted grade calculator for category-based classes, or the final grade calculator before exam week.</p>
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
                <p className="text-sm text-muted-foreground mb-4">Help classmates turn points into a grade.</p>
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
