import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight, Zap, CheckCircle2, Smartphone, Shield, Clock,
  GraduationCap, Calculator, Lightbulb, Copy, Check, Percent, Shuffle, FlaskConical, Scale, Target,
} from "lucide-react";

// ── Calculator Logic ──
// Exact integer arithmetic throughout: mixed numbers are converted to
// improper fractions, combined over a common denominator (add/subtract) or
// multiplied/divided directly, then reduced by the greatest common divisor.
// Inputs are capped at 1,000 so every intermediate stays an exact integer.
type Op = "+" | "−" | "×" | "÷";
const LIMIT = 1000;

function gcd(a: number, b: number): number {
  a = Math.abs(a); b = Math.abs(b);
  while (b !== 0) { const t = a % b; a = b; b = t; }
  return a;
}

function fracStr(n: number, d: number): string {
  return d === 1 ? `${n}` : `${n}/${d}`;
}

function mixedStr(n: number, d: number): string {
  const whole = Math.trunc(n / d);
  const rem = Math.abs(n) % d;
  if (rem === 0) return `${whole}`;
  if (whole === 0) return `${n}/${d}`;
  return `${whole} ${rem}/${d}`;
}

// A decimal terminates exactly only when the reduced denominator's prime
// factors are 2s and 5s; otherwise the shown decimal is rounded (≈).
function decimalStr(n: number, d: number): { text: string; exact: boolean } {
  let rest = d;
  while (rest % 2 === 0) rest /= 2;
  while (rest % 5 === 0) rest /= 5;
  const exact = rest === 1;
  const text = (n / d).toLocaleString("en-US", { maximumFractionDigits: 6, minimumFractionDigits: 0 });
  return { text, exact };
}

function parseIntField(value: string, label: string, allowBlank: boolean): { value: number; error: string } {
  if (!value.trim()) {
    return allowBlank ? { value: 0, error: "" } : { value: 0, error: `Enter the ${label}.` };
  }
  const n = Number(value);
  if (!Number.isFinite(n) || !Number.isInteger(n))
    return { value: 0, error: `The ${label} must be a whole number.` };
  if (Math.abs(n) > LIMIT)
    return { value: 0, error: `The ${label} must be between −${LIMIT.toLocaleString("en-US")} and ${LIMIT.toLocaleString("en-US")} so the arithmetic stays exact.` };
  return { value: n, error: "" };
}

function toImproper(whole: number, num: number, den: number, label: string): { n: number; d: number; error: string } {
  if (den === 0) return { n: 0, d: 1, error: `The ${label} denominator cannot be 0 — a fraction with denominator 0 is undefined.` };
  if (den < 0) return { n: 0, d: 1, error: `The ${label} denominator must be positive — put any minus sign on the whole part or numerator.` };
  if (whole !== 0 && num < 0) return { n: 0, d: 1, error: `For the ${label} mixed number, keep the numerator positive and put the minus sign on the whole part (for example −1 1/2).` };
  const magnitude = Math.abs(whole) * den + num;
  const n = whole < 0 ? -magnitude : whole === 0 ? num : magnitude;
  return { n, d: den, error: "" };
}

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
  { title: "Percent Error Calculator", path: "/math/percent-error-calculator", icon: <FlaskConical className="w-5 h-5" />, color: 217 },
  { title: "Grade Calculator", path: "/education/grade-calculator", icon: <Target className="w-5 h-5" />, color: 265 },
  { title: "Weighted Grade Calculator", path: "/education/weighted-grade-calculator", icon: <Scale className="w-5 h-5" />, color: 340 },
  { title: "Final Grade Calculator", path: "/education/final-grade-calculator", icon: <GraduationCap className="w-5 h-5" />, color: 152 },
  { title: "Random Number Generator", path: "/math/random-number-generator", icon: <Shuffle className="w-5 h-5" />, color: 25 },
];

// ── Main Component ──
export default function FractionCalculator() {
  const [whole1, setWhole1] = useState("1");
  const [num1, setNum1] = useState("1");
  const [den1, setDen1] = useState("2");
  const [op, setOp] = useState<Op>("+");
  const [whole2, setWhole2] = useState("");
  const [num2, setNum2] = useState("3");
  const [den2, setDen2] = useState("4");
  const [copied, setCopied] = useState("");
  const [copyError, setCopyError] = useState("");

  const { result, error } = useMemo(() => {
    const fields = [
      parseIntField(whole1, "first whole part", true),
      parseIntField(num1, "first numerator", false),
      parseIntField(den1, "first denominator", false),
      parseIntField(whole2, "second whole part", true),
      parseIntField(num2, "second numerator", false),
      parseIntField(den2, "second denominator", false),
    ];
    const bad = fields.find(f => f.error);
    if (bad) return { result: null, error: bad.error };
    const [w1, n1, d1, w2, n2, d2] = fields.map(f => f.value);

    const a = toImproper(w1, n1, d1, "first");
    if (a.error) return { result: null, error: a.error };
    const b = toImproper(w2, n2, d2, "second");
    if (b.error) return { result: null, error: b.error };
    if (op === "÷" && b.n === 0)
      return { result: null, error: "You cannot divide by a fraction equal to 0 — division by zero is undefined." };

    const steps: string[] = [];
    const orig1 = w1 !== 0 ? `${w1} ${n1}/${d1}` : `${n1}/${d1}`;
    const orig2 = w2 !== 0 ? `${w2} ${n2}/${d2}` : `${n2}/${d2}`;
    if (w1 !== 0 || w2 !== 0)
      steps.push(`Convert to improper fractions: ${orig1} = ${fracStr(a.n, a.d)} and ${orig2} = ${fracStr(b.n, b.d)}.`);

    let rawN: number, rawD: number;
    if (op === "+" || op === "−") {
      const lcm = (a.d / gcd(a.d, b.d)) * b.d;
      const sa = a.n * (lcm / a.d), sb = b.n * (lcm / b.d);
      if (a.d !== b.d)
        steps.push(`Find a common denominator: the least common multiple of ${a.d} and ${b.d} is ${lcm}, so ${fracStr(a.n, a.d)} = ${fracStr(sa, lcm)} and ${fracStr(b.n, b.d)} = ${fracStr(sb, lcm)}.`);
      rawN = op === "+" ? sa + sb : sa - sb;
      rawD = lcm;
      steps.push(`${op === "+" ? "Add" : "Subtract"} the numerators over ${lcm}: ${sa} ${op} ${sb} = ${rawN}, giving ${fracStr(rawN, rawD)}.`);
    } else if (op === "×") {
      rawN = a.n * b.n; rawD = a.d * b.d;
      steps.push(`Multiply straight across: ${a.n} × ${b.n} = ${rawN} on top and ${a.d} × ${b.d} = ${rawD} on the bottom, giving ${fracStr(rawN, rawD)}.`);
    } else {
      rawN = a.n * b.d; rawD = a.d * b.n;
      steps.push(`Dividing by a fraction means multiplying by its reciprocal: ${fracStr(a.n, a.d)} ÷ ${fracStr(b.n, b.d)} = ${fracStr(a.n, a.d)} × ${fracStr(b.d, b.n)} = ${fracStr(rawN, rawD)}.`);
    }
    if (rawD < 0) { rawN = -rawN; rawD = -rawD; }
    if (!Number.isSafeInteger(rawN) || !Number.isSafeInteger(rawD))
      return { result: null, error: "Those numbers are too large to calculate exactly — try smaller values." };

    const g = gcd(rawN, rawD);
    const n = rawN / g, d = rawD / g;
    if (g > 1) steps.push(`Simplify by dividing top and bottom by their greatest common divisor, ${g}: ${fracStr(rawN, rawD)} = ${fracStr(n, d)}.`);
    else if (rawD !== 1) steps.push(`${fracStr(n, d)} is already in lowest terms (greatest common divisor 1).`);

    const mixed = mixedStr(n, d);
    if (Math.abs(n) >= d && Math.abs(n) % d !== 0)
      steps.push(`As a mixed number, ${fracStr(n, d)} = ${mixed}.`);
    const decimal = decimalStr(n, d);

    return {
      result: { expression: `${orig1} ${op} ${orig2}`, fraction: fracStr(n, d), mixed, decimal, steps },
      error: "",
    };
  }, [whole1, num1, den1, op, whole2, num2, den2]);

  const copyText = (text: string, key: string) => {
    setCopyError("");
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(key); setTimeout(() => setCopied(""), 2000); })
      .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
  };
  const copyResult = () => {
    if (!result) return;
    copyText(`${result.expression} = ${result.fraction} = ${result.mixed} ${result.decimal.exact ? "=" : "≈"} ${result.decimal.text}`, "result");
  };

  const fractionInputs = (
    label: string, whole: string, setWhole: (v: string) => void,
    num: string, setNum: (v: string) => void, den: string, setDen: (v: string) => void,
  ) => (
    <div>
      <span className="text-sm font-semibold text-muted-foreground mb-1.5 block">{label}</span>
      <div className="flex items-center gap-2">
        <input type="number" step="1" placeholder="Whole" aria-label={`${label} whole part (optional)`} className="tool-calc-input w-20 text-center text-sm" value={whole} onChange={e => setWhole(e.target.value)} />
        <div className="flex flex-col items-center gap-1">
          <input type="number" step="1" aria-label={`${label} numerator`} className="tool-calc-input w-20 text-center text-sm" value={num} onChange={e => setNum(e.target.value)} />
          <div className="w-full border-t-2 border-foreground/40" />
          <input type="number" step="1" aria-label={`${label} denominator`} className="tool-calc-input w-20 text-center text-sm" value={den} onChange={e => setDen(e.target.value)} />
        </div>
      </div>
      <span className="text-xs text-muted-foreground mt-1 block">Whole part optional — leave blank for a plain fraction.</span>
    </div>
  );

  return (
    <Layout>
      <SEO
        title="Fraction Calculator: Add, Subtract, Multiply, Divide | US Online Tools"
        description="Fraction calculator: add, subtract, multiply and divide fractions and mixed numbers with step-by-step working, simplified result and decimal. Free online."
      />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/math" className="text-muted-foreground hover:text-foreground transition-colors">Math &amp; Calculators</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Fraction Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-10">
            <section>
              <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Calculator className="w-3.5 h-3.5" /> Math &amp; Calculators
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">Fraction Calculator</h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">Add, subtract, multiply and divide fractions and mixed numbers — with the step-by-step working, the simplified answer, and the decimal, all free and instant.</p>
            </section>

            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0"><Zap className="w-5 h-5 text-primary" /></div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">The example adds 1 1/2 + 3/4 — change any number or the operation and the answer updates as you type.</p>
              </div>
            </section>

            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 217 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Two Fractions, One Operation</h3>
                </div>

                <div className="flex flex-wrap items-start gap-4 mb-5">
                  {fractionInputs("First fraction", whole1, setWhole1, num1, setNum1, den1, setDen1)}
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Operation</label>
                    <select aria-label="Operation" className="tool-calc-input w-20 text-center text-lg font-black" value={op} onChange={e => setOp(e.target.value as Op)}>
                      <option value="+">+</option>
                      <option value="−">−</option>
                      <option value="×">×</option>
                      <option value="÷">÷</option>
                    </select>
                  </div>
                  {fractionInputs("Second fraction", whole2, setWhole2, num2, setNum2, den2, setDen2)}
                </div>

                {error && <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{error}</div>}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Simplified Fraction</div>
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{result ? result.fraction : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Mixed Number</div>
                    <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">{result ? result.mixed : "--"}</div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Decimal</div>
                    <div className="text-2xl font-black text-foreground">{result ? `${result.decimal.exact ? "" : "≈ "}${result.decimal.text}` : "--"}</div>
                  </div>
                </div>

                {result && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <div className="text-sm text-foreground/80 leading-relaxed">
                        <p className="mb-2"><strong>{result.expression} = {result.fraction}</strong>{result.mixed !== result.fraction ? <> = <strong>{result.mixed}</strong></> : null} {result.decimal.exact ? "=" : "≈"} {result.decimal.text}.</p>
                        <ol className="space-y-1 ml-4 list-decimal">
                          {result.steps.map((step, i) => <li key={i}>{step}</li>)}
                        </ol>
                      </div>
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
                  <div><h4 className="font-bold text-foreground mb-1">Mixed Numbers First</h4><p className="text-muted-foreground text-sm leading-relaxed">A mixed number becomes an improper fraction: multiply the whole part by the denominator and add the numerator. So 1 1/2 = (1 × 2 + 1)/2 = 3/2. Leave the whole part blank for a plain fraction.</p></div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div><h4 className="font-bold text-foreground mb-1">The Four Operations</h4><p className="text-muted-foreground text-sm leading-relaxed">Add and subtract over a common denominator — the least common multiple of the two denominators. Multiply straight across, top × top and bottom × bottom. Divide by flipping the second fraction (its reciprocal) and multiplying.</p></div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div><h4 className="font-bold text-foreground mb-1">Worked Example</h4><p className="text-muted-foreground text-sm leading-relaxed">The prefilled example: 1 1/2 + 3/4 = 3/2 + 3/4. The common denominator of 2 and 4 is 4, so 3/2 = 6/4 and 6/4 + 3/4 = <strong className="text-foreground">9/4 = 2 1/4 = 2.25</strong>.</p></div>
                </div>
              </div>
            </section>

            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">Fractions Without the Headache</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Fractions show up in recipes (1 1/2 cups plus 3/4 cup), measurements, and homework. The two rules that cause most mistakes: you cannot add fractions until the denominators match, and dividing means flipping the second fraction — not the first. This calculator shows each step so you can check your own working, and every answer is reduced to lowest terms using exact integer arithmetic, never rounded decimals.
                </p>
                <ul className="space-y-2 ml-1">
{[ "Answers are simplified by the greatest common divisor, every time", "Improper results are also shown as mixed numbers and decimals", "A repeating decimal (like 1/3 ≈ 0.333333) is marked with ≈", "Denominators must be positive whole numbers — never 0", ].map((item, i) => (
                    <li key={i} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" /><span>{item}</span></li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
{[ { icon: <Zap className="w-4 h-4" />, text: "Instant answer with step-by-step working" }, { icon: <Calculator className="w-4 h-4" />, text: "Add, subtract, multiply and divide" }, { icon: <Shield className="w-4 h-4" />, text: "No data collection — runs in your browser" }, { icon: <Smartphone className="w-4 h-4" />, text: "Homework help from your phone" }, { icon: <Clock className="w-4 h-4" />, text: "Mixed numbers and plain fractions" }, { icon: <Copy className="w-4 h-4" />, text: "Copy the result with one click" }, ].map((item, i) => (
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
                <FaqItem q="How do you add fractions with different denominators?" a="Rewrite both fractions over a common denominator — ideally the least common multiple of the denominators — then add the numerators. Example: 3/2 + 3/4 = 6/4 + 3/4 = 9/4 = 2 1/4." />
                <FaqItem q="How do you divide fractions?" a="Flip the second fraction (swap its numerator and denominator) and multiply. Example: 3/4 ÷ 2/3 = 3/4 × 3/2 = 9/8 = 1 1/8. Dividing by a fraction equal to 0 is undefined." />
                <FaqItem q="How do I enter a mixed number like 1 1/2?" a="Put 1 in the whole-part box, 1 in the numerator and 2 in the denominator. For a plain fraction such as 3/4, leave the whole part blank. For a negative mixed number, put the minus sign on the whole part: −1 1/2." />
                <FaqItem q="Why can't the denominator be 0?" a="A fraction means division by the denominator, and division by zero is undefined — there is no number that 0 multiplies into the numerator. The calculator flags a 0 denominator instead of showing a wrong answer." />
              </div>
            </section>

            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">More Math Tools</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">Try the percentage calculator for percent of, change and difference, or the percent error calculator for lab work.</p>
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
                    </Link>))}
                </div>
              </div>
              <div className="bg-card border border-border rounded-2xl p-5">
                <h3 className="text-lg font-black text-foreground tracking-tight mb-2">Share This Tool</h3>
                <p className="text-sm text-muted-foreground mb-4">Help someone stuck on fraction homework.</p>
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
