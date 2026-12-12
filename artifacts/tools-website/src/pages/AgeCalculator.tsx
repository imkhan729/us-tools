import { useState } from "react";
import { ToolPageLayout } from "@/components/ToolPageLayout";
import { format } from "date-fns";
import { CalendarDays, Gift, Clock, Hash, Copy, Check } from "lucide-react";

// Calendar-date helpers: all math is on (year, month, day) parts / UTC midnights,
// so daylight-saving changes can never shift a day count.
// Leap-day convention: a Feb 29 birthday is observed on Feb 28 in non-leap years.
interface DateParts { y: number; m: number; d: number }
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y: number, m: number) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
function parseDateParts(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
  if (parts.m < 1 || parts.m > 12 || parts.d < 1 || parts.d > daysInMonth(parts.y, parts.m)) return null;
  return parts;
}
const toUtcMs = (p: DateParts) => Date.UTC(p.y, p.m - 1, p.d);
const cmpParts = (a: DateParts, b: DateParts) => toUtcMs(a) - toUtcMs(b);
const addYearsClamped = (p: DateParts, years: number): DateParts => {
  const y = p.y + years;
  return { y, m: p.m, d: Math.min(p.d, daysInMonth(y, p.m)) }; // Feb 29 -> Feb 28 in non-leap years
};
const addMonthsClamped = (p: DateParts, months: number): DateParts => {
  const total = p.y * 12 + (p.m - 1) + months;
  const y = Math.floor(total / 12), m = (total % 12) + 1;
  return { y, m, d: Math.min(p.d, daysInMonth(y, m)) };
};
const partsToDate = (p: DateParts) => new Date(p.y, p.m - 1, p.d);
import { motion } from "framer-motion";

export default function AgeCalculator() {
  const [birthDate, setBirthDate] = useState("");
  const [compareDate, setCompareDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const calculateAge = () => {
    if (!birthDate || !compareDate) return null;
    const start = parseDateParts(birthDate);
    const end = parseDateParts(compareDate);
    if (!start || !end) return { error: "Please enter valid dates." };
    const now = new Date();
    const today: DateParts = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    if (cmpParts(start, today) > 0) return { error: "Date of birth cannot be in the future." };
    if (cmpParts(start, end) > 0) return { error: "Birth date must be on or before the compare date." };

    let years = end.y - start.y;
    if (cmpParts(addYearsClamped(start, years), end) > 0) years -= 1;
    const afterYears = addYearsClamped(start, years);
    let months = (end.y - afterYears.y) * 12 + (end.m - afterYears.m);
    if (cmpParts(addMonthsClamped(afterYears, months), end) > 0) months -= 1;
    const afterMonths = addMonthsClamped(afterYears, months);
    const days = Math.round((toUtcMs(end) - toUtcMs(afterMonths)) / 86400000);
    const totalMonths = years * 12 + months;
    const totalDays = Math.round((toUtcMs(end) - toUtcMs(start)) / 86400000);

    // Next birthday: this year's observed birthday if it is today or still ahead
    // (0 days away on the birthday itself), otherwise next year's.
    let nextBirthdayParts = addYearsClamped(start, end.y - start.y);
    if (cmpParts(nextBirthdayParts, end) < 0) nextBirthdayParts = addYearsClamped(start, end.y - start.y + 1);
    const daysToBirthday = Math.round((toUtcMs(nextBirthdayParts) - toUtcMs(end)) / 86400000);
    const turningAge = nextBirthdayParts.y - start.y;
    const isLeapDayBirthday = start.m === 2 && start.d === 29;

    return { years, months, days, totalMonths, totalDays, daysToBirthday, nextBirthday: partsToDate(nextBirthdayParts), turningAge, isLeapDayBirthday };
  };

  const stats = calculateAge();

  const ToolUI = (
    <div className="space-y-8">
      {/* Inputs */}
      <div className="glass-card p-8 rounded-3xl grid grid-cols-1 md:grid-cols-2 gap-8 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-teal-500 to-emerald-400"></div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-emerald-400 uppercase tracking-wider">Date of Birth</label>
          <div className="relative">
            <CalendarDays className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input 
              type="date" 
              className="glass-input w-full pl-12 pr-4 py-4 text-lg"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-muted-foreground uppercase tracking-wider">Age at the Date of</label>
          <div className="relative">
            <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <input 
              type="date" 
              className="glass-input w-full pl-12 pr-4 py-4 text-lg"
              value={compareDate}
              onChange={(e) => setCompareDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {stats && !('error' in stats) ? (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Main Age */}
          <div className="lg:col-span-2 glass-card p-8 rounded-3xl flex flex-col justify-center border border-emerald-500/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
            <h3 className="text-xl font-medium text-muted-foreground mb-6">Exact Age</h3>
            <div className="flex flex-wrap items-baseline gap-4 md:gap-8">
              <div className="text-center">
                <span className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60">
                  {stats.years}
                </span>
                <span className="block text-lg font-medium text-emerald-400 mt-2">Years</span>
              </div>
              <div className="text-center">
                <span className="text-5xl md:text-6xl font-black text-white/80">
                  {stats.months}
                </span>
                <span className="block text-base font-medium text-muted-foreground mt-2">Months</span>
              </div>
              <div className="text-center">
                <span className="text-5xl md:text-6xl font-black text-white/80">
                  {stats.days}
                </span>
                <span className="block text-base font-medium text-muted-foreground mt-2">Days</span>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Next Birthday */}
            <div className="glass-card p-6 rounded-3xl bg-gradient-to-br from-pink-500/10 to-purple-500/10 border-pink-500/20">
              <div className="flex items-center space-x-3 mb-4">
                <Gift className="w-6 h-6 text-pink-400" />
                <h3 className="font-bold text-white">Next Birthday</h3>
              </div>
              <div className="text-4xl font-black text-pink-400 mb-1">{stats.daysToBirthday}</div>
              <p className="text-sm font-medium text-muted-foreground">{stats.daysToBirthday === 0 ? "days away — happy birthday!" : stats.daysToBirthday === 1 ? "day away" : "days away"} (turning {stats.turningAge})</p>
              {stats.isLeapDayBirthday && <p className="text-xs text-muted-foreground/70 mt-2">Leap-day birthday: observed on Feb 28 in non-leap years.</p>}
              <p className="text-xs text-muted-foreground/70 mt-3 pt-3 border-t border-white/10">
                {format(stats.nextBirthday, 'EEEE, MMMM do, yyyy')}
              </p>
            </div>

            <div className="glass-card p-6 rounded-3xl">
              <button
                onClick={() => {
                  setCopyError("");
                  navigator.clipboard.writeText(`Age: ${stats.years} years, ${stats.months} months, ${stats.days} days (${stats.totalDays.toLocaleString()} total days). Next birthday in ${stats.daysToBirthday} day${stats.daysToBirthday === 1 ? "" : "s"} on ${format(stats.nextBirthday, 'MMMM do, yyyy')}.`)
                    .then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); })
                    .catch(() => setCopyError("Copy failed — your browser blocked clipboard access."));
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 text-white text-sm font-bold hover:opacity-90 transition-opacity"
              >
                {copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy Result</>}
              </button>
              {copyError && <p className="text-sm font-medium text-red-400 mt-2">{copyError}</p>}
            </div>

            {/* Extra Stats */}
            <div className="glass-card p-6 rounded-3xl">
              <div className="flex items-center space-x-3 mb-4">
                <Hash className="w-6 h-6 text-blue-400" />
                <h3 className="font-bold text-white">Total Time</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-muted-foreground">Total Months:</span>
                  <span className="text-white font-medium">{stats.totalMonths.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Days:</span>
                  <span className="text-white font-medium">{stats.totalDays.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ) : stats && 'error' in stats ? (
        <div className="glass-card p-6 rounded-2xl bg-red-500/10 border-red-500/20 text-red-400 text-center">
          {stats.error}
        </div>
      ) : (
        <div className="glass-card p-12 rounded-3xl text-center flex flex-col items-center justify-center opacity-50">
          <CalendarDays className="w-16 h-16 text-muted-foreground mb-4" />
          <h3 className="text-xl font-medium text-white">Enter dates to calculate age</h3>
        </div>
      )}
    </div>
  );

  return (
    <ToolPageLayout
      title="Age Calculator"
      description="Find out your exact age in years, months, and days. Countdown the days to your next birthday."
      tool={ToolUI}
      howToUse={
        <>
          <p>To calculate your age accurately:</p>
          <ol>
            <li>Select your Date of Birth in the first field.</li>
            <li>The "Age at the Date of" field defaults to today's date, but you can change it to calculate age at a specific past or future event.</li>
            <li>The tool will instantly display your precise age, total days lived, and countdown to your next birthday.</li>
          </ol>
        </>
      }
      faq={[
        { q: "Does the calculator account for leap years?", a: "Yes. Day counts use UTC calendar math, so leap years, month lengths, and daylight-saving changes never shift the result." },
        { q: "I was born on February 29. When is my next birthday?", a: "In leap years your birthday is February 29. In non-leap years this calculator observes it on February 28, and the countdown targets that date." },
        { q: "What does the countdown show on my birthday?", a: "Zero days away — the countdown targets today on your birthday, then rolls to next year's birthday the following day." },
        { q: "Can I find out how old someone was when they died?", a: "Yes. Simply put their birth date in the first field, and the date they passed away in the second field." },
      ]}
      related={[
        { title: "Date Difference Calculator", path: "/time-date/date-difference-calculator", icon: <CalendarDays className="w-5 h-5" /> },
        { title: "Ovulation Calculator", path: "/calculators/ovulation-calculator/", icon: <Gift className="w-5 h-5" /> },
        { title: "Percentage Calculator", path: "/math/online-percentage-calculator", icon: <Hash className="w-5 h-5" /> },
      ]}
    />
  );
}
