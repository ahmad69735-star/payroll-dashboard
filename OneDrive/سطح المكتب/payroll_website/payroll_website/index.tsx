import React, { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Download, Upload, Trash2, Banknote, Search, RefreshCw, Printer, Users, CalendarRange, BarChart3, SlidersHorizontal } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, CartesianGrid, Legend, LabelList } from "recharts";

// ========== Utilities ==========
const SAR = (v:number)=> new Intl.NumberFormat("ar-SA", { style: "currency", currency: "SAR", maximumFractionDigits: 2 }).format(isFinite(v? v:0)? v:0);
const fmtNum = (v:number)=> new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 2 }).format(isFinite(v? v:0)? v:0);
const uuid = ()=> (typeof crypto!=='undefined' && 'randomUUID' in crypto)? crypto.randomUUID(): `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;

// ========== Types ==========
type Company = "الريادة الاحترافية" | "ورشة الريادة الاحترافية" | "العلامة الموثّرة";
const COMPANIES: Company[] = ["الريادة الاحترافية","ورشة الريادة الاحترافية","العلامة الموثّرة"];

type Row = {
  uid: string;
  employeeId: string;
  name: string;
  base: number;       // الراتب الأساسي
  allowance: number;  // البدلات
  gross: number;      // إجمالي الراتب والبدلات (base+allowance)
  deductions: number; // الخصومات
  net: number;        // صافي الراتب (gross - deductions)
  company: Company;
  cash: boolean;      // هل يستلم كاش
};

type ApprovalKey = 'ceo' | 'finance' | 'hr';
type Approval = { name: string; approved: boolean; date: string; };

// ========== Font ==========
const globalFont = `
@font-face {
  font-family: 'SSTArabic';
  src: url('/mnt/data/SSTArabic-Bold.ttf') format('truetype'), url('/fonts/SSTArabic-Bold.ttf') format('truetype');
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
:root { --app-font: 'SSTArabic', system-ui, -apple-system, 'Segoe UI', Tahoma, Arial, sans-serif; }
`;

// ========== Initial Data ==========
const CASH_DEFAULT = new Set([
  "عبدالرحمن أحمد",
  "عبدالرحمن أدهم",
  "ندى نعناعه",
  "مريم السقاف",
  "هيا طاهر",
  "ريم حسن",
  "هاجر النبوي",
  "ساجد",
]);

// قاعدة رواتب أساسية (من الشيت السابق)
const BASE_SALARY: Record<string, number> = {
  "ياسر التميمي":16000,
  "ريم الدويك":8500,
  "أحمد العباسي":8000,
  "محمد حسام":6000,
  "بسام ناجي":7000,
  "ولاء حافظ":6000,
  "إسراء النخلي":5000,
  "إسلام عبدالعزيز":6000,
  "رهف سقاف":5000,
  "عبدالرحمن عويضه":8000,
  "محمد أحمد":6500,
  "معتز طلال":6000,
  "مها داوود":8000,
  "حسن الزهراني":7000,
  "دانة أيوب":6500,
  "سيرين تركي":6000,
  "عبدالرحمن أحمد":6000,
  "عبدالرحمن أدهم":5000,
  "ندى نعناعه":8500,
  "مريم السقاف":5000,
  "هيا طاهر":4000,
  "ريم حسن":5000,
  "هاجر النبوي":8000,
  "ساجد":2000,
};

const RAW: Array<Partial<Row>> = [
  { employeeId:"1010820", name:"ياسر التميمي", gross:22000, deductions:0 },
  { employeeId:"1031120", name:"ريم الدويك", gross:12000, deductions:0 },
  { employeeId:"1050622", name:"أحمد العباسي", gross:11000, deductions:0 },
  { employeeId:"1040521", name:"محمد حسام", gross:7000, deductions:0 },
  { employeeId:"1070723", name:"بسام ناجي", gross:12000, deductions:0 },
  { employeeId:"1060722", name:"ولاء حافظ", gross:8000, deductions:0 },
  { employeeId:"1121023", name:"إسراء النخلي", gross:6500, deductions:0 },
  { employeeId:"1131123", name:"إسلام عبدالعزيز", gross:8000, deductions:0 },
  { employeeId:"1140124", name:"رهف سقاف", gross:6000, deductions:0 },
  { employeeId:"", name:"عبدالرحمن عويضه", gross:13000, deductions:0 },
  { employeeId:"1160624", name:"محمد أحمد", gross:9000, deductions:0 },
  { employeeId:"1180824", name:"معتز طلال", gross:8000, deductions:0 },
  { employeeId:"1200225", name:"مها داوود", gross:12000, deductions:0 },
  { employeeId:"1210425", name:"حسن الزهراني", gross:8000, deductions:0 },
  { employeeId:"1220425", name:"دانة أيوب", gross:8500, deductions:0 },
  { employeeId:"1230625", name:"سيرين تركي", gross:8000, deductions:0 },
  { employeeId:"1240625", name:"عبدالرحمن أحمد", gross:9000, deductions:0 },
  { employeeId:"1250625", name:"عبدالرحمن أدهم", gross:7500, deductions:0 },
  { employeeId:"1021120", name:"ندى نعناعه", gross:12000, deductions:0 },
  { employeeId:"1100823", name:"مريم السقاف", gross:6500, deductions:0 },
  { employeeId:"1090423", name:"هيا طاهر", gross:5500, deductions:0 },
  { employeeId:"1150624", name:"ريم حسن", gross:7000, deductions:0 },
  { employeeId:"1190824", name:"هاجر النبوي", gross:12000, deductions:0 },
  { employeeId:"", name:"ساجد", gross:2000, deductions:0 },
].map(r => {
  const name = r.name ?? "";
  const gross = (r as any).gross ?? 0;
  const base = BASE_SALARY[name] ?? gross;
  const allowance = Math.max(0, gross - base);
  const deductions = r.deductions ?? 0;
  const computedGross = base + allowance;
  return ({
    uid: uuid(),
    employeeId: r.employeeId ?? "",
    name,
    base,
    allowance,
    gross: computedGross,
    deductions,
    net: computedGross - deductions,
    company: "الريادة الاحترافية" as Company,
    cash: name ? CASH_DEFAULT.has(name) : false,
  });
});

const STORAGE_KEY = "payroll.alriyadah.v1";
// ====== Period helpers (months/years to 2029) ======
const MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"] as const;
const YEAR_FROM = 2024;
const YEAR_TO = 2029;
const pad2 = (n:number)=> String(n).padStart(2,"0");

export default function PayrollDashboard(){
  // Basic selection state
  const [company, setCompany] = useState<Company>("الريادة الاحترافية");
  const now = new Date();
  const defaultYear = Math.min(Math.max(now.getFullYear(), YEAR_FROM), YEAR_TO);
  const defaultMonth = now.getMonth()+1; // 1..12
  const [year, setYear] = useState<number>(defaultYear);
  const [month, setMonth] = useState<number>(defaultMonth);
  const [view, setView] = useState<'payroll'|'dashboard'>('payroll');
  const [dashScope, setDashScope] = useState<'all'|'period'>('all');
  const [countMode, setCountMode] = useState<'unique'|'monthly-sum'>('unique');
  const [chartView, setChartView] = useState<'net'|'count'>('net');
  const periodKey = (y:number=year, m:number=month)=> `${y}-${pad2(m)}`;

  // Approvals (per period)
  const makeDefaultApprovals = (): Record<ApprovalKey, Approval> => ({
    ceo: { name: 'م. بندر علاف', approved: false, date: '' },
    finance: { name: 'إسلام عمر', approved: false, date: '' },
    hr: { name: 'أحمد العباسي', approved: false, date: '' },
  });
  const [approvals, setApprovals] = useState<Record<ApprovalKey, Approval>>(()=>{
    if (typeof window !== 'undefined'){
      const saved = localStorage.getItem(`${STORAGE_KEY}.approvals.${periodKey()}`);
      if (saved){
        try { return JSON.parse(saved) as Record<ApprovalKey, Approval>; } catch {}
      }
    }
    return makeDefaultApprovals();
  });
  const nowStr = ()=> { const d=new Date(); const f=(n:number)=> String(n).padStart(2,'0'); return `${d.getFullYear()}-${f(d.getMonth()+1)}-${f(d.getDate())} ${f(d.getHours())}:${f(d.getMinutes())}`; };
  const toggleApproval = (k: ApprovalKey, v:boolean)=> setApprovals(prev => ({...prev, [k]: {...prev[k], approved: v, date: v? nowStr(): ''}}));

  // Rows
  const [rows, setRows] = useState<Row[]>(()=>{
    if (typeof window !== 'undefined'){
      const saved = localStorage.getItem(`${STORAGE_KEY}.${periodKey()}`);
      if (saved){ try{ return JSON.parse(saved) as Row[] }catch{} }
    }
    return RAW.map(r=> ({...r, uid: uuid()})) as Row[];
  });

  // UI state
  const [query, setQuery] = useState("");
  const [onlyCash, setOnlyCash] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importText, setImportText] = useState("");

  // Persist rows per period
  useEffect(()=>{
    if (typeof window !== 'undefined'){
      localStorage.setItem(`${STORAGE_KEY}.${periodKey()}`, JSON.stringify(rows));
    }
  },[rows, year, month]);

  // Persist approvals per period
  useEffect(()=>{
    if (typeof window !== 'undefined'){
      localStorage.setItem(`${STORAGE_KEY}.approvals.${periodKey()}`, JSON.stringify(approvals));
    }
  }, [approvals, year, month]);

  // Load rows when period changes (fallback to previous period or RAW)
  useEffect(()=>{
    if (typeof window === 'undefined') return;
    const key = `${STORAGE_KEY}.${periodKey()}`;
    const saved = localStorage.getItem(key);
    if (saved){ try { setRows(JSON.parse(saved) as Row[]); return; } catch {} }
    const prevMonth = month>1 ? month-1 : 12;
    const prevYear = month>1 ? year : Math.max(YEAR_FROM, year-1);
    const prevKey = `${STORAGE_KEY}.${periodKey(prevYear, prevMonth)}`;
    const fromPrev = localStorage.getItem(prevKey);
    if (fromPrev){ try { setRows(JSON.parse(fromPrev) as Row[]); return; } catch {} }
    setRows(RAW.map(r=> ({...r, uid: uuid()})) as Row[]);
  }, [year, month]);

  // Load approvals when period changes (fallback to previous period or defaults)
  useEffect(()=>{
    if (typeof window === 'undefined') return;
    const key = `${STORAGE_KEY}.approvals.${periodKey()}`;
    const saved = localStorage.getItem(key);
    if (saved){ try { setApprovals(JSON.parse(saved) as Record<ApprovalKey, Approval>); return; } catch {} }
    const prevMonth = month>1 ? month-1 : 12;
    const prevYear = month>1 ? year : Math.max(YEAR_FROM, year-1);
    const prevKey = `${STORAGE_KEY}.approvals.${periodKey(prevYear, prevMonth)}`;
    const fromPrev = localStorage.getItem(prevKey);
    if (fromPrev){ try { setApprovals(JSON.parse(fromPrev) as Record<ApprovalKey, Approval>); return; } catch {} }
    setApprovals(makeDefaultApprovals());
  }, [year, month]);

  // Derived data
  const filtered = useMemo(()=>{
    let r = rows.filter(x=> x.company===company);
    if (query.trim()){
      const q = query.trim();
      r = r.filter(x=> x.name.includes(q) || x.employeeId.includes(q));
    }
    if (onlyCash){ r = r.filter(x=> x.cash); }
    return r;
  },[rows, company, query, onlyCash]);

  const totals = useMemo(()=>{
    const totalBase = filtered.reduce((a,b)=> a + (b.base||0), 0);
    const totalAllowance = filtered.reduce((a,b)=> a + (b.allowance||0), 0);
    const totalGross = totalBase + totalAllowance;
    const totalDeductions = filtered.reduce((a,b)=> a + b.deductions, 0);
    const totalNet = filtered.reduce((a,b)=> a + b.net, 0);
    const cashTotal = filtered.filter(x=>x.cash).reduce((a,b)=> a + b.net, 0);
    const bankTotal = totalNet - cashTotal;
    return {count: filtered.length, totalBase, totalAllowance, totalGross, totalDeductions, totalNet, cashTotal, bankTotal};
  },[filtered]);

  // Aggregate across ALL periods (2024..2029)
  const allRows = useMemo(()=> {
    if (typeof window === 'undefined') return rows;
    const acc: Row[] = [];
    for (let y = YEAR_FROM; y <= YEAR_TO; y++){
      for (let m = 1; m <= 12; m++){
        const key = `${STORAGE_KEY}.${y}-${pad2(m)}`;
        const saved = localStorage.getItem(key);
        if (saved){
          try { acc.push(...(JSON.parse(saved) as Row[])); } catch {}
        }
      }
    }
    return acc.length ? acc : rows;
  }, [rows]);

  const dashRows = useMemo(()=> dashScope === 'all' ? allRows : rows, [dashScope, allRows, rows]);

  const dashTotals = useMemo(()=>{
    const totalGross = dashRows.reduce((a,b)=> a + b.gross, 0);
    const totalNet = dashRows.reduce((a,b)=> a + b.net, 0);
    const cashTotal = dashRows.filter(x=>x.cash).reduce((a,b)=> a + b.net, 0);
    const bankTotal = totalNet - cashTotal;
    return { totalGross, totalNet, cashTotal, bankTotal };
  }, [dashRows]);

  const dashEmployeeCount = useMemo(()=>{
    if (dashScope === 'all'){
      if (countMode === 'unique'){
        const ids = new Set<string>();
        allRows.forEach(r=> ids.add(r.employeeId || `name:${r.name}`));
        return ids.size;
      } else {
        if (typeof window === 'undefined') return rows.length;
        let sum = 0;
        for (let y=YEAR_FROM; y<=YEAR_TO; y++){
          for (let m=1; m<=12; m++){
            const key = `${STORAGE_KEY}.${y}-${pad2(m)}`;
            const saved = localStorage.getItem(key);
            if (saved){ try { sum += (JSON.parse(saved) as Row[]).length; } catch {} }
          }
        }
        return sum || rows.length;
      }
    } else {
      return rows.length;
    }
  }, [dashScope, countMode, rows, allRows, year, month]);

  const byCompany = useMemo(()=>{
    const base: Record<Company, { net: number; count: number }> = {
      "الريادة الاحترافية": {net:0, count:0},
      "ورشة الريادة الاحترافية": {net:0, count:0},
      "العلامة الموثّرة": {net:0, count:0},
    };
    dashRows.forEach(r=>{
      base[r.company].net += r.net;
      base[r.company].count += 1;
    });
    return COMPANIES.map(c=> ({ name: c, net: base[c].net, count: base[c].count }));
  }, [dashRows]);

  // ===== DEV CHECKS (lightweight runtime tests) =====
  useEffect(()=>{
    // 1) Recompute invariants for first 3 rows
    rows.slice(0,3).forEach(r=>{
      const expectedGross = (r.base||0)+(r.allowance||0);
      const expectedNet = expectedGross - (r.deductions||0);
      console.assert(Math.abs(r.gross-expectedGross) < 1e-6, "gross mismatch", r);
      console.assert(Math.abs(r.net-expectedNet) < 1e-6, "net mismatch", r);
    });
    // 2) Totals equal sum of filtered rows
    const sumNet = filtered.reduce((a,b)=>a+b.net,0);
    console.assert(Math.abs(sumNet - totals.totalNet) < 1e-6, "totals.net mismatch");
    // 3) approvals shape exists
    (['ceo','finance','hr'] as ApprovalKey[]).forEach(k=>{
      console.assert(approvals[k] !== undefined, 'approval missing', k);
    });
  },[rows, filtered, totals.totalNet, approvals]);

  // Actions
  const removeRow = (uid:string)=> setRows(prev=> prev.filter(x=> x.uid!==uid));
  const recompute = (r:Row): Row => {
    const gross = (Number(r.base)||0) + (Number(r.allowance)||0);
    const net = gross - (Number(r.deductions)||0);
    return {...r, gross, net};
  };
  const patch = (uid:string, p: Partial<Row>)=> setRows(prev => prev.map(x=> x.uid===uid? recompute({...x, ...p}): x));
  const addRow = ()=>{
    const r: Row = { uid: uuid(), employeeId:"", name:"", base:0, allowance:0, gross:0, deductions:0, net:0, company, cash:false };
    setRows(prev=> [r, ...prev]);
  };
  const resetData = ()=> setRows(RAW.map(r=> ({...r, uid: uuid()})) as Row[]);

  const exportCSV = ()=>{
    const head = ["الرقم الوظيفي","اسم الموظف","الراتب الأساسي","البدلات","الإجمالي","الخصومات","صافي الراتب","طريقة الدفع","الشركة"];
    const body = rows
      .filter(r=>r.company===company)
      .map(r=> [r.employeeId, r.name, r.base, r.allowance, r.gross, r.deductions, r.net, r.cash? "نقدي":"تحويل", r.company]);
    const csv = [head.join(","), ...body.map(a=> a.join(","))].join("\n");
    const blob = new Blob(["\ufeff"+csv], {type: "text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `رواتب_${company}_${year}-${String(month).padStart(2,'0')}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const parseSmartNumber = (s:string)=> Number(String(s||"").replace(/[^0-9.\-]/g, "")) || 0;

  const doImport = ()=>{
    // Expected columns: employeeId, name, base, allowance, deductions (optional), cash(optional)
    const lines = importText.split(/\r?\n/).filter(Boolean);
    const out: Row[] = [...rows];
    lines.forEach(line=>{
      const parts = line.split(/[\t,]/).map(s=> s.trim());
      if (parts.length < 3) return;
      const [eid, name, baseStr, allowStr, dedStr, cashStr] = parts;
      const cash = (cashStr||"").includes("نقد") || (cashStr||"").toLowerCase().includes("cash");
      const base = parseSmartNumber(baseStr||"0");
      const allowance = parseSmartNumber(allowStr||"0");
      const deductions = parseSmartNumber(dedStr||"0");
      const gross = base + allowance;
      out.push({ uid: uuid(), employeeId: eid||"", name: name||"", base, allowance, gross, deductions, net: gross - deductions, company, cash });
    });
    setRows(out);
    setImportOpen(false); setImportText("");
  };

  const printView = ()=> window.print();

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 text-white py-6" style={{fontFamily:'var(--app-font)'}}>
      <style dangerouslySetInnerHTML={{ __html: globalFont }} />
      <div className="mx-auto max-w-7xl px-4">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">لوحة الرواتب – {company}</h1>
            <p className="text-slate-200 text-sm">تصميم حديث يشبه البرامج • الفترة: {MONTHS[month-1]} {year}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Period selector */}
            <div className="flex items-center gap-2 bg-slate-900/60 rounded-xl border border-slate-700 px-3 py-2">
              <Label className="text-slate-200 text-sm">الفترة</Label>
              <select className="bg-transparent text-white border border-slate-700 rounded-md px-2 py-1" value={month} onChange={(e)=> setMonth(Number(e.target.value))}>
                {MONTHS.map((m,idx)=> (<option className="bg-slate-900" key={idx+1} value={idx+1}>{m}</option>))}
              </select>
              <select className="bg-transparent text-white border border-slate-700 rounded-md px-2 py-1" value={year} onChange={(e)=> setYear(Number(e.target.value))}>
                {Array.from({length: YEAR_TO-YEAR_FROM+1}, (_,i)=> YEAR_FROM+i).map(y=> (<option className="bg-slate-900" key={y} value={y}>{y}</option>))}
              </select>
            </div>
            {/* Company Tabs */}
            <Tabs value={company} onValueChange={(v)=> setCompany(v as Company)} className="hidden md:block">
              <TabsList className="bg-slate-800">
                <TabsTrigger value="الريادة الاحترافية">الريادة الاحترافية</TabsTrigger>
                <TabsTrigger value="ورشة الريادة الاحترافية">ورشة الريادة</TabsTrigger>
                <TabsTrigger value="العلامة الموثّرة">العلامة الموثّرة</TabsTrigger>
              </TabsList>
            </Tabs>
            {/* View switch */}
            <Tabs value={view} onValueChange={(v)=> setView(v as any)} className="">
              <TabsList className="bg-slate-800">
                <TabsTrigger value="payroll">الرواتب</TabsTrigger>
                <TabsTrigger value="dashboard">الداشب بورد</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="secondary" onClick={exportCSV} className="gap-2"><Download className="h-4 w-4"/>تصدير CSV</Button>
            <Button variant="secondary" onClick={()=> setImportOpen(v=>!v)} className="gap-2"><Upload className="h-4 w-4"/>استيراد</Button>
            <Button variant="secondary" onClick={printView} className="gap-2"><Printer className="h-4 w-4"/>طباعة</Button>
            <Button variant="ghost" onClick={resetData} className="gap-2 text-slate-100 hover:text-white"><RefreshCw className="h-4 w-4"/>استعادة الافتراضي</Button>
            <Button onClick={addRow} className="gap-2 bg-emerald-500 hover:bg-emerald-600 text-white"><Plus className="h-4 w-4"/>إضافة موظف</Button>
          </div>
        </div>

        {/* ===== PAYROLL PAGE ===== */}
        {view==="payroll" && (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700 col-span-3 min-h-[120px]">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">إجمالي صافي الرواتب</CardTitle></CardHeader>
                <CardContent><div className="text-3xl font-extrabold text-green-300 whitespace-nowrap">{SAR(totals.totalNet)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700 col-span-2 min-h-[120px]">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">عدد الموظفين</CardTitle></CardHeader>
                <CardContent><div className="text-3xl font-extrabold text-sky-300 whitespace-nowrap">{fmtNum(totals.count)}</div></CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm flex items-center gap-2"><Banknote className="h-4 w-4"/>الكاش المطلوب</CardTitle></CardHeader>
                <CardContent><div className="text-3xl font-extrabold text-cyan-300">{SAR(totals.cashTotal)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">التحويل البنكي المطلوب</CardTitle></CardHeader>
                <CardContent><div className="text-3xl font-extrabold text-indigo-300">{SAR(totals.bankTotal)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">فلتر سريع</CardTitle></CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Input placeholder="بحث بالاسم أو الرقم" className="bg-slate-900/60 border-slate-700 text-white placeholder-slate-400" value={query} onChange={e=> setQuery(e.target.value)} />
                    <Search className="h-4 w-4 text-slate-200"/>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <Switch id="onlyCash" checked={onlyCash} onCheckedChange={setOnlyCash}/>
                    <Label htmlFor="onlyCash" className="text-slate-100">عرض الكاش فقط</Label>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Import panel */}
            {importOpen && (
              <Card className="border-slate-700 bg-slate-800/50 mb-6">
                <CardHeader>
                  <CardTitle className="text-slate-200 text-base">استيراد سريع (CSV/Tab)</CardTitle>
                  <p className="text-slate-200 text-sm">الترتيب: الرقم الوظيفي، الاسم، <b>الراتب الأساسي</b>، <b>البدلات</b>، الخصومات (اختياري)، طريقة الدفع (نقدي/Cash اختياري)</p>
                </CardHeader>
                <CardContent>
                  <textarea className="w-full h-40 rounded-md bg-slate-900/70 border border-slate-700 p-3" value={importText} onChange={e=> setImportText(e.target.value)} placeholder="مثال: 1010, أحمد, 12000, 0, نقدي"/>
                  <div className="flex gap-2 mt-3">
                    <Button onClick={doImport}><Upload className="h-4 w-4 ms-1"/>استيراد الآن</Button>
                    <Button variant="ghost" onClick={()=>{setImportOpen(false); setImportText("")}}>إلغاء</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Data Table */}
            <Card className="border-slate-700 bg-slate-800/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-slate-200 text-base">جدول الرواتب</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-auto rounded-lg border border-slate-700">
                  <Table>
                    <TableHeader className="sticky top-0 bg-slate-900/80 backdrop-blur">
                      <TableRow>
                        <TableHead className="text-slate-100 text-center">الرقم الوظيفي</TableHead>
                        <TableHead className="text-slate-100 text-center">اسم الموظف</TableHead>
                        <TableHead className="text-slate-100 text-center">الراتب الأساسي</TableHead>
                        <TableHead className="text-slate-100 text-center">البدلات</TableHead>
                        <TableHead className="text-slate-100 text-center">الخصومات</TableHead>
                        <TableHead className="text-slate-100 text-center">صافي الراتب</TableHead>
                        <TableHead className="text-slate-100 text-center">طريقة الدفع</TableHead>
                        <TableHead className="text-slate-100 text-center">الإجراءات</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((r)=> (
                        <TableRow key={r.uid} className={r.cash? "bg-emerald-950/20" : ""}>
                          <TableCell className="text-center align-middle">
                            <Input value={r.employeeId} onChange={(e)=> patch(r.uid, {employeeId: e.target.value})} className="h-9 text-center bg-slate-900/50 border-slate-700 text-white placeholder-slate-400" />
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <Input value={r.name} onChange={(e)=> patch(r.uid, {name: e.target.value})} className="h-9 text-center bg-slate-900/50 border-slate-700 text-white placeholder-slate-400" />
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <Input type="number" inputMode="decimal" value={r.base} onChange={(e)=> patch(r.uid, {base: Number(e.target.value)})} className="h-9 text-center bg-slate-900/50 border-slate-700 text-white placeholder-slate-400" />
                            <div className="text-xs text-slate-200 mt-1">{SAR(r.base)}</div>
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <Input type="number" inputMode="decimal" value={r.allowance} onChange={(e)=> patch(r.uid, {allowance: Number(e.target.value)})} className="h-9 text-center bg-slate-900/50 border-slate-700 text-white placeholder-slate-400" />
                            <div className="text-xs text-slate-200 mt-1">{SAR(r.allowance)}</div>
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <Input type="number" inputMode="decimal" value={r.deductions} onChange={(e)=> patch(r.uid, {deductions: Number(e.target.value)})} className="h-9 text-center bg-slate-900/50 border-slate-700 text-white placeholder-slate-400" />
                            <div className="text-xs text-slate-200 mt-1">{SAR(r.deductions)}</div>
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <div className="font-semibold">{SAR(r.net)}</div>
                            <div className="text-xs text-slate-200">{fmtNum(r.net)}</div>
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <div className="flex items-center justify-center gap-2">
                              <Switch checked={r.cash} onCheckedChange={(v)=> patch(r.uid, {cash: v})} id={`cash-${r.uid}`} />
                              <Label htmlFor={`cash-${r.uid}`} className="cursor-pointer">
                                {r.cash? <Badge className="bg-emerald-600">نقدي</Badge> : <Badge variant="secondary" className="bg-slate-700">تحويل</Badge>}
                              </Label>
                            </div>
                          </TableCell>
                          <TableCell className="text-center align-middle">
                            <Button size="icon" variant="ghost" onClick={()=> removeRow(r.uid)} className="text-rose-300 hover:text-rose-400"><Trash2 className="h-4 w-4"/></Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {/* Totals row */}
                      <TableRow className="bg-slate-900/60">
                        <TableCell className="text-center font-bold" colSpan={2}>الإجمالي</TableCell>
                        <TableCell className="text-center font-bold">{SAR(totals.totalBase)}</TableCell>
                        <TableCell className="text-center font-bold">{SAR(totals.totalAllowance)}</TableCell>
                        <TableCell className="text-center font-bold">{SAR(totals.totalDeductions)}</TableCell>
                        <TableCell className="text-center font-bold">{SAR(totals.totalNet)}</TableCell>
                        <TableCell className="text-center" colSpan={2}></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <p className="text-slate-200 text-xs mt-3">تلميح: فعل "عرض الكاش فقط" أعلاه لاحتساب بطاقة "الكاش المطلوب" من الصفوف الظاهرة.</p>
              </CardContent>
            </Card>

            {/* Mobile company tabs (visible on small screens) */}
            <div className="mt-6 md:hidden">
              <Label className="mb-1 block text-slate-100">الشركة</Label>
              <div className="flex gap-2">
                <Button variant={company==="الريادة الاحترافية"?"default":"secondary"} onClick={()=> setCompany("الريادة الاحترافية")}>الريادة</Button>
                <Button variant={company==="ورشة الريادة الاحترافية"?"default":"secondary"} onClick={()=> setCompany("ورشة الريادة الاحترافية")}>الورشة</Button>
                <Button variant={company==="العلامة الموثّرة"?"default":"secondary"} onClick={()=> setCompany("العلامة الموثّرة")}>العلامة</Button>
              </div>
            </div>
          </>
        )}

        {/* ===== DASHBOARD PAGE ===== */}
        {view==="dashboard" && (
          <div className="space-y-6">
            {/* Controls */}
            <Card className="bg-slate-900/60 border-slate-700">
              <CardContent className="pt-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-slate-300"/>
                    <span className="text-sm text-slate-200">النطاق</span>
                    <Tabs value={dashScope} onValueChange={(v)=> setDashScope(v as any)}>
                      <TabsList className="bg-slate-800">
                        <TabsTrigger value="all">كل الفترات</TabsTrigger>
                        <TabsTrigger value="period">حسب الشهر</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  {dashScope==='period' && (
                    <div className="flex items-center gap-2">
                      <CalendarRange className="w-4 h-4 text-slate-300"/>
                      <select className="bg-transparent text-white border border-slate-700 rounded-md px-2 py-1" value={month} onChange={(e)=> setMonth(Number(e.target.value))}>
                        {MONTHS.map((m,idx)=> (<option className="bg-slate-900" key={idx+1} value={idx+1}>{m}</option>))}
                      </select>
                      <select className="bg-transparent text-white border border-slate-700 rounded-md px-2 py-1" value={year} onChange={(e)=> setYear(Number(e.target.value))}>
                        {Array.from({length: YEAR_TO-YEAR_FROM+1}, (_,i)=> YEAR_FROM+i).map(y=> (<option className="bg-slate-900" key={y} value={y}>{y}</option>))}
                      </select>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-300"/>
                    <span className="text-sm text-slate-200">طريقة العد</span>
                    <Tabs value={countMode} onValueChange={(v)=> setCountMode(v as any)}>
                      <TabsList className="bg-slate-800">
                        <TabsTrigger value="unique">فريد (ID)</TabsTrigger>
                        <TabsTrigger value="monthly-sum">مجموع شهري</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-slate-300"/>
                    <span className="text-sm text-slate-200">العرض</span>
                    <Tabs value={chartView} onValueChange={(v)=> setChartView(v as any)}>
                      <TabsList className="bg-slate-800">
                        <TabsTrigger value="net">الصافي حسب الشركة</TabsTrigger>
                        <TabsTrigger value="count">العدد حسب الشركة</TabsTrigger>
                      </TabsList>
                    </Tabs>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm flex items-center gap-2"><Users className="w-4 h-4"/>إجمالي الموظفين — {dashScope==='all' ? 'كل الفترات' : `${MONTHS[month-1]} ${year}`}</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-extrabold text-sky-300">{fmtNum(dashEmployeeCount)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm flex items-center gap-2"><Banknote className="w-4 h-4"/>إجمالي صافي الرواتب</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-extrabold text-green-300">{SAR(dashTotals.totalNet)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">إجمالي الراتب والبدلات</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-extrabold text-emerald-300">{SAR(dashTotals.totalGross)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">الكاش المطلوب</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-extrabold text-cyan-300">{SAR(dashTotals.cashTotal)}</div></CardContent>
              </Card>
              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">التحويل البنكي</CardTitle></CardHeader>
                <CardContent><div className="text-2xls font-extrabold text-indigo-300">{SAR(dashTotals.bankTotal)}</div></CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="lg:col-span-2 bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">{chartView==='net' ? 'صافي الرواتب حسب الشركة' : 'عدد الموظفين حسب الشركة'}</CardTitle></CardHeader>
                <CardContent>
                  <div style={{width:'100%', height:280}}>
                    <ResponsiveContainer>
                      <BarChart data={byCompany} margin={{top:20,right:10,left:10,bottom:10}}>
                        <defs>
                          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#22c55e" stopOpacity={0.95} />
                            <stop offset="100%" stopColor="#14b8a6" stopOpacity={0.85} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#334155" strokeDasharray="3 3" />
                        <XAxis dataKey="name" stroke="#cbd5e1" tick={{fill:'#cbd5e1'}} interval={0} />
                        <YAxis stroke="#cbd5e1" tick={{fill:'#cbd5e1'}} tickFormatter={(v)=> chartView==='net'? fmtNum(v): fmtNum(v)} />
                        <Tooltip formatter={(v)=> chartView==='net'? SAR(Number(v)) : fmtNum(Number(v))} contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:12}}/>
                        <Legend wrapperStyle={{color:'#e2e8f0'}}/>
                        <Bar dataKey={chartView==='net' ? 'net' : 'count'} fill="url(#barGrad)" radius={[8,8,0,0]}>
                          <LabelList dataKey={chartView==='net' ? 'net' : 'count'} position="top" content={(props:any)=>{
                            const {x,y,width,value} = props; const cx = x + width/2;
                            return (<text x={cx} y={(y||0)-8} textAnchor="middle" fill="#e2e8f0" fontSize={12} fontWeight={700}>{chartView==='net'? SAR(Number(value)): fmtNum(Number(value))}</text>);
                          }} />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-900/70 backdrop-blur border-slate-700">
                <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-sm">نسبة الكاش مقابل التحويل</CardTitle></CardHeader>
                <CardContent>
                  <div style={{width:'100%', height:280}}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Tooltip formatter={(v)=> SAR(Number(v))} contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:12}}/>
                        <Pie dataKey="value" data={[{name:'كاش', value: dashTotals.cashTotal},{name:'تحويل', value: dashTotals.bankTotal}]} outerRadius={100} innerRadius={60} paddingAngle={2} label={({name, value}) => `${name}: ${SAR(Number(value))}`}>
                          <Cell fill="#22d3ee" />
                          <Cell fill="#818cf8" />
                        </Pie>
                        <Legend wrapperStyle={{color:'#e2e8f0'}}/>
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Approvals Section */}
        <div className="mt-8">
          <Card className="bg-slate-900/60 border-slate-700">
            <CardHeader className="pb-2"><CardTitle className="text-slate-100 text-base">اعتمادات</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* CEO */}
                <div className="rounded-xl border border-slate-700 p-4 bg-slate-900/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-slate-100 font-semibold">اعتماد الرئيس التنفيذي</div>
                      <div className="text-slate-300 text-sm">م. بندر علاف</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch id="ap-ceo" checked={approvals.ceo.approved} onCheckedChange={(v)=> toggleApproval('ceo', v)} />
                      <Label htmlFor="ap-ceo" className="text-slate-200">{approvals.ceo.approved? 'معتمد' : 'بانتظار'}</Label>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 mt-2">التاريخ: {approvals.ceo.date || '—'}</div>
                </div>
                {/* Finance */}
                <div className="rounded-xl border border-slate-700 p-4 bg-slate-900/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-slate-100 font-semibold">اعتماد المالية</div>
                      <div className="text-slate-300 text-sm">إسلام عمر</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch id="ap-fin" checked={approvals.finance.approved} onCheckedChange={(v)=> toggleApproval('finance', v)} />
                      <Label htmlFor="ap-fin" className="text-slate-200">{approvals.finance.approved? 'معتمد' : 'بانتظار'}</Label>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 mt-2">التاريخ: {approvals.finance.date || '—'}</div>
                </div>
                {/* HR */}
                <div className="rounded-xl border border-slate-700 p-4 bg-slate-900/50">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-slate-100 font-semibold">اعتماد الموارد البشرية</div>
                      <div className="text-slate-300 text-sm">أحمد العباسي</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch id="ap-hr" checked={approvals.hr.approved} onCheckedChange={(v)=> toggleApproval('hr', v)} />
                      <Label htmlFor="ap-hr" className="text-slate-200">{approvals.hr.approved? 'معتمد' : 'بانتظار'}</Label>
                    </div>
                  </div>
                  <div className="text-xs text-slate-400 mt-2">التاريخ: {approvals.hr.date || '—'}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <footer className="text-center text-slate-500 text-xs mt-10">يحفظ النظام التعديلات والاعتمادات محليًا لكل شهر/سنة.</footer>
      </div>
    </div>
  );
}