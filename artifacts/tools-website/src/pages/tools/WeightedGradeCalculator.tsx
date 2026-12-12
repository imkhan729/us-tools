import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Smartphone, Shield, Clock,
  GraduationCap, Calculator, Lightbulb, Copy, Check, Percent, Shuffle, Plus, Trash2, AlertTriangle, Target,
} from "lucide-react";

// ── Calculator Logic ──
// Weighted grade = Σ(grade × weight) ÷ Σ(weight). Dividing by the total
// weight entered (instead of assuming 100) normalizes the result, so the
// weights do not have to add up to 100% — handy mid-semester when only some
// categories have grades yet. A warning is shown when the total is not 100.
type Row = { name: string; grade: string; weight: string };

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
  { title: "Grade Calculator", path: "/education/grade-calculator", icon: <Target className="w-5 h-5" />, color: 265 },
  { title: "Final Grade Calculator", path: "/education/final-grade-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 217 },
  { title: "GPA Calculator", path: "/education/online-gpa-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 340 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
  { title: "Percent Error Calculator", path: "/math/percent-error-calculator", icon: <Calculator className="w-5 h-5" />, color: 152 },
  { title: "Random Number Generator", path: "/math/random-number-generator", icon: <Shuffle className="w-5 h-5" />, color: 25 },
];

// ── Main Component ──
export default function WeightedGradeCalculator() {
  const [rows, setRows] = useState<Row[]>([
    { name: "Homework", grade: "90", weight: "20" },
    { name: "Quizzes", grade: "85", weight: "20" },
    { name: "Tests", grade: "88", weight: "40" },
    { name: "Final", grade: "92", weight: "20" },
  ]);
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");

  const updateRow = (i: number, field: keyof Row, value: string) =>
    setRows(r => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));
  const addRow = () => setRows(r => [...r, { name: "", grade: "", weight: "" }]);
  const removeRow = (i: number) => setRows(r => r.filter((_, idx) => idx !== i));

  const { result, error } = useMemo(() => {
    let weightedSum = 0, totalWeight = 0;
    for (let i = 0; i < rows.length; i++) {
      const label = rows[i].name.trim() || `Category ${i + 1}`;
      if (!rows[i].grade.trim() || !rows[i].weight.trim())
        return { result: null, error: `Enter a grade and a weight for ${label}, or remove that row.` };
      const grade = Number(rows[i].grade), weight = Number(rows[i].weight);
      if (!Number.isFinite(grade) || !Number.isFinite(weight))
        return { result: null, error: `Grade and weight for ${label} must be numbers.` };
      if (grade < 0 || grade > 120)
        return { result: null, error: `Grade for ${label} must be between 0% and 120% (extra credit included).` };
      if (weight <= 0 || weight > 100)
        return { result: null, error: `Weight for ${label} must be greater than 0% and no more than 100%.` };
      weightedSum += grade * weight;
      totalWeight += weight;
    }
    if (totalWeight <= 0) return { result: null, error: "Add at least one category with a weight above 0%." };
    const grade = weightedSum / totalWeight;
    if (!Number.isFinite(grade)) return { result: null, error: "Please check your numbers and try again." };
    return { result: { grade, letter: letterFor(grade), totalWeight }, error: "" };
  }, [rows]);

  const weightsOff = result !== null && Math.abs(result.totalWeight - 100) > 0.001;

  const copyText = (text: string, key: string) => {
    setCopyError("");
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(key); setTimeout(() => setCopied(""), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };
  const copyResult = () => {
    if (!result) return;
    const lines = rows.map((r, i) => `${r.name.trim() || `Category ${i + 1}`}: ${r.grade}% (weight ${r.weight}%)`);
    copyText(`Weighted grade: ${fmt(result.grade)}% (${result.letter}) — total weight ${fmt(result.totalWeight)}%\n${lines.join("\n")}`, "result");
  };

  return (
    <Layout>
      <SEO
        title="Weighted Grade Calculator: Category Weights | US Online Tools"
        description="Weighted grade calculator: enter each category grade and weight to get your overall percentage and letter grade, even if weights do not total 100%."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/education" className="text-muted-foreground hover:text-foreground transition-colors">Student &amp; Education</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Weighted Grade Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <GraduationCap className="w-3.5 h-3.5" /> Student &amp; Education
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Weighted Grade Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Work out your overall grade when homework, quizzes, tests and the final each count for a different share. Enter every category's grade and weight — free, instant, and no signup needed.
              </p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Zap className="w-5 h-5 text-primary" /></div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Edit the example categories below or add your own — results update as you type.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 265 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Your Grade Categories</h3>
                </div>

                <div className="space-y-3 mb-4">
                  <div className="grid grid-cols-[1fr_90px_90px_40px] gap-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <span>Category</span><span>Grade %</span><span>Weight %</span><span></span>
                  </div>
                  {rows.map((row, i) => (
                    <div key={i} className="grid grid-cols-[1fr_90px_90px_40px] gap-2">
                      <input type="text" placeholder={`Category ${i + 1}`} aria-label={`Category ${i + 1} name`} className="tool-calc-input w-full text-sm" value={row.name} onChange={e => updateRow(i, "name", e.target.value)} />
                      <input type="number" min="0" max="120" step="any" aria-label={`${row.name || `Category ${i + 1}`} grade percent`} className="tool-calc-input w-full text-sm text-center" value={row.grade} onChange={e => updateRow(i, "grade", e.target.value)} />
                      <input type="number" min="0" max="100" step="any" aria-label={`${row.name || `Category ${i + 1}`} weight percent`} className="tool-calc-input w-full text-sm text-center" value={row.weight} onChange={e => updateRow(i, "weight", e.target.value)} />
                      <button onClick={() => removeRow(i)} aria-label={`Remove ${row.name || `category ${i + 1}`}`} className="flex items-center justify-center text-muted-foreground hover:text-red-500 transition-colors disabled:opacity-30" disabled={rows.length <= 1}><Trash2 className="w-4 h-4" /></button>
                    </div>
                  ))}
                </div>

                <button onClick={addRow} className="flex items-center gap-2 text-sm font-bold text-primary hover:text-primary/80 mb-5"><Plus className="w-4 h-4" /> Add Category</button>

                {error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>
                )}
                {weightsOff && result && (
                  <div className="mb-4 flex items-start gap-2 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                      Your weights add up to {fmt(result.totalWeight)}%, not 100%. The result below is normalized — divided by {fmt(result.totalWeight)}% instead of 100% — so it shows your grade on the categories entered so far.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Weighted Grade</div>
                    <div className="text-2xl font-black text-purple-600 dark:text-purple-400">{result ? `${fmt(result.grade)}%` : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Letter Grade</div>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{result ? result.letter : "--"}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">A 90+, B 80+, C 70+, D 60+</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Total Weight</div>
                    <div className="text-2xl font-black text-foreground">{result ? `${fmt(result.totalWeight)}%` : "--"}</div>
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        Your weighted grade is <strong>{fmt(result.grade)}%</strong>, a <strong>{result.letter}</strong> on the common scale (A 90+, B 80+, C 70+, D 60+; schools vary).
                        {weightsOff
                          ? ` Because the weights total ${fmt(result.totalWeight)}% rather than 100%, this is your standing on the entered categories only — it will shift as the remaining categories are graded.`
                          : " The weights total exactly 100%, so this is your full overall grade."}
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
                    <h4 className="font-bold text-foreground mb-1">List Each Category</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Copy the grading breakdown from your syllabus — for example Homework 20%, Quizzes 20%, Tests 40%, Final 20% — and enter your current average in each category.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">The Formula</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Multiply each grade by its weight, add the products, then divide by the total weight: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Grade = Σ(grade × weight) ÷ Σ(weight)</code>. Dividing by the actual total weight normalizes the result when weights do not sum to 100.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Worked Example</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">The prefilled example: (90 × 20 + 85 × 20 + 88 × 40 + 92 × 20) ÷ 100 = 8,860 ÷ 100 = <strong className="text-foreground">88.6%</strong>, a B. Notice the 40%-weight Tests pull the average more than any other category.</p>
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Why Weighted Grades Are Not Simple Averages</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  In a points-based class every assignment counts by its points, but in a weighted class each category counts by its syllabus percentage. A 100% homework average worth 10% of the grade cannot rescue a 60% test average worth 60% — the test category contributes six times as much. That is why checking where the weight sits tells you where study time pays off most.
                </p>
                <ul className="space-y-2 ml-1">
                  {[
                    "Mid-semester, enter only graded categories — normalization shows your current standing",
                    "Try a what-if: change the Final grade to see how much the overall grade moves",
                    "A category with double the weight moves your grade twice as much per point",
                    "Letter cutoffs shown (A 90+, B 80+, C 70+, D 60+) are the common scale; your school may differ",
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /><span>{item}</span></li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant result as you type — no button to press" },
                  { icon: <Percent className="w-4 h-4" />, text: "Weights need not total 100% — auto-normalized" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection — runs in your browser" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works on your phone between classes" },
                  { icon: <Clock className="w-4 h-4" />, text: "Add or remove categories in one tap" },
                  { icon: <Copy className="w-4 h-4" />, text: "Copy the full breakdown with one click" },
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
                <FaqItem q="How do I calculate a weighted grade?" a="Multiply each category grade by its weight, add those products together, and divide by the total weight. Example: (90 × 20 + 85 × 20 + 88 × 40 + 92 × 20) ÷ 100 = 88.6%." />
                <FaqItem q="What if my weights do not add up to 100%?" a="This calculator normalizes: it divides by the total weight you entered instead of 100, and warns you when the total is not 100%. That shows your standing on the categories entered so far, which is exactly what you want mid-semester." />
                <FaqItem q="Where do I find the category weights?" a="Your course syllabus or grade portal lists the grading breakdown — for example Homework 20%, Tests 40%, Final 20%. Use those percentages as the weights and your current average in each category as the grade." />
                <FaqItem q="What letter grade is 88.6%?" a="On the common scale (A 90+, B 80+, C 70+, D 60+, F below 60) 88.6% is a B. Schools and instructors vary — some use plus/minus cutoffs or round up — so check your syllabus." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Education Tools?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Try the final grade calculator to see what you need on the exam, or the GPA calculator for your semester average.</p>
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
                <p className="text-sm text-muted-foreground mb-4">Help classmates work out their weighted grade.</p>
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
