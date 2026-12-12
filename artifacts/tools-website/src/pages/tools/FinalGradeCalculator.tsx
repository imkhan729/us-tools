import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  GraduationCap, Calculator, Lightbulb, Copy, Check,
  Target, Trophy, AlertTriangle, BookOpen, Percent,
} from "lucide-react";

// ── Calculator Logic ──
// needed = (desired - current x (1 - weight)) / weight, with weight as a
// fraction. A needed score of 0 or less means the desired grade is already
// secured even with a zero on the final; over 100 means it cannot be
// reached even with a perfect final (assuming no extra credit).
type Status = "needed" | "secured" | "impossible";

interface FinalGradeResult {
  needed: number;
  status: Status;
  gradeWithZero: number;
  gradeWithPerfect: number;
}

const LETTER_PRESETS = [
  { letter: "A", percent: 90 },
  { letter: "B", percent: 80 },
  { letter: "C", percent: 70 },
  { letter: "D", percent: 60 },
];

function letterFor(percent: number): string {
  if (percent >= 90) return "A";
  if (percent >= 80) return "B";
  if (percent >= 70) return "C";
  if (percent >= 60) return "D";
  return "F";
}

function useFinalGradeCalc() {
  const [current, setCurrent] = useState("");
  const [desired, setDesired] = useState("");
  const [weight, setWeight] = useState("");

  const { result, error } = useMemo<{ result: FinalGradeResult | null; error: string }>(() => {
    if (!current.trim() && !desired.trim() && !weight.trim()) return { result: null, error: "" };
    if (!current.trim() || !desired.trim() || !weight.trim())
      return { result: null, error: "Enter your current grade, desired grade, and the final's weight." };

    const currentGrade = Number(current);
    const desiredGrade = Number(desired);
    const finalWeight = Number(weight);
    if (![currentGrade, desiredGrade, finalWeight].every(Number.isFinite))
      return { result: null, error: "Grades and weight must be numbers." };
    if (currentGrade < 0 || currentGrade > 120)
      return { result: null, error: "Current grade must be between 0% and 120% (extra credit included)." };
    if (desiredGrade < 0 || desiredGrade > 100)
      return { result: null, error: "Desired grade must be between 0% and 100%." };
    if (finalWeight <= 0 || finalWeight > 100)
      return { result: null, error: "The final's weight must be greater than 0% and no more than 100% of your grade." };

    const w = finalWeight / 100;
    const needed = (desiredGrade - currentGrade * (1 - w)) / w;
    if (!Number.isFinite(needed)) return { result: null, error: "Please check your numbers and try again." };

    const status: Status = needed <= 0 ? "secured" : needed > 100 ? "impossible" : "needed";
    return {
      result: {
        needed,
        status,
        gradeWithZero: currentGrade * (1 - w),
        gradeWithPerfect: currentGrade * (1 - w) + 100 * w,
      },
      error: "",
    };
  }, [current, desired, weight]);

  return { current, setCurrent, desired, setDesired, weight, setWeight, result, error };
}

// ── Result Insight Component ──
function ResultInsight({ result, desired }: { result: FinalGradeResult | null; desired: string }) {
  if (!result) return null;
  const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  const desiredGrade = Number(desired);

  let message: string;
  if (result.status === "secured") {
    message = `Good news — your ${fmt(desiredGrade)}% is already secured. Even with a 0% on the final, you would finish with ${fmt(result.gradeWithZero)}%. Any points you earn on the final only push your grade higher, up to ${fmt(result.gradeWithPerfect)}% with a perfect score.`;
  } else if (result.status === "impossible") {
    message = `A ${fmt(desiredGrade)}% is out of reach this time: it would take ${fmt(result.needed)}% on the final. The highest grade you can still finish with is ${fmt(result.gradeWithPerfect)}% (a ${letterFor(result.gradeWithPerfect)}), so aim for the strongest final you can and check whether extra credit or a dropped score changes the math.`;
  } else {
    message = `You need at least ${fmt(result.needed)}% on the final (about a ${letterFor(result.needed)}) to finish with ${fmt(desiredGrade)}%. Scoring 0% would leave you at ${fmt(result.gradeWithZero)}%, and a perfect 100% would take you to ${fmt(result.gradeWithPerfect)}%.`;
  }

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
  { title: "GPA Calculator", path: "/education/online-gpa-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 217 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
  { title: "Word Counter", path: "/productivity/online-word-counter", icon: <BookOpen className="w-5 h-5" />, color: 265 },
  { title: "Salary Calculator", path: "/finance/online-salary-calculator", icon: <Calculator className="w-5 h-5" />, color: 152 },
];

// ── Main Component ──
export default function FinalGradeCalculator() {
  const calc = useFinalGradeCalc();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const copyLink = () => {
    setCopyError("");
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };

  const fmt = (n: number | null) => {
    if (n === null || !Number.isFinite(n)) return "--";
    return n.toLocaleString("en-US", { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  };

  const result = calc.result;

  return (
    <Layout>
      <SEO
        title="Final Grade Calculator - Free Online What Do I Need on My Final Calculator"
        description="Free online final grade calculator. Enter your current grade, the grade you want, and your final exam's weight to see exactly what score you need on the final. Instant results, no signup required."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/education" className="text-muted-foreground hover:text-foreground transition-colors">Education</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Final Grade Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-purple-500/10 text-purple-600 dark:text-purple-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <GraduationCap className="w-3.5 h-3.5" />
                Education
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Final Grade Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Find out exactly what score you need on your final exam to get the grade you want. Enter your current grade, your target, and the final's weight — free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Enter your three numbers below — results update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 265 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">What Do I Need on My Final?</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Current Grade (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="120"
                      placeholder="88"
                      className="tool-calc-input w-full"
                      value={calc.current}
                      onChange={e => calc.setCurrent(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Desired Grade (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="90"
                      className="tool-calc-input w-full"
                      value={calc.desired}
                      onChange={e => calc.setDesired(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Final Weight (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      placeholder="25"
                      className="tool-calc-input w-full"
                      value={calc.weight}
                      onChange={e => calc.setWeight(e.target.value)}
                    />
                  </div>
                </div>

                {/* Letter-grade presets for the desired grade */}
                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <span className="text-sm font-semibold text-muted-foreground">Target a letter grade:</span>
                  {LETTER_PRESETS.map((preset) => (
                    <button
                      key={preset.letter}
                      onClick={() => calc.setDesired(String(preset.percent))}
                      className={`px-3 py-1.5 rounded-lg text-sm font-bold transition-colors ${calc.desired === String(preset.percent) ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}
                    >
                      {preset.letter} ({preset.percent}%)
                    </button>
                  ))}
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                {/* Status banner */}
                {result && result.status === "secured" && (
                  <div className="mb-4 flex items-start gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                    <Trophy className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                      Already secured — you have your desired grade even with a 0% on the final.
                    </p>
                  </div>
                )}
                {result && result.status === "impossible" && (
                  <div className="mb-4 flex items-start gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/30">
                    <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm font-bold text-red-700 dark:text-red-300">
                      Not reachable — even a perfect 100% on the final is not enough for that grade.
                    </p>
                  </div>
                )}

                {/* Results */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Score Needed on Final</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {result ? (result.status === "secured" ? "0.0%" : `${fmt(result.needed)}%`) : "--"}
                    </div>
                    {result && result.status === "needed" && (
                      <div className="text-xs text-muted-foreground mt-0.5">about a {letterFor(result.needed)}</div>
                    )}
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Grade With 0% Final</div>
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {result ? `${fmt(result.gradeWithZero)}%` : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Grade With 100% Final</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {result ? `${fmt(result.gradeWithPerfect)}%` : "--"}
                    </div>
                  </div>
                </div>

                <ResultInsight result={result} desired={calc.desired} />
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Enter Your Numbers</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Your current grade in the class, the final grade you want, and how much the final exam counts toward your overall grade (check your syllabus — 20-40% is common). Or tap a letter-grade preset to set your target.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">The Formula</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Your final grade is <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Current x (1 - Weight) + Final x Weight</code>. Solving for the final score gives <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">Needed = (Desired - Current x (1 - Weight)) / Weight</code>.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Read the Verdict</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">If the needed score is 0% or less, your grade is already secured. If it is over 100%, the target is out of reach without extra credit — the calculator shows the best grade you can still finish with.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Chasing an A</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">You have an 88% and want a 90%, with the final worth 25% of your grade. You need <strong className="text-foreground">96.0%</strong> on the final — tough, but doable.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Already Secured</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">With a 98% going in, a target of 85%, and a final worth 10%, you finish at 88.2% even with a zero — the <strong className="text-foreground">85% is already locked in</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <h4 className="font-bold text-foreground text-sm">Out of Reach</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">At 85% wanting a 90% with a 30% final, you would need <strong className="text-foreground">101.7%</strong> — impossible without extra credit. A perfect final still earns an 89.5%.</p>
                </div>
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <BookOpen className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">Protecting a B</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Sitting at 84% and happy with an 80%, with a 20% final, you only need <strong className="text-foreground">64.0%</strong> on the exam to keep your B.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant answer as you type — no button to press" },
                  { icon: <Target className="w-4 h-4" />, text: "Letter-grade presets for A, B, C, and D targets" },
                  { icon: <Trophy className="w-4 h-4" />, text: "Clear already-secured and impossible verdicts" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking — runs in your browser" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on your phone before the exam" },
                  { icon: <Clock className="w-4 h-4" />, text: "See your best and worst possible final grades" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">What Do I Need on My Final Exam?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Every semester, students ask the same question: what score do I need on the final to get the grade I want? The answer depends on three numbers — your current grade, your desired grade, and how much the final exam is worth. This free final grade calculator does the algebra for you and tells you the exact percentage you need, plus whether your target is already secured or out of reach.
                </p>
                <p>
                  Your overall grade is a weighted average: the work you have already done counts for part of it, and the final counts for the rest. If your current grade is 88% and the final is worth 25%, then 75% of your grade is already decided (88 x 0.75 = 66 points banked) and the final can add at most 25 points. To reach 90%, you need 24 of those 25 points — a 96% on the exam.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">How to Find Your Final's Weight</h3>
                <p>
                  Check your course syllabus for the grading breakdown. Finals commonly count for 20-40% of the overall grade in college courses, and 10-20% in many high school classes. If your grade portal shows category weights, use the final exam category's percentage. If the final replaces a lower test score or extra credit is available, the real number you need may be lower than this calculator shows.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Planning Your Study Time</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "If the needed score is close to your usual test scores, normal review should be enough",
                    "If you need 10+ points above your average, start studying earlier and use practice exams",
                    "If your grade is already secured, still show up — some classes require taking the final to pass",
                    "If the target is impossible, recalculate for the next letter grade down and aim for that",
                    "Run the numbers for each class to decide where your study hours matter most",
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
                  q="How do I calculate what I need on my final?"
                  a="Use the formula: Needed = (Desired grade - Current grade x (1 - Final weight)) / Final weight, with the weight as a decimal. For example, with an 88% current grade, a 90% target, and a final worth 25%: (90 - 88 x 0.75) / 0.25 = 96%. This calculator does it instantly."
                />
                <FaqItem
                  q="What if the calculator says my grade is already secured?"
                  a="That means you would still finish at or above your desired grade even with a 0% on the final. You should still take the exam — some instructors require it to pass the course — but the pressure is off."
                />
                <FaqItem
                  q="What if I need more than 100% on the final?"
                  a="Your desired grade cannot be reached with a perfect final alone. The calculator shows the highest grade you can still finish with. Extra credit, a dropped low score, or a curve could change that, so check your syllabus or ask your instructor."
                />
                <FaqItem
                  q="Where do I find how much my final is worth?"
                  a="Your syllabus or grade portal lists the grading breakdown. Look for the final exam's percentage of the overall grade — commonly 20-40% in college and 10-20% in high school."
                />
                <FaqItem
                  q="Does this work for a final project or paper instead of an exam?"
                  a="Yes. The math is identical for any remaining assignment: enter its weight as a percentage of your overall grade, and the calculator tells you the score you need on it."
                />
                <FaqItem
                  q="Is this final grade calculator free to use?"
                  a="100% free with no ads, no signup, and no data collection. The entire calculation runs in your browser — your grades never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Education Tools?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including GPA calculators, percentage calculators, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help classmates figure out what they need on the final.</p>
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
