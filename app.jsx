import { useEffect, useMemo, useState } from "react";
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
  return <div className={`card ${className}`}>{children}</div>;
}

function CardContent({ children, className = "" }) {
  return <div className={`card-content ${className}`}>{children}</div>;
}

function Input({ className = "", ...props }) {
  return <input {...props} className={`input ${className}`} />;
}

function Button({ children, className = "", ...props }) {
  return (
    <button {...props} className={`button ${className}`}>
      {children}
    </button>
  );
}

function SectionHeader({ icon, eyebrow, title }) {
  return (
    <div className="section-header">
      <div className="section-icon" aria-hidden="true">
        {icon}
      </div>
      <div>
        <p className="section-eyebrow">{eyebrow}</p>
        <h2 className="section-title">{title}</h2>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

function SummaryTile({ label, value, tone = "blue" }) {
  return (
    <div className={`summary-tile ${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function formatCurrency(value) {
  return `${Math.round(value).toLocaleString("fr-FR")} €`;
}

function parseExtraPayments(text) {
  const map = {};
  if (!text) return map;
  text.split(",").forEach((pair) => {
    const [m, v] = pair.split(":");
    const month = parseInt(m);
    const value = parseFloat(v);
    if (!isNaN(month) && !isNaN(value)) map[month] = value;
  });
  return map;
}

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
      const i = p.cap * rp;
      let c = p.monthly - i;
      if (p.cap - c < 0) c = p.cap;
      p.cap -= c;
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
  const [activeChart, setActiveChart] = useState("capital");

  const projectBreakdown = useMemo(
    () => [
      { label: "Prix du terrain", value: 85000 },
      { label: "Prix de la construction", value: 98000 },
      { label: "Frais de notaire", value: 9800 },
      { label: "Frais annexes", value: 7000 },
    ],
    [],
  );

  const calculate = () => {
    const extras = parseExtraPayments(extraInput);

    const bankCap =
      projectCost - apport - familyInitial - al.cap - pro.cap - ptz.cap;

    const bankMonthly = Math.max(
      totalMonthly - al.monthly - pro.monthly - ptz.monthly,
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
      includeInFamily,
    });

    setResult({
      global: sim.data,
      bankMonthly,
      bankCap,
      interestBankTotal: sim.interestBankTotal,
    });
  };

  useEffect(() => {
    calculate();
  }, [
    apport,
    familyInitial,
    bankRate,
    al,
    pro,
    ptz,
    familyAnnual,
    totalMonthly,
    includeInFamily,
    extraInput,
  ]);

  const bankDuration =
    result?.global?.reduce(
      (duration, point) => (point.bank > 0 ? point.month : duration),
      0,
    ) ?? 0;

  return (
    <div className="app">
      <style>{styles}</style>
      <header className="hero">
        <p className="hero-kicker">Courtier immobilier</p>
        <h1 className="page-title">Simulateur Crédit Immobilier PRO+</h1>
        <p className="hero-subtitle">
          Une vision claire, premium et instantanée de votre financement.
        </p>
      </header>

      <main className="dashboard-grid">
        <Card className="project-card">
          <CardContent>
            <SectionHeader
              icon="🏠"
              eyebrow="Section 1"
              title="Coût du projet"
            />
            <div className="cost-list">
              {projectBreakdown.map((item) => (
                <div className="cost-row" key={item.label}>
                  <span>{item.label}</span>
                  <strong>{formatCurrency(item.value)}</strong>
                </div>
              ))}
            </div>
            <div className="total-box">
              <span>Coût total du projet</span>
              <strong>{formatCurrency(projectCost)}</strong>
            </div>
          </CardContent>
        </Card>

        <Card className="financing-card wide-card">
          <CardContent>
            <SectionHeader icon="🏦" eyebrow="Section 2" title="Financement" />
            <div className="two-column">
              <div className="form-grid">
                <Field label="Apport personnel">
                  <Input
                    type="number"
                    value={apport}
                    onChange={(e) => setApport(+e.target.value)}
                  />
                </Field>
                <Field label="Prêt familial">
                  <Input
                    type="number"
                    value={familyInitial}
                    onChange={(e) => setFamilyInitial(+e.target.value)}
                  />
                </Field>
                <Field label="Mensualité globale">
                  <Input
                    type="number"
                    value={totalMonthly}
                    onChange={(e) => setTotalMonthly(+e.target.value)}
                  />
                </Field>
                <Field label="Taux bancaire">
                  <Input
                    type="number"
                    value={bankRate}
                    onChange={(e) => setBankRate(+e.target.value)}
                  />
                </Field>
              </div>
              <div className="highlight-stack">
                <SummaryTile
                  label="Capital bancaire calculé automatiquement"
                  value={formatCurrency(result?.bankCap ?? 0)}
                  tone="blue"
                />
                <SummaryTile
                  label="Mensualité bancaire"
                  value={formatCurrency(result?.bankMonthly ?? 0)}
                  tone="green"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="wide-card">
          <CardContent>
            <SectionHeader icon="🤝" eyebrow="Section 3" title="Prêts aidés" />
            <div className="loan-cards">
              <div className="loan-card">
                <h3>Action Logement</h3>
                <Field label="Capital">
                  <Input
                    type="number"
                    value={al.cap}
                    onChange={(e) => setAl({ ...al, cap: +e.target.value })}
                  />
                </Field>
                <Field label="Taux">
                  <Input
                    type="number"
                    value={al.rate}
                    onChange={(e) => setAl({ ...al, rate: +e.target.value })}
                  />
                </Field>
                <Field label="Mensualité">
                  <Input
                    type="number"
                    value={al.monthly}
                    onChange={(e) => setAl({ ...al, monthly: +e.target.value })}
                  />
                </Field>
              </div>
              <div className="loan-card">
                <h3>Pro BTP</h3>
                <Field label="Capital">
                  <Input
                    type="number"
                    value={pro.cap}
                    onChange={(e) => setPro({ ...pro, cap: +e.target.value })}
                  />
                </Field>
                <Field label="Taux">
                  <Input
                    type="number"
                    value={pro.rate}
                    onChange={(e) => setPro({ ...pro, rate: +e.target.value })}
                  />
                </Field>
                <Field label="Mensualité">
                  <Input
                    type="number"
                    value={pro.monthly}
                    onChange={(e) =>
                      setPro({ ...pro, monthly: +e.target.value })
                    }
                  />
                </Field>
              </div>
              <div className="loan-card">
                <h3>PTZ</h3>
                <Field label="Capital">
                  <Input
                    type="number"
                    value={ptz.cap}
                    onChange={(e) => setPtz({ ...ptz, cap: +e.target.value })}
                  />
                </Field>
                <Field label="Taux">
                  <Input type="number" value={0} disabled />
                </Field>
                <Field label="Mensualité">
                  <Input
                    type="number"
                    value={ptz.monthly}
                    onChange={(e) =>
                      setPtz({ ...ptz, monthly: +e.target.value })
                    }
                  />
                </Field>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="wide-card">
          <CardContent>
            <SectionHeader
              icon="⚡"
              eyebrow="Section 4"
              title="Remboursements anticipés"
            />
            <div className="repayment-grid">
              <Field label="Remboursement familial annuel">
                <Input
                  type="number"
                  value={familyAnnual}
                  onChange={(e) => setFamilyAnnual(+e.target.value)}
                />
              </Field>
              <Field label="Remboursements anticipés">
                <Input
                  value={extraInput}
                  onChange={(e) => setExtraInput(e.target.value)}
                />
              </Field>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={includeInFamily}
                  onChange={(e) => setIncludeInFamily(e.target.checked)}
                />
                <span>Inclure dans dette familiale</span>
              </label>
              <div className="button-row">
                <Button onClick={calculate}>Simuler</Button>
                <Button className="secondary" disabled>
                  Optimiser
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {result && (
          <>
            <Card className="wide-card">
              <CardContent>
                <SectionHeader
                  icon="📊"
                  eyebrow="Section 5"
                  title="Résultats"
                />
                <div className="kpi-grid">
                  <SummaryTile
                    label="Capital bancaire"
                    value={formatCurrency(result.bankCap)}
                    tone="blue"
                  />
                  <SummaryTile
                    label="Intérêts bancaires"
                    value={formatCurrency(result.interestBankTotal)}
                    tone="orange"
                  />
                  <SummaryTile
                    label="Durée bancaire"
                    value={`${bankDuration} mois`}
                    tone="red"
                  />
                  <SummaryTile
                    label="Mensualité banque"
                    value={formatCurrency(result.bankMonthly)}
                    tone="green"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="wide-card">
              <CardContent>
                <SectionHeader
                  icon="📈"
                  eyebrow="Section 6"
                  title="Graphiques"
                />
                <div className="tabs">
                  <button
                    className={activeChart === "capital" ? "active" : ""}
                    onClick={() => setActiveChart("capital")}
                  >
                    Evolution des capitaux
                  </button>
                  <button
                    className={activeChart === "interest" ? "active" : ""}
                    onClick={() => setActiveChart("interest")}
                  >
                    Evolution des intérêts cumulés
                  </button>
                </div>
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={result.global}>
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      {activeChart === "capital" ? (
                        <>
                          <Line dataKey="bank" stroke="#8884d8" name="Banque" />
                          <Line
                            dataKey="al"
                            stroke="#82ca9d"
                            name="Action Logement"
                          />
                          <Line dataKey="pro" stroke="#ffc658" name="Pro BTP" />
                          <Line dataKey="ptz" stroke="#ff7300" name="PTZ" />
                          <Line
                            dataKey="family"
                            stroke="#000000"
                            name="Familial"
                          />
                          <Line dataKey="total" stroke="#ff0000" name="Total" />
                        </>
                      ) : (
                        <Line
                          dataKey="interestBankCumulative"
                          stroke="#f97316"
                          name="Intérêts bancaires cumulés"
                        />
                      )}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}

const styles = `
  :root { color: #102033; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #f5f7fa; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f5f7fa; }
  .app { min-height: 100vh; padding: 40px clamp(16px, 4vw, 56px); background: radial-gradient(circle at top left, #e8f1ff 0, transparent 32%), #f5f7fa; }
  .hero { max-width: 1180px; margin: 0 auto 28px; }
  .hero-kicker, .section-eyebrow { margin: 0 0 6px; color: #16a34a; font-size: 0.78rem; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; }
  .page-title { margin: 0; color: #0f2a44; font-size: clamp(2rem, 5vw, 4rem); line-height: 1; letter-spacing: -0.06em; }
  .hero-subtitle { margin: 14px 0 0; color: #617083; font-size: 1.08rem; }
  .dashboard-grid { display: grid; grid-template-columns: minmax(280px, 0.85fr) minmax(0, 1.15fr); gap: 22px; max-width: 1180px; margin: 0 auto; }
  .card { background: rgba(255,255,255,0.96); border: 1px solid rgba(15,42,68,0.08); border-radius: 16px; box-shadow: 0 18px 45px rgba(15,42,68,0.08); }
  .wide-card { grid-column: span 2; }
  .card-content { padding: clamp(20px, 3vw, 30px); }
  .section-header { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
  .section-icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 15px; background: #0f2a44; box-shadow: 0 12px 24px rgba(15,42,68,0.22); font-size: 1.4rem; }
  .section-title { margin: 0; color: #0f2a44; font-size: 1.45rem; letter-spacing: -0.03em; }
  .cost-list { display: grid; gap: 12px; }
  .cost-row { display: flex; justify-content: space-between; gap: 16px; padding-bottom: 12px; border-bottom: 1px solid #eef2f6; color: #617083; }
  .cost-row strong { color: #0f2a44; }
  .total-box { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-top: 22px; padding: 20px; border-radius: 16px; color: white; background: linear-gradient(135deg, #0f2a44, #2563eb); }
  .total-box strong { font-size: 1.5rem; }
  .two-column { display: grid; grid-template-columns: 1fr 0.9fr; gap: 24px; }
  .form-grid, .repayment-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
  .field { display: grid; gap: 8px; color: #475569; font-size: 0.92rem; font-weight: 700; }
  .input { width: 100%; height: 44px; border: 1px solid #d9e2ec; border-radius: 12px; padding: 0 14px; background: #fbfdff; color: #0f2a44; font: inherit; outline: none; transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease; }
  .input:focus { border-color: #2563eb; background: white; box-shadow: 0 0 0 4px rgba(37,99,235,0.12); }
  .input:disabled { color: #94a3b8; background: #f1f5f9; }
  .highlight-stack, .kpi-grid { display: grid; gap: 16px; }
  .kpi-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .summary-tile { min-height: 120px; display: flex; flex-direction: column; justify-content: space-between; gap: 18px; padding: 22px; border-radius: 16px; color: white; box-shadow: 0 16px 28px rgba(15,42,68,0.12); }
  .summary-tile span { opacity: 0.88; font-weight: 700; }
  .summary-tile strong { font-size: clamp(1.55rem, 3vw, 2.15rem); line-height: 1; font-weight: 900; }
  .summary-tile.blue { background: linear-gradient(135deg, #0f2a44, #2563eb); }
  .summary-tile.green { background: linear-gradient(135deg, #15803d, #22c55e); }
  .summary-tile.orange { background: linear-gradient(135deg, #c2410c, #f97316); }
  .summary-tile.red { background: linear-gradient(135deg, #991b1b, #ef4444); }
  .loan-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
  .loan-card { display: grid; gap: 14px; padding: 20px; border: 1px solid #eef2f6; border-radius: 16px; background: linear-gradient(180deg, #ffffff, #f8fafc); }
  .loan-card h3 { margin: 0 0 4px; color: #0f2a44; }
  .checkbox-row { align-items: center; display: flex; gap: 10px; padding: 12px 0; color: #475569; font-weight: 700; }
  .checkbox-row input { width: 18px; height: 18px; accent-color: #2563eb; }
  .button-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; }
  .button { min-height: 44px; border: 0; border-radius: 12px; padding: 0 22px; color: white; background: linear-gradient(135deg, #0f2a44, #2563eb); font: inherit; font-weight: 800; cursor: pointer; transition: transform 180ms ease, box-shadow 180ms ease, opacity 180ms ease; box-shadow: 0 12px 22px rgba(37,99,235,0.24); }
  .button:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 16px 30px rgba(37,99,235,0.3); }
  .button.secondary { background: #e2e8f0; color: #64748b; box-shadow: none; }
  .button:disabled { cursor: not-allowed; opacity: 0.72; }
  .tabs { display: inline-flex; gap: 8px; padding: 6px; margin-bottom: 18px; border-radius: 14px; background: #eef2f6; }
  .tabs button { min-height: 40px; border: 0; border-radius: 10px; padding: 0 16px; background: transparent; color: #64748b; font-weight: 800; cursor: pointer; }
  .tabs button.active { color: white; background: #0f2a44; box-shadow: 0 8px 16px rgba(15,42,68,0.16); }
  .chart-box { padding: 12px; border: 1px solid #eef2f6; border-radius: 16px; background: #ffffff; }
  @media (max-width: 900px) { .dashboard-grid, .two-column, .form-grid, .repayment-grid, .loan-cards, .kpi-grid { grid-template-columns: 1fr; } .wide-card { grid-column: span 1; } .tabs { display: grid; } }
`;
