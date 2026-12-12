import { useState, useMemo } from "react";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight, ChevronDown, ArrowRight,
  Zap, CheckCircle2, Smartphone, Shield, Clock,
  CalendarDays, Calculator, Lightbulb, Copy, Check,
  Briefcase, Landmark, Flag, Calendar,
} from "lucide-react";

// ── Calculator Logic ──
// All day math uses UTC midnights, so daylight-saving changes never add or
// drop a day. US federal holidays are computed programmatically from the
// current federal schedule (see federalHolidaysForYear), not from a fixed
// table, so any year can be calculated. Juneteenth is included from 2021
// (the year it became a federal holiday); historical schedule changes
// before 2021 are not modeled, so treat pre-2021 results as applying
// today's rules retroactively. Inauguration Day (a DC-area federal
// holiday, every 4 years) is not included.
interface DateParts { y: number; m: number; d: number }
const DAY_MS = 86400000;
const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y: number, m: number) => [31, isLeapYear(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

function parseDateParts(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  if (parts.m < 1 || parts.m > 12 || parts.d < 1 || parts.d > daysInMonth(parts.y, parts.m)) return null;
  return parts;
}

interface Holiday {
  name: string;
  /** UTC midnight of the observed date (the weekday the holiday is taken). */
  observedMs: number;
  /** UTC midnight of the actual calendar date, when it differs. */
  actualMs: number;
}

// nth occurrence of a weekday in a month, e.g. 3rd Monday. weekday: 0=Sun.
function nthWeekdayOfMonth(year: number, month: number, weekday: number, n: number): number {
  const firstMs = Date.UTC(year, month - 1, 1);
  const firstWeekday = new Date(firstMs).getUTCDay();
  const offset = (weekday - firstWeekday + 7) % 7;
  return firstMs + (offset + (n - 1) * 7) * DAY_MS;
}

function lastWeekdayOfMonth(year: number, month: number, weekday: number): number {
  const lastMs = Date.UTC(year, month, 0); // last day of `month`
  const lastWeekday = new Date(lastMs).getUTCDay();
  const offset = (lastWeekday - weekday + 7) % 7;
  return lastMs - offset * DAY_MS;
}

// Fixed-date holiday with the federal observed shift: if it falls on a
// Saturday it is observed the Friday before; on a Sunday, the Monday after.
function fixedHoliday(name: string, year: number, month: number, day: number): Holiday {
  const actualMs = Date.UTC(year, month - 1, day);
  const weekday = new Date(actualMs).getUTCDay();
  const observedMs = weekday === 6 ? actualMs - DAY_MS : weekday === 0 ? actualMs + DAY_MS : actualMs;
  return { name, observedMs, actualMs };
}

function federalHolidaysForYear(year: number): Holiday[] {
  const weekdayHoliday = (name: string, ms: number): Holiday => ({ name, observedMs: ms, actualMs: ms });
  const holidays: Holiday[] = [
    fixedHoliday("New Year's Day", year, 1, 1),
    weekdayHoliday("Martin Luther King Jr. Day", nthWeekdayOfMonth(year, 1, 1, 3)),
    weekdayHoliday("Presidents' Day (Washington's Birthday)", nthWeekdayOfMonth(year, 2, 1, 3)),
    weekdayHoliday("Memorial Day", lastWeekdayOfMonth(year, 5, 1)),
  ];
  if (year >= 2021) holidays.push(fixedHoliday("Juneteenth National Independence Day", year, 6, 19));
  holidays.push(
    fixedHoliday("Independence Day", year, 7, 4),
    weekdayHoliday("Labor Day", nthWeekdayOfMonth(year, 9, 1, 1)),
    weekdayHoliday("Columbus Day", nthWeekdayOfMonth(year, 10, 1, 2)),
    fixedHoliday("Veterans Day", year, 11, 11),
    weekdayHoliday("Thanksgiving Day", nthWeekdayOfMonth(year, 11, 4, 4)),
    fixedHoliday("Christmas Day", year, 12, 25),
  );
  return holidays;
}

interface BusinessResult {
  businessDays: number;
  calendarDays: number;
  weekendDays: number;
  holidays: Holiday[];
}

function useBusinessDaysCalc() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [includeStart, setIncludeStart] = useState(true);
  const [includeEnd, setIncludeEnd] = useState(true);

  const { result, error } = useMemo<{ result: BusinessResult | null; error: string }>(() => {
    if (!startDate && !endDate) return { result: null, error: "" };
    if (!startDate || !endDate) return { result: null, error: "Pick both a start date and an end date." };
    const start = parseDateParts(startDate);
    const end = parseDateParts(endDate);
    if (!start || !end) return { result: null, error: "Please enter valid calendar dates." };

    const startMs = Date.UTC(start.y, start.m - 1, start.d);
    const endMs = Date.UTC(end.y, end.m - 1, end.d);
    if (endMs < startMs) return { result: null, error: "The end date must be on or after the start date." };
    if (end.y - start.y > 200) return { result: null, error: "Please choose a range of 200 years or less." };

    // Counted range, after applying the include/exclude options.
    const loMs = startMs + (includeStart ? 0 : DAY_MS);
    const hiMs = endMs - (includeEnd ? 0 : DAY_MS);
    if (loMs > hiMs) {
      return { result: { businessDays: 0, calendarDays: 0, weekendDays: 0, holidays: [] }, error: "" };
    }

    const calendarDays = Math.round((hiMs - loMs) / DAY_MS) + 1;
    // Weekdays: whole weeks contribute 5 each; only the remainder is walked.
    let weekdays = Math.floor(calendarDays / 7) * 5;
    for (let i = 0; i < calendarDays % 7; i++) {
      const day = new Date(loMs + (Math.floor(calendarDays / 7) * 7 + i) * DAY_MS).getUTCDay();
      if (day !== 0 && day !== 6) weekdays++;
    }

    // Generate one year either side so an observed date that shifts across
    // a year boundary (e.g. Jan 1 on a Saturday, observed Dec 31) is caught.
    const holidays: Holiday[] = [];
    for (let year = start.y - 1; year <= end.y + 1; year++) {
      for (const holiday of federalHolidaysForYear(year)) {
        if (holiday.observedMs >= loMs && holiday.observedMs <= hiMs) holidays.push(holiday);
      }
    }
    holidays.sort((a, b) => a.observedMs - b.observedMs);

    // Observed dates always fall on a weekday, so each one removes exactly
    // one business day.
    const businessDays = Math.max(0, weekdays - holidays.length);
    return {
      result: { businessDays, calendarDays, weekendDays: calendarDays - weekdays, holidays },
      error: "",
    };
  }, [startDate, endDate, includeStart, includeEnd]);

  return {
    startDate, setStartDate, endDate, setEndDate,
    includeStart, setIncludeStart, includeEnd, setIncludeEnd,
    result, error,
  };
}

const fmtDate = (ms: number) =>
  new Date(ms).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });

// ── Result Insight Component ──
function ResultInsight({ result }: { result: BusinessResult | null }) {
  if (!result) return null;
  const fmt = (n: number) => n.toLocaleString("en-US");
  const message = `Your range contains ${fmt(result.businessDays)} business day${result.businessDays !== 1 ? "s" : ""} out of ${fmt(result.calendarDays)} calendar day${result.calendarDays !== 1 ? "s" : ""} counted — ${fmt(result.weekendDays)} weekend day${result.weekendDays !== 1 ? "s" : ""} and ${fmt(result.holidays.length)} US federal holiday${result.holidays.length !== 1 ? "s" : ""} were excluded.`;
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
  { title: "Date Difference Calculator", path: "/time-date/date-difference-calculator", icon: <CalendarDays className="w-5 h-5" />, color: 35 },
  { title: "Age Calculator", path: "/time-date/online-age-calculator", icon: <Calendar className="w-5 h-5" />, color: 340 },
  { title: "Salary Calculator", path: "/finance/online-salary-calculator", icon: <Briefcase className="w-5 h-5" />, color: 152 },
  { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Calculator className="w-5 h-5" />, color: 45 },
];

// ── Main Component ──
export default function BusinessDaysCalculator() {
  const calc = useBusinessDaysCalc();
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
    return n.toLocaleString("en-US");
  };

  const shownHolidays = calc.result ? calc.result.holidays.slice(0, 200) : [];

  return (
    <Layout>
      <SEO
        title="Business Days Calculator - Free Online Working Days Calculator with US Federal Holidays"
        description="Free online business days calculator. Count working days between two dates excluding weekends and US federal holidays, with observed-holiday shifts and a holiday list. Instant results, no signup required."
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">

        {/* ── BREADCRUMB ── */}
        <nav className="flex items-center text-sm font-bold uppercase tracking-wider mb-8">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <Link href="/category/time-date" className="text-muted-foreground hover:text-foreground transition-colors">Time & Date</Link>
          <ChevronRight className="w-4 h-4 mx-2 text-primary" strokeWidth={3} />
          <span className="text-foreground">Business Days Calculator</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* ── LEFT COLUMN (Main Content) ── */}
          <div className="lg:col-span-2 space-y-10">

            {/* ── 1. PAGE HEADER ── */}
            <section>
              <div className="inline-flex items-center gap-1.5 bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold text-xs uppercase tracking-widest px-3 py-1.5 rounded-full mb-4">
                <Briefcase className="w-3.5 h-3.5" />
                Time & Date
              </div>
              <h1 className="text-4xl md:text-5xl font-black text-foreground tracking-tight leading-[1.1] mb-3">
                Business Days Calculator
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Count the working days between two dates, excluding Saturdays, Sundays, and US federal holidays — including observed Friday/Monday shifts when a holiday falls on a weekend. Free, instant, and no signup needed.
              </p>
            </section>

            {/* ── 2. QUICK ACTION ── */}
            <section className="flex items-center gap-3 p-4 rounded-xl bg-primary/5 border border-primary/15">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm">Get instant results</p>
                <p className="text-muted-foreground text-sm">Pick your start and end dates below — results update automatically. No button needed.</p>
              </div>
            </section>

            {/* ── 3. TOOL SECTION ── */}
            <section className="space-y-5">
              <div className="tool-calc-card" style={{ "--calc-hue": 217 } as React.CSSProperties}>
                <div className="flex items-center gap-3 mb-5">
                  <div className="tool-calc-number">1</div>
                  <h3 className="text-lg font-bold text-foreground">Business Days Calculator</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">Start Date</label>
                    <input
                      type="date"
                      className="tool-calc-input w-full"
                      value={calc.startDate}
                      onChange={e => calc.setStartDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-semibold text-muted-foreground mb-1.5 block">End Date</label>
                    <input
                      type="date"
                      className="tool-calc-input w-full"
                      value={calc.endDate}
                      onChange={e => calc.setEndDate(e.target.value)}
                    />
                  </div>
                </div>

                {/* Include / exclude options */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-primary"
                      checked={calc.includeStart}
                      onChange={e => calc.setIncludeStart(e.target.checked)}
                    />
                    <span className="text-sm font-semibold text-foreground">Include start date</span>
                  </label>
                  <label className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-4 h-4 accent-primary"
                      checked={calc.includeEnd}
                      onChange={e => calc.setIncludeEnd(e.target.checked)}
                    />
                    <span className="text-sm font-semibold text-foreground">Include end date</span>
                  </label>
                </div>

                {calc.error && (
                  <div role="alert" className="mb-4 bg-red-500/10 border-2 border-red-500/30 text-red-600 dark:text-red-400 rounded-xl px-4 py-3 text-sm font-bold">{calc.error}</div>
                )}

                {/* Results */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Business Days</div>
                    <div className="text-lg font-black text-blue-600 dark:text-blue-400">
                      {calc.result ? fmt(calc.result.businessDays) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Calendar Days</div>
                    <div className="text-lg font-black text-amber-600 dark:text-amber-400">
                      {calc.result ? fmt(calc.result.calendarDays) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Weekend Days</div>
                    <div className="text-lg font-black text-purple-600 dark:text-purple-400">
                      {calc.result ? fmt(calc.result.weekendDays) : "--"}
                    </div>
                  </div>
                  <div className="tool-calc-result text-center">
                    <div className="text-xs font-semibold text-muted-foreground mb-1 uppercase tracking-wider">Federal Holidays</div>
                    <div className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                      {calc.result ? fmt(calc.result.holidays.length) : "--"}
                    </div>
                  </div>
                </div>

                <p className="mt-3 text-xs text-muted-foreground">
                  Holidays follow the current US federal schedule, computed for any year you enter: Juneteenth is included from 2021 onward, and historical schedule changes before 2021 are not modeled. Inauguration Day (DC area only) and state holidays are not included.
                </p>

                {/* Holidays in range */}
                {calc.result && calc.result.holidays.length > 0 && (
                  <div className="mt-5">
                    <h4 className="text-sm font-bold text-foreground mb-2 flex items-center gap-2">
                      <Flag className="w-4 h-4 text-primary" />
                      US federal holidays in this range ({fmt(calc.result.holidays.length)})
                    </h4>
                    <ul className="space-y-1.5">
                      {shownHolidays.map((holiday, i) => (
                        <li key={`${holiday.name}-${holiday.observedMs}-${i}`} className="flex flex-wrap items-baseline gap-x-2 text-sm p-2.5 rounded-lg bg-muted/50">
                          <span className="font-semibold text-foreground">{holiday.name}</span>
                          <span className="text-muted-foreground">{fmtDate(holiday.observedMs)}</span>
                          {holiday.observedMs !== holiday.actualMs && (
                            <span className="text-xs text-muted-foreground">(observed; actual date {fmtDate(holiday.actualMs)})</span>
                          )}
                        </li>
                      ))}
                    </ul>
                    {calc.result.holidays.length > shownHolidays.length && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Showing the first {shownHolidays.length} of {fmt(calc.result.holidays.length)} holidays.
                      </p>
                    )}
                  </div>
                )}

                <ResultInsight result={calc.result} />
              </div>
            </section>

            {/* ── 5. HOW IT WORKS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">How It Works</h2>
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Pick Your Dates</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Choose a start and end date, and decide whether each endpoint counts. Both are included by default — uncheck one if, for example, you are counting working days <em>after</em> today up to a deadline.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Weekends and Holidays Removed</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">Saturdays and Sundays are excluded, along with the 11 US federal holidays: New Year's Day, Martin Luther King Jr. Day, Presidents' Day, Memorial Day, Juneteenth, Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving, and Christmas Day.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
                  <div>
                    <h4 className="font-bold text-foreground mb-1">Observed Shifts Applied</h4>
                    <p className="text-muted-foreground text-sm leading-relaxed">When a fixed-date holiday falls on a Saturday, federal employees observe it the Friday before; on a Sunday, the Monday after. This calculator excludes the observed weekday, and lists it with a note showing the actual date.</p>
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
                    <h4 className="font-bold text-foreground text-sm">Christmas Week 2025</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Monday Dec 22 to Monday Dec 29, 2025, both dates included, is 8 calendar days but only <strong className="text-foreground">5 business days</strong> — the weekend and Christmas Day (Thursday Dec 25) come out.</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Briefcase className="w-4 h-4 text-emerald-500" />
                    <h4 className="font-bold text-foreground text-sm">Project Timeline</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">A six-week project window rarely contains 30 working days once a federal holiday lands inside it. Count the real business days before promising a delivery date.</p>
                </div>
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-purple-500" />
                    <h4 className="font-bold text-foreground text-sm">Shipping Estimates</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">"Ships in 5 business days" ordered the Friday before Labor Day means the following Monday at the earliest — weekends and the holiday do not count.</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/15">
                  <div className="flex items-center gap-2 mb-2">
                    <CalendarDays className="w-4 h-4 text-amber-500" />
                    <h4 className="font-bold text-foreground text-sm">PTO Planning</h4>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">Taking the week of Thanksgiving off usually costs only 4 PTO days, because Thanksgiving Day itself is already a federal holiday.</p>
                </div>
              </div>
            </section>

            {/* ── 7. BENEFITS ── */}
            <section className="bg-card border border-border rounded-2xl p-6 md:p-8">
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-6">Why Use This Calculator?</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: <Zap className="w-4 h-4" />, text: "Instant working-day count as you pick dates" },
                  { icon: <Flag className="w-4 h-4" />, text: "All 11 US federal holidays excluded automatically" },
                  { icon: <CheckCircle2 className="w-4 h-4" />, text: "Observed Friday/Monday holiday shifts handled" },
                  { icon: <Shield className="w-4 h-4" />, text: "No data collection or tracking — runs in your browser" },
                  { icon: <Smartphone className="w-4 h-4" />, text: "Fully responsive and works on all devices" },
                  { icon: <CalendarDays className="w-4 h-4" />, text: "Include or exclude either endpoint" },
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
              <h2 className="text-2xl font-black text-foreground tracking-tight mb-4">How Many Business Days Are Between Two Dates?</h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed text-[15px]">
                <p>
                  A business day (also called a working day) is a Monday through Friday that is not a public holiday. Counting them by hand across a long range is error-prone: months have different lengths, holidays move each year, and fixed-date holidays shift to a Friday or Monday when they land on a weekend. This free business days calculator handles all of that automatically for US federal holidays.
                </p>
                <p>
                  The 11 US federal holidays are New Year's Day (January 1), Martin Luther King Jr. Day (third Monday in January), Presidents' Day (third Monday in February), Memorial Day (last Monday in May), Juneteenth (June 19, a federal holiday since 2021), Independence Day (July 4), Labor Day (first Monday in September), Columbus Day (second Monday in October), Veterans Day (November 11), Thanksgiving (fourth Thursday in November), and Christmas Day (December 25). Holidays are computed from these rules for whatever year you enter, rather than read from a fixed table.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">Include or Exclude the Endpoints?</h3>
                <p>
                  Different contracts count differently. "Within 10 business days of signing" usually excludes the signing day, while a project running "Monday through Friday" includes both. Use the two checkboxes to match your convention — both dates are included by default.
                </p>

                <h3 className="text-xl font-bold text-foreground pt-2">When Should You Use a Business Days Calculator?</h3>
                <ul className="space-y-2 ml-1">
                  {[
                    "Setting project deadlines that skip weekends and federal holidays",
                    "Working out delivery or processing times quoted in business days",
                    "Counting PTO or leave days between two dates",
                    "Checking contract, filing, or payment deadlines defined in business days",
                    "Planning payroll periods and work schedules",
                    "Estimating how many working days are left in a month, quarter, or year",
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
                  q="Which holidays does this calculator exclude?"
                  a="The 11 US federal holidays: New Year's Day, Martin Luther King Jr. Day, Presidents' Day, Memorial Day, Juneteenth (from 2021), Independence Day, Labor Day, Columbus Day, Veterans Day, Thanksgiving, and Christmas Day. State holidays and company holidays are not included, as they vary."
                />
                <FaqItem
                  q="What happens when a holiday falls on a weekend?"
                  a="The federal observed shift applies: a fixed-date holiday on a Saturday is observed the Friday before, and on a Sunday the Monday after. That observed weekday is excluded from the count and shown in the holiday list with its actual date noted."
                />
                <FaqItem
                  q="Are the start and end dates counted?"
                  a="By default, yes — both endpoints are included. Uncheck 'Include start date' or 'Include end date' to exclude either one, which is the usual convention for deadlines counted from a given day."
                />
                <FaqItem
                  q="Which years does the calculator cover?"
                  a="Holidays are computed from the current federal rules for any year you enter, with Juneteenth included from 2021 onward. Historical schedule changes before 2021 are not modeled, so results for earlier years apply today's rules retroactively."
                />
                <FaqItem
                  q="How many business days are in a typical year?"
                  a="A year has about 260-262 weekdays, and removing the 11 federal holidays leaves roughly 249-251 business days, depending on how the calendar falls."
                />
                <FaqItem
                  q="Is this business days calculator free to use?"
                  a="100% free with no ads, no signup, and no data collection. The entire calculation runs in your browser — your dates never leave your device."
                />
              </div>
            </section>

            {/* ── 11. FINAL CTA ── */}
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-8 text-primary-foreground">
              <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10">
                <h2 className="text-2xl font-black tracking-tight mb-2">Need More Date & Time Tools?</h2>
                <p className="text-primary-foreground/80 mb-6 max-w-lg">
                  Explore 400+ free tools including date difference calculators, age calculators, and more — all free, all instant.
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
                <p className="text-sm text-muted-foreground mb-4">Help others count working days between dates easily.</p>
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
