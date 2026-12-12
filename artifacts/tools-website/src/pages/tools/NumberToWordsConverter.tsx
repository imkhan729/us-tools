import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  DollarSign, Calculator, Lightbulb, Copy, Check,
  Type, Hash, Ruler, Percent, FileText, Landmark,
} from "lucide-react";

// ── Number-to-words logic ──
// Works on the digit string (not a float) so large values and cents stay exact.
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES = ["", "thousand", "million", "billion", "trillion"];

function threeDigitsToWords(n: number): string {
  const parts: string[] = [];
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds > 0) parts.push(`${ONES[hundreds]} hundred`);
  if (rest >= 20) {
    const tens = Math.floor(rest / 10);
    const ones = rest % 10;
    parts.push(ones > 0 ? `${TENS[tens]}-${ONES[ones]}` : TENS[tens]);
  } else if (rest > 0) {
    parts.push(ONES[rest]);
  }
  return parts.join(" ");
}

// integerDigits: digits only, no sign. Supports up to 999 trillion (15 digits).
function integerToWords(integerDigits: string): string {
  const digits = integerDigits.replace(/^0+(?=\d)/, "");
  if (digits === "0") return "zero";
  const groups: number[] = [];
  for (let end = digits.length; end > 0; end -= 3) {
    groups.push(parseInt(digits.slice(Math.max(0, end - 3), end), 10));
  }
  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    const words = threeDigitsToWords(groups[i]);
    parts.push(SCALES[i] ? `${words} ${SCALES[i]}` : words);
  }
  return parts.join(" ");
}

function incrementDigits(digits: string): string {
  const arr = digits.split("");
  let i = arr.length - 1;
  while (i >= 0 && arr[i] === "9") { arr[i] = "0"; i--; }
  if (i < 0) return "1" + arr.join("");
  arr[i] = String(Number(arr[i]) + 1);
  return arr.join("");
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function useNumberToWords() {
  const [input, setInput] = useState("");

  const parsed = useMemo(() => {
    const raw = input.trim().replace(/^\$/, "").replace(/,/g, "").trim();
    if (raw === "") return { error: "", warning: "", result: null };
    if (!/^-?\d+(\.\d+)?$/.test(raw)) {
      return { error: "Enter a number using digits and at most one decimal point, for example 1234.56.", warning: "", result: null };
    }
    const negative = raw.startsWith("-");
    const unsigned = negative ? raw.slice(1) : raw;
    const [intPartRaw, decPart = ""] = unsigned.split(".");
    const intPart = intPartRaw.replace(/^0+(?=\d)/, "");
    if (intPart.length > 15) {
      return { error: "That number is too large. This converter supports numbers up to 999 trillion (999,999,999,999,999).", warning: "", result: null };
    }

    // Plain words: read the decimal part digit by digit ("point five six").
    let words = integerToWords(intPart);
    if (decPart !== "") {
      words += ` point ${decPart.split("").map(d => ONES[Number(d)]).join(" ")}`;
    }
    if (negative && !(intPart === "0" && /^0*$/.test(decPart))) words = `negative ${words}`;

    // Check-writing format: round the decimal part to cents (half up).
    let checkInt = intPart;
    let cents = Number((decPart + "00").slice(0, 2));
    if (decPart.length > 2 && Number(decPart[2]) >= 5) cents += 1;
    if (cents === 100) { cents = 0; checkInt = incrementDigits(checkInt); }
    if (checkInt.length > 15) {
      return { error: "That number is too large. This converter supports numbers up to 999 trillion (999,999,999,999,999).", warning: "", result: null };
    }
    let check = `${integerToWords(checkInt)} and ${String(cents).padStart(2, "0")}/100 dollars`;
    const isZero = checkInt === "0" && cents === 0;
    if (negative && !isZero) check = `negative ${check}`;

    const warning = negative && !isZero
      ? "Negative amount: the words are shown with \"Negative\", but a check or money order is normally written for a positive amount — double-check the sign before using the check format."
      : decPart.length > 2
        ? "The check format rounds to the nearest cent, so extra decimal places were rounded."
        : "";

    return {
      error: "",
      warning,
      result: { words: capitalize(words), check: capitalize(check) },
    };
  }, [input]);

  return { input, setInput, ...parsed };
}

// ── Copy button ──
function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-xs font-bold rounded-lg hover:-translate-y-0.5 active:translate-y-0 transition-transform flex-shrink-0"
    >
      {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> {label}</>}
    </button>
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
  { title: "Length Converter", path: "/conversion/online-length-converter", icon: <Ruler className="w-5 h-5" />, color: 25 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Percent className="w-5 h-5" />, color: 45 },
  { title: "Discount Calculator", path: "/finance/discount-calculator", icon: <Calculator className="w-5 h-5" />, color: 265 },
  { title: "Salary Calculator", path: "/finance/online-salary-calculator", icon: <DollarSign className="w-5 h-5" />, color: 152 },
];

// ── Main Component ──
export default function NumberToWordsConverter() {
  const calc = useNumberToWords();
  const [copied, setCopied] = useState(false);

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
      .catch(() => {});
  };

  return (
    <Layout>
      <SEO
        title="Number to Words Converter - Write Numbers in Words for Checks | Free Online Tool"
        description="Free number to words converter. Turn any number up to 999 trillion into English words, plus the check-writing format with cents as a fraction (e.g. 1234.56 = One thousand two hundred thirty-four and 56/100 dollars). Instant, no signup."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/conversion" className="text-muted-foreground hover:text-foreground transition-colors">Conversion</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Number to Words Converter</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Type className="w-3.5 h-3.5" />
                Conversion
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Number to Words Converter
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Convert any number into English words instantly — including the exact format for writing a check, with cents written as a fraction. Supports numbers up to 999 trillion, free with no signup.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Type a number below — the words update as you type. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 217 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Number to Words Converter</h3>
                </div>

                <div className="mb-5">
                  <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Enter a number</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="1234.56"
                    className="tool-calc-input w-full"
                    value={calc.input}
                    onChange={e => calc.setInput(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">Commas and a leading $ are OK, for example $1,234.56. Maximum: 999 trillion.</p>
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}
                {!calc.error && calc.warning && (
                  <div role="alert" className="mb-4 bg-amber-500/10 border-2 border-amber-500/30 text-amber-700 dark:text-amber-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.warning}</div>
                )}

                <div className="space-y-3">
                  <div className="tool-calc-result">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">In Words</div>
                        <div className="text-lg font-black text-blue-600 dark:text-blue-400 break-words">
                          {calc.result ? calc.result.words : "--"}
                        </div>
                      </div>
                      {calc.result && <CopyButton text={calc.result.words} label="Copy" />}
                    </div>
                  </div>
                  <div className="tool-calc-result">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Check-Writing Format</div>
                        <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 break-words">
                          {calc.result ? calc.result.check : "--"}
                        </div>
                      </div>
                      {calc.result && <CopyButton text={calc.result.check} label="Copy" />}
                    </div>
                  </div>
                </div>

                {calc.result && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/20"
                  >
                    <div className="flex gap-2 items-start">
                      <Lightbulb className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-foreground/80 leading-relaxed">
                        On a check, write the check-writing format on the long line and draw a line after it so nothing can be added. The written amount is the legal amount if it ever differs from the numeric box.
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Enter Your Number</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Type any number up to 999 trillion, with or without commas, a leading $, or decimal places. The conversion happens instantly as you type.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Plain Words</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">The whole-number part is written out in groups of three — thousand, million, billion, trillion — with hyphens in compound tens like <strong className="text-foreground">thirty-four</strong>. Decimal digits are read one by one after the word "point".</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Check-Writing Format</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">For checks, the cents are written as a fraction over 100: <code className="px-1.5 py-0.5 bg-muted rounded text-xs font-mono">1234.56 = One thousand two hundred thirty-four and 56/100 dollars</code>. Amounts with extra decimal places are rounded to the nearest cent.</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 6. REAL-LIFE EXAMPLES ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Real-Life Examples</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Landmark className="w-4 h-4 text-blue-500" />
                    <h4 className="font-bold text-foreground text-sm">Writing a Check</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A rent check for <strong className="text-foreground">$1,234.56</strong> is written as <strong className="text-foreground">"One thousand two hundred thirty-four and 56/100 dollars"</strong> on the amount line.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Contracts &amp; Invoices</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Contracts often spell out amounts to prevent alteration: <strong className="text-foreground">25,000</strong> becomes <strong className="text-foreground">"Twenty-five thousand"</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Hash className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Large Numbers</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed"><strong className="text-foreground">1,000,000,000</strong> reads <strong className="text-foreground">"One billion"</strong>, and <strong className="text-foreground">2,500,000,000,000</strong> reads <strong className="text-foreground">"Two trillion five hundred billion"</strong>.</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 text-amber-500" />
                    <h4 className="font-bold text-foreground text-sm">Exact Change</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A whole-dollar amount like <strong className="text-foreground">$500</strong> is written <strong className="text-foreground">"Five hundred and 00/100 dollars"</strong> — never leave the cents blank on a check.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Converter?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant conversion as you type" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Correct check format with cents as xx/100" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Works perfectly on mobile devices" },
                  { icon: <Clock className="w-4 h-4" />, text: "One-click copy for both formats" },
                  { icon: <Calculator className="w-4 h-4" />, text: "Handles numbers up to 999 trillion" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How to Write a Number in Words</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  Writing numbers in words is required on checks, money orders, contracts, and many legal and financial documents, because words are much harder to alter than digits. This free converter turns any number — from a few cents to 999 trillion — into correctly spelled English words, and also gives you the standard check-writing format used in the United States.
                </p>
                <p>
                  To write an amount on a check, spell out the dollar amount, write the word "and", then write the cents as a fraction over 100. For example, $1234.56 becomes "One thousand two hundred thirty-four and 56/100 dollars". If the amount has no cents, write "00/100" so nobody can add cents later, and draw a line through any remaining space on the amount line.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Rules for Spelling Out Numbers</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Hyphenate compound numbers from twenty-one through ninety-nine (for example, forty-two)",
                    "In American English, do not put \"and\" inside the whole number — write \"one hundred five\", not \"one hundred and five\"; \"and\" is reserved for the cents on a check",
                    "Group large numbers by thousands: thousand, million, billion, trillion",
                    "Capitalize the first word when the amount starts the line on a check",
                    "If the written amount and the numeric amount on a check ever disagree, the bank uses the written amount",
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
                  q="How do I write 1234.56 in words on a check?"
                  a="Write &quot;One thousand two hundred thirty-four and 56/100 dollars&quot; on the long amount line. The dollars are spelled out, followed by &quot;and&quot;, then the cents as a fraction over 100. This converter produces that exact format for any amount you enter."
                />
                <FaqItem
                  q="How do I write a check for a whole dollar amount with no cents?"
                  a="Write the cents as 00/100, for example $500 is &quot;Five hundred and 00/100 dollars&quot;. Never leave the cents blank, because someone could add cents to the amount after you sign the check."
                />
                <FaqItem
                  q="What is the largest number this converter supports?"
                  a="Up to 999 trillion (999,999,999,999,999), plus cents. The conversion is done from the digits you type rather than a floating-point value, so large amounts and cents stay exact."
                />
                <FaqItem
                  q="Can I convert a negative number?"
                  a="Yes — the words are shown with &quot;Negative&quot; in front, for example -250 becomes &quot;Negative two hundred fifty&quot;. The tool flags this because a check or money order is normally written for a positive amount, so double-check the sign before using the check format."
                />
                <FaqItem
                  q="Should I write &quot;one hundred and five&quot; or &quot;one hundred five&quot;?"
                  a="In American English, &quot;one hundred five&quot; is standard, and &quot;and&quot; is saved for the cents in the check format (&quot;One hundred five and 00/100 dollars&quot;). British English commonly includes the &quot;and&quot;, but US banks expect the American style."
                />
                <FaqItem
                  q="Is this number to words converter free to use?"
                  a="100% free with no ads, no signup, and no data collection. It runs entirely in your browser — the numbers you enter never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Conversion Tools?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including length converters, percentage calculators, unit converters, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others write numbers in words for checks and documents.</p>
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
