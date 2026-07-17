import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function Card({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

function CardContent({ children, className = "" }) {
  return <div className={className}>{children}</div>;
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`input ${className}`}
    />
  );
  return <input {...props} className={`input ${className}`} />;
}
function Button({ children, className = "", ...props }) {
  return (
    <button
      {...props}
      className={`button ${className}`}
    >
    <button {...props} className={`button ${className}`}>
      {children}
    </button>
  );
}
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";

function parseExtraPayments(text) {
  const map = {};
  if (!text) return map;
  text.split(",").forEach(pair => {
  text.split(",").forEach((pair) => {
    const [m, v] = pair.split(":");
    const month = parseInt(m);
    const value = parseFloat(v);
    if (!isNaN(month) && !isNaN(value)) map[month] = value;
  });
  return map;
}

function simulateGlobal({ bank, al, pro, ptz, familyAnnual, familyInitial, extras, includeInFamily }) {
function simulateGlobal({
  bank,
  al,
  pro,
  ptz,
  familyAnnual,
  familyInitial,
  extras,
  includeInFamily,
}) {
  let m = 1;

  let b = { ...bank };
  let a = { ...al };
  let p = { ...pro };
  let z = { ...ptz };
  let f = familyInitial;

  const rb = bank.rate / 100 / 12;
  const ra = al.rate / 100 / 12;
  const rp = pro.rate / 100 / 12;

  let data = [];
  let interestBankTotal = 0;

  while (m < 500 && (b.cap > 0 || a.cap > 0 || p.cap > 0 || z.cap > 0 || f > 0)) {
  while (
    m < 500 &&
    (b.cap > 0 || a.cap > 0 || p.cap > 0 || z.cap > 0 || f > 0)
  ) {
    let freed = 0;

    if (b.cap > 0) {
      const interest = b.cap * rb;
      let principal = b.monthly - interest;
      if (b.cap - principal < 0) principal = b.cap;

      b.cap -= principal;
      interestBankTotal += interest;

      if (extras[m]) {
        const extra = Math.min(extras[m], b.cap);
        b.cap -= extra;
        if (includeInFamily) f += extras[m];
      }
    } else freed += bank.monthly;

    if (a.cap > 0) {
      const i = a.cap * ra;
      let c = a.monthly - i;
      if (a.cap - c < 0) c = a.cap;
      a.cap -= c;
    } else freed += al.monthly;

    if (p.cap > 0) {
@@ -88,188 +100,233 @@ function simulateGlobal({ bank, al, pro, ptz, familyAnnual, familyInitial, extra
    } else freed += pro.monthly;

    if (z.cap > 0) {
      let c = Math.min(z.monthly, z.cap);
      z.cap -= c;
    } else freed += ptz.monthly;

    if (m % 12 === 0 && f > 0) {
      const pay = Math.min(familyAnnual, f);
      f -= pay;
    }

    if (freed > 0 && f > 0) {
      const accel = Math.min(freed, f);
      f -= accel;
    }

    data.push({
      month: m,
      bank: b.cap,
      al: a.cap,
      pro: p.cap,
      ptz: z.cap,
      family: f,
      total: b.cap + a.cap + p.cap + z.cap + f,
      interestBankCumulative: interestBankTotal
      interestBankCumulative: interestBankTotal,
    });

    m++;
  }

  return { data, interestBankTotal };
}

export default function App() {
  const [projectCost] = useState(199800);

  const [apport, setApport] = useState(20000);
  const [familyInitial, setFamilyInitial] = useState(40000);
  const [bankRate, setBankRate] = useState(3.2);

  const [al, setAl] = useState({ cap: 30000, rate: 1, monthly: 113 });
  const [pro, setPro] = useState({ cap: 20000, rate: 1, monthly: 92 });
  const [ptz, setPtz] = useState({ cap: 15000, monthly: 125 });

  const [familyAnnual, setFamilyAnnual] = useState(1500);
  const [totalMonthly, setTotalMonthly] = useState(1000);

  const [includeInFamily, setIncludeInFamily] = useState(true);
  const [extraInput, setExtraInput] = useState("12:2000,24:2000");

  const [result, setResult] = useState(null);

  const calculate = () => {
    const extras = parseExtraPayments(extraInput);

    const bankCap = projectCost - apport - familyInitial - al.cap - pro.cap - ptz.cap;
    const bankCap =
      projectCost - apport - familyInitial - al.cap - pro.cap - ptz.cap;

    const bankMonthly = Math.max(
      totalMonthly - al.monthly - pro.monthly - ptz.monthly,
      0
      0,
    );

    const bankConfig = { cap: bankCap, rate: bankRate, monthly: bankMonthly };

    const sim = simulateGlobal({
      bank: bankConfig,
      al,
      pro,
      ptz,
      familyAnnual,
      familyInitial,
      extras,
      includeInFamily
      includeInFamily,
    });

    setResult({ global: sim.data, bankMonthly, bankCap, interestBankTotal: sim.interestBankTotal });
    setResult({
      global: sim.data,
      bankMonthly,
      bankCap,
      interestBankTotal: sim.interestBankTotal,
    });
  };

  return (
    <div className= "app">
    <div className="app">
      <h1 className="page-title">Simulateur Crédit Immobilier PRO+</h1>

  <Card className="card">
  <CardContent className="card-content">
  
      
  

      <Card className="card">
        <CardContent className="card-content">
          <h2 className="section-title">Mensualité globale</h2>
          <Input type="number" value={totalMonthly} onChange={(e) => setTotalMonthly(+e.target.value)} />
          <Input
            type="number"
            value={totalMonthly}
            onChange={(e) => setTotalMonthly(+e.target.value)}
          />

          <h2 className="section-title">Apport personnel</h2>
          <Input type="number" value={apport} onChange={(e) => setApport(+e.target.value)} />
          <Input
            type="number"
            value={apport}
            onChange={(e) => setApport(+e.target.value)}
          />

          <h2 className="section-title">Prêt familial initial</h2>
          <Input type="number" value={familyInitial} onChange={(e) => setFamilyInitial(+e.target.value)} />
          <Input
            type="number"
            value={familyInitial}
            onChange={(e) => setFamilyInitial(+e.target.value)}
          />

          <h2 className="section-title">Taux bancaire</h2>
          <Input type="number" value={bankRate} onChange={(e) => setBankRate(+e.target.value)} />
          <Input
            type="number"
            value={bankRate}
            onChange={(e) => setBankRate(+e.target.value)}
          />

          <h2 className="section-title">Action Logement</h2>

<div className="loan-grid">

  
    <div className="field">
        <label>Capital</label>
          <div className="loan-grid">
            <div className="field">
              <label>Capital</label>

              <Input
                type="number"
                value={al.cap}
                onChange={(e) => setAl({ ...al, cap: +e.target.value })}
              />
            </div>

            <div className="field">
              <label>Mensualité</label>

              <Input
                type="number"
                value={al.monthly}
                onChange={(e) => setAl({ ...al, monthly: +e.target.value })}
              />
            </div>
          </div>

        <Input
          <h2 className="section-title">Pro BTP</h2>
          <Input
            type="number"
            value={al.cap}
            onChange={(e)=>setAl({...al,cap:+e.target.value})}
        />
    </div>

    <div className="field">
        <label>Mensualité</label>

        <Input
            value={pro.cap}
            onChange={(e) => setPro({ ...pro, cap: +e.target.value })}
          />
          <Input
            type="number"
            value={al.monthly}
            onChange={(e)=>setAl({...al,monthly:+e.target.value})}
        />
    </div>

</div>

          <h2 className="section-title">Pro BTP</h2>
          <Input type="number" value={pro.cap} onChange={(e) => setPro({ ...pro, cap: +e.target.value })} />
          <Input type="number" value={pro.monthly} onChange={(e) => setPro({ ...pro, monthly: +e.target.value })} />
            value={pro.monthly}
            onChange={(e) => setPro({ ...pro, monthly: +e.target.value })}
          />

          <h2 className="section-title">PTZ</h2>
          <Input type="number" value={ptz.cap} onChange={(e) => setPtz({ ...ptz, cap: +e.target.value })} />
          <Input type="number" value={ptz.monthly} onChange={(e) => setPtz({ ...ptz, monthly: +e.target.value })} />
          <Input
            type="number"
            value={ptz.cap}
            onChange={(e) => setPtz({ ...ptz, cap: +e.target.value })}
          />
          <Input
            type="number"
            value={ptz.monthly}
            onChange={(e) => setPtz({ ...ptz, monthly: +e.target.value })}
          />

          <h2 className="section-title">Remboursement familial annuel</h2>
          <Input type="number" value={familyAnnual} onChange={(e) => setFamilyAnnual(+e.target.value)} />
          <Input
            type="number"
            value={familyAnnual}
            onChange={(e) => setFamilyAnnual(+e.target.value)}
          />

          <h2 className="section-title">Remboursements anticipés</h2>
          <Input value={extraInput} onChange={(e) => setExtraInput(e.target.value)} />
          <Input
            value={extraInput}
            onChange={(e) => setExtraInput(e.target.value)}
          />

          
          <div className="checkbox-row">
            <input type="checkbox" checked={includeInFamily} onChange={(e) => setIncludeInFamily(e.target.checked)} />
            <input
              type="checkbox"
              checked={includeInFamily}
              onChange={(e) => setIncludeInFamily(e.target.checked)}
            />
            <label className="text-sm">Inclure dans dette familiale</label>
          </div>

          <Button onClick={calculate}>Simuler</Button>
        </CardContent>
      </Card>

      {result && (
        <>
          <Card className="card">
            <CardContent className="card-content">
              <p><b>Capital bancaire :</b> {Math.round(result.bankCap)} €</p>
              <p><b>Mensualité banque :</b> {Math.round(result.bankMonthly)} €</p>
              <p><b>Coût intérêts bancaires :</b> {Math.round(result.interestBankTotal)} €</p>
              <p>
                <b>Capital bancaire :</b> {Math.round(result.bankCap)} €
              </p>
              <p>
                <b>Mensualité banque :</b> {Math.round(result.bankMonthly)} €
              </p>
              <p>
                <b>Coût intérêts bancaires :</b>{" "}
                {Math.round(result.interestBankTotal)} €
              </p>
            </CardContent>
          </Card>

       <Card className="card">
  <CardContent className="card-content">
          <Card className="card">
            <CardContent className="card-content">
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={result.global}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line dataKey="bank" stroke="#8884d8" name="Banque" />
                  <Line dataKey="al" stroke="#82ca9d" name="Action Logement" />
                  <Line dataKey="pro" stroke="#ffc658" name="Pro BTP" />
                  <Line dataKey="ptz" stroke="#ff7300" name="PTZ" />
                  <Line dataKey="family" stroke="#000000" name="Familial" />
                  <Line dataKey="total" stroke="#ff0000" name="Total" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

