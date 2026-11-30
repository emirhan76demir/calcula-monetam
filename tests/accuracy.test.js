const test = require("node:test");
const assert = require("node:assert/strict");

global.window = globalThis;
require("../js/i18n.js");
const CM = require("../js/core.js");

const RAW = { TRY: 50.55, EUR: 0.9107, GBP: 0.762, JPY: 158.6, CNY: 6.68, RUB: 80, CHF: 0.81, XAU: 0.000283, XAG: 0.0244, BTC: 0.0000177, ETH: 0.000635 };
const R = CM.normalize("USD", RAW);
const codes = Object.keys(R);
const lex = CM.buildLexicon(window.CM_I18N, codes);

const TR = { dec: ",", spaceGroup: false };
const EN = { dec: ".", spaceGroup: false };
const RU = { dec: ",", spaceGroup: true };

function doc(text, fmt, target, pairs) {
  return CM.evalDocument(text, { lex, R, target: target || "USD", fmt: fmt || EN, pairs });
}
function line(text, fmt, target, pairs) {
  return doc(text, fmt, target, pairs)[0];
}
function scalar(text, fmt) {
  const p = line(text, fmt);
  assert.notEqual(p.kind, "error", text + " -> " + JSON.stringify(p.err));
  assert.equal(p.res.scalar, true, text);
  return p.res.total;
}
function total(text, fmt, target) {
  const p = line(text, fmt, target);
  assert.notEqual(p.kind, "error", text + " -> " + JSON.stringify(p.err));
  return p.res.total;
}
function conv(amount, from, to, pairs) {
  return CM.convert({ k: "m", m: { [from]: amount } }, to, R, pairs);
}
function near(a, b, eps) {
  assert.ok(Math.abs(a - b) <= (eps || 1e-9) * Math.max(1, Math.abs(b)), a + " !~ " + b);
}
function fees(res, f, dir, target) {
  return CM.applyFees(Object.assign({ target }, res), f, dir);
}
function allFinite(o) {
  Object.keys(o).forEach((k) => {
    if (typeof o[k] === "number") assert.ok(Number.isFinite(o[k]), k + " = " + o[k]);
  });
}
function src(id, rates) {
  return { id, ok: true, time: 1, R: rates };
}

const FIAT = ["USD", "EUR", "GBP", "JPY", "CNY", "RUB", "CHF", "TRY"];
const METALS = ["XAU", "XAG", "GAU", "GAG"];
const COINS = ["BTC", "ETH"];

test("round trip fiat pairs returns the original amount", () => {
  for (const a of FIAT) for (const b of FIAT) {
    const x = 1234.5678;
    near(conv(conv(x, a, b).total, b, a).total, x, 1e-12);
  }
});

test("round trip metals and crypto against fiat returns the original amount", () => {
  for (const a of METALS.concat(COINS)) for (const b of FIAT) {
    const x = 3.75;
    near(conv(conv(x, a, b).total, b, a).total, x, 1e-12);
  }
});

test("round trip through a long chain of fiat, metal and crypto", () => {
  const chain = ["GAU", "BTC", "TRY", "XAG", "ETH", "EUR"];
  let v = 2;
  for (let i = 0; i < chain.length; i++) v = conv(v, chain[i], chain[(i + 1) % chain.length]).total;
  near(v, 2, 1e-12);
});

test("cross rate A to B equals A to USD to B for every pair", () => {
  for (const a of codes) for (const b of codes) {
    const direct = conv(7.5, a, b).total;
    const viaUsd = conv(conv(7.5, a, "USD").total, "USD", b).total;
    near(direct, viaUsd, 1e-12);
  }
});

test("rates normalized from a non-USD base match the USD base", () => {
  const trBase = CM.normalize("TRY", { TRY: 1, USD: 1 / 50.55, EUR: 0.9107 / 50.55 });
  near(trBase.TRY, 50.55, 1e-12);
  near(trBase.EUR, 0.9107, 1e-12);
});

test("gram gold equals ounce gold divided by the troy gram constant", () => {
  near(R.GAU, RAW.XAU * CM.GRAM, 1e-12);
  near(conv(1, "XAU", "GAU").total, CM.GRAM, 1e-12);
  near(conv(CM.GRAM, "GAU", "XAU").total, 1, 1e-12);
});

test("document evaluation round trips through the target currency", () => {
  const there = total("1000 eur", EN, "TRY");
  near(there, conv(1000, "EUR", "TRY").total, 1e-12);
  near(total(there + " try", EN, "EUR"), 1000, 1e-12);
});

test("own pair rate overrides the cross rate and inverts consistently", () => {
  const pairs = { "USD>TRY": 40 };
  near(conv(10, "USD", "TRY", pairs).total, 400);
  near(conv(400, "TRY", "USD", pairs).total, 10);
  assert.equal(conv(10, "USD", "TRY", pairs).comps[0].own, true);
});

test("pairRate bridges through a shared leg and returns zero when unknown", () => {
  const pairs = { "EUR>TRY": 55, "USD>TRY": 50 };
  near(CM.pairRate(pairs, "EUR", "USD"), 1.1);
  near(CM.pairRate(pairs, "USD", "EUR"), 1 / 1.1);
  assert.equal(CM.pairRate(pairs, "EUR", "EUR"), 0);
  assert.equal(CM.pairRate(null, "EUR", "USD"), 0);
  assert.equal(CM.pairRate(pairs, "EUR", "GBP"), 0);
});

test("very large amounts stay finite and round trip", () => {
  for (const x of [1e12, 1e15]) {
    for (const c of ["EUR", "TRY", "JPY", "BTC", "GAU", "XAU"]) {
      const out = conv(x, c, "USD");
      allFinite(out);
      near(conv(out.total, "USD", c).total, x, 1e-12);
    }
  }
});

test("very large literal amounts parse and convert", () => {
  near(total("1000000000000 usd", EN, "EUR"), 1e12 * R.EUR, 1e-12);
  assert.ok(Number.isFinite(total("1000000000000000 usd", EN, "EUR")));
});

test("very small crypto amounts are not rounded away", () => {
  const out = conv(1e-8, "BTC", "USD");
  assert.ok(out.total > 0);
  near(out.total, 1e-8 / RAW.BTC, 1e-12);
  near(conv(out.total, "USD", "BTC").total, 1e-8, 1e-9);
  const p = line("0.00000001 btc", EN, "USD");
  assert.equal(p.kind, "expr");
  near(p.res.total, 1e-8 / RAW.BTC, 1e-12);
});

test("zero amounts convert to exactly zero without NaN", () => {
  for (const c of codes) {
    const out = conv(0, c, "USD");
    assert.equal(out.total, 0);
    allFinite(out);
  }
  assert.equal(total("0 eur", EN, "TRY"), 0);
  assert.equal(total("0 eur + 0 usd", EN, "TRY"), 0);
});

test("negative amounts keep their sign across conversion", () => {
  near(total("-100 eur", EN, "TRY"), -conv(100, "EUR", "TRY").total, 1e-12);
  near(total("100 eur - 150 eur", EN, "USD"), -50 / R.EUR, 1e-12);
  near(conv(-5, "BTC", "USD").total, -conv(5, "BTC", "USD").total, 1e-12);
});

test("mixed positive and negative components net out", () => {
  near(total("100 usd - 100 usd", EN, "TRY"), 0, 1e-9);
  near(total("100 eur + 50 usd - 100 eur", EN, "USD"), 50, 1e-9);
});

test("many-term mixed lines sum exactly like their parts", () => {
  const terms = [];
  let expect = 0;
  for (let i = 1; i <= 60; i++) {
    const c = ["eur", "usd", "gbp", "jpy", "try"][i % 5];
    terms.push(i + " " + c);
    expect += conv(i, c.toUpperCase(), "USD").total;
  }
  const p = line(terms.join(" + "), EN, "USD");
  assert.notEqual(p.kind, "error");
  near(p.res.total, expect, 1e-12);
  allFinite(p.res);
});

test("no NaN or Infinity leaks from odd lines", () => {
  const inputs = ["0 eur / 3", "5 eur * 0", "100 usd - 100 usd", "1e300 usd * 1e300", "0.0000000000001 eur", "1 usd / 0", "0 / 0", "10% of 0 eur", "999999999999999999999 usd"];
  for (const t of inputs) {
    const p = line(t, EN, "TRY");
    if (p.kind === "error") continue;
    assert.ok(Number.isFinite(p.res.total), t + " -> " + p.res.total);
    p.res.comps.forEach((c) => assert.ok(Number.isFinite(c.v), t));
  }
});

test("parseNumber handles turkish grouping and decimals", () => {
  assert.equal(CM.parseNumber("1.234,56", ","), 1234.56);
  assert.equal(CM.parseNumber("1.234.567,89", ","), 1234567.89);
  assert.equal(CM.parseNumber("0,001", ","), 0.001);
  assert.equal(CM.parseNumber("1.000", ","), 1000);
  assert.equal(CM.parseNumber("12,345", ","), 12.345);
});

test("parseNumber handles english grouping and decimals", () => {
  assert.equal(CM.parseNumber("1,234.56", "."), 1234.56);
  assert.equal(CM.parseNumber("1,234,567.89", "."), 1234567.89);
  assert.equal(CM.parseNumber("0.001", "."), 0.001);
  assert.equal(CM.parseNumber("1,000", "."), 1000);
  assert.equal(CM.parseNumber("12.345", "."), 12.345);
});

test("parseNumber handles russian space grouping", () => {
  assert.equal(CM.parseNumber("1 234,56", ","), 1234.56);
  assert.equal(CM.parseNumber("1 234 567,5", ","), 1234567.5);
});

test("expressions evaluate per locale format", () => {
  assert.equal(scalar("1.234,56 + 1", TR), 1235.56);
  assert.equal(scalar("1,234.56 + 1", EN), 1235.56);
  assert.equal(scalar("1 234,56 + 1", RU), 1235.56);
  assert.equal(scalar("1 234 567,5", RU), 1234567.5);
});

test("k suffix multiplies by a thousand", () => {
  assert.equal(scalar("10k", EN), 10000);
  assert.equal(scalar("10k", TR), 10000);
  assert.equal(scalar("10K", EN), 10000);
  assert.equal(scalar("1.5k", EN), 1500);
  assert.equal(scalar("1,5k", TR), 1500);
  near(total("10k eur", EN, "USD"), 10000 / R.EUR, 1e-12);
});

test("decimal arithmetic avoids visible float drift", () => {
  near(scalar("0.1 + 0.2", EN), 0.3, 1e-12);
  near(scalar("1.1 * 3", EN), 3.3, 1e-12);
  near(total("0.1 usd + 0.2 usd", EN, "USD"), 0.3, 1e-12);
});

test("applyFees sell net equals mid minus cost and buy net equals mid plus cost", () => {
  const res = conv(250, "EUR", "TRY");
  const f = { spread: 1.5, commission: 0.8, fixed: 7, tax: 0.2 };
  const s = fees(res, f, "sell", "TRY");
  const b = fees(res, f, "buy", "TRY");
  near(s.net, res.total - s.cost);
  near(b.net, res.total + b.cost);
  near(s.mid, res.total);
  near(b.mid, res.total);
});

test("applyFees cost is never negative for any input combination", () => {
  const res = conv(80, "GBP", "TRY");
  const vals = [-50, -1, 0, 0.5, 3, 99, 100, 250, "abc", null, undefined, NaN];
  for (const dir of ["buy", "sell"]) for (const sp of vals) for (const cm of vals) {
    const f = fees(res, { spread: sp, commission: cm, fixed: sp, tax: cm }, dir, "TRY");
    assert.ok(!(f.cost < 0), JSON.stringify([dir, sp, cm]));
  }
});

test("applyFees output stays finite for ordinary and invalid fee values", () => {
  const res = conv(80, "GBP", "TRY");
  for (const v of [-50, 0, 1, 100, 250, "x", null, undefined, NaN]) {
    for (const dir of ["buy", "sell"]) {
      allFinite(fees(res, { spread: v, commission: v, fixed: v, tax: v }, dir, "TRY"));
    }
  }
});

test("applyFees with infinite fee inputs stays finite", { todo: "Infinity in a fee field yields an infinite cost" }, () => {
  const res = conv(80, "GBP", "TRY");
  allFinite(fees(res, { spread: Infinity, commission: 1, fixed: 0, tax: 0 }, "sell", "TRY"));
  allFinite(fees(res, { spread: 1, commission: 1, fixed: Infinity, tax: 0 }, "sell", "TRY"));
});

test("applyFees zero fees leaves net equal to mid", () => {
  const res = conv(80, "GBP", "TRY");
  for (const dir of ["buy", "sell"]) {
    const f = fees(res, { spread: 0, commission: 0, fixed: 0, tax: 0 }, dir, "TRY");
    assert.equal(f.cost, 0);
    assert.equal(f.net, res.total);
  }
});

test("buying then selling the same amount loses about the round trip fees", () => {
  const f = { spread: 2, commission: 1, fixed: 0, tax: 0 };
  const res = conv(1000, "USD", "TRY");
  const bought = fees(res, f, "buy", "TRY");
  const sold = fees(res, f, "sell", "TRY");
  const loss = bought.net - sold.net;
  near(loss, bought.cost + sold.cost);
  const expected = res.total * (0.02 + 0.02);
  assert.ok(loss > 0);
  assert.ok(Math.abs(loss - expected) / expected < 0.02, loss + " vs " + expected);
});

test("round trip loss grows with each fee component", () => {
  const res = conv(1000, "USD", "TRY");
  const loss = (f) => fees(res, f, "buy", "TRY").net - fees(res, f, "sell", "TRY").net;
  const base = { spread: 1, commission: 0, fixed: 0, tax: 0 };
  assert.ok(loss(base) < loss({ spread: 2, commission: 0, fixed: 0, tax: 0 }));
  assert.ok(loss(base) < loss({ spread: 1, commission: 1, fixed: 0, tax: 0 }));
  assert.ok(loss(base) < loss({ spread: 1, commission: 0, fixed: 5, tax: 0 }));
  assert.ok(loss(base) < loss({ spread: 1, commission: 0, fixed: 0, tax: 1 }));
});

test("fees apply only to the foreign part of a mixed value", () => {
  const res = CM.convert({ k: "m", m: { USD: 100, TRY: 1000 } }, "TRY", R);
  const f = fees(res, { spread: 2, commission: 1, fixed: 0, tax: 1 }, "sell", "TRY");
  const foreign = 100 * R.TRY;
  near(f.foreign, foreign);
  near(f.spread, foreign * 0.01);
  near(f.tax, foreign * 0.01);
  near(f.net, res.total - f.cost);
  const only = fees(CM.convert({ k: "m", m: { USD: 100 } }, "TRY", R), { spread: 2, commission: 1, fixed: 0, tax: 1 }, "sell", "TRY");
  near(f.cost, only.cost);
});

test("fees on a target-only value are zero while the fixed fee is also skipped", () => {
  const res = CM.convert({ k: "m", m: { TRY: 1000 } }, "TRY", R);
  const f = fees(res, { spread: 5, commission: 5, fixed: 50, tax: 5 }, "buy", "TRY");
  assert.equal(f.cost, 0);
  assert.equal(f.net, 1000);
});

test("own-rate components skip spread but keep commission and tax", () => {
  const res = CM.convert({ k: "m", m: { USD: 100 } }, "TRY", R, { "USD>TRY": 40 });
  const f = fees(res, { spread: 3, commission: 2, fixed: 0, tax: 1 }, "sell", "TRY");
  assert.equal(f.spread, 0);
  near(f.commission, 4000 * 0.02);
  near(f.tax, 40);
});

test("spread applies to the market part only when own and market components are mixed", () => {
  const res = CM.convert({ k: "m", m: { USD: 100, EUR: 100 } }, "TRY", R, { "USD>TRY": 40 });
  const f = fees(res, { spread: 2, commission: 0, fixed: 0, tax: 0 }, "sell", "TRY");
  near(f.spread, (100 * R.TRY / R.EUR) * 0.01);
});

test("fixed fee is charged once and independent of amount", () => {
  const f0 = { spread: 0, commission: 0, fixed: 25, tax: 0 };
  const small = fees(conv(1, "USD", "TRY"), f0, "sell", "TRY");
  const large = fees(conv(1e6, "USD", "TRY"), f0, "sell", "TRY");
  assert.equal(small.fixed, 25);
  assert.equal(large.fixed, 25);
  near(small.net, conv(1, "USD", "TRY").total - 25);
});

test("negative fee inputs are clamped to zero", () => {
  const res = conv(100, "USD", "TRY");
  const f = fees(res, { spread: -2, commission: -1, fixed: -10, tax: -3 }, "buy", "TRY");
  assert.equal(f.cost, 0);
  assert.equal(f.net, res.total);
});

test("percentages of 100 or more give a finite non-negative cost", () => {
  const res = conv(100, "USD", "TRY");
  for (const p of [100, 150]) {
    for (const dir of ["sell", "buy"]) {
      const f = fees(res, { spread: p, commission: p, fixed: 0, tax: p }, dir, "TRY");
      allFinite(f);
      assert.ok(f.cost >= 0);
    }
  }
});

test("a spread above 200 percent never makes the sell cost negative", { todo: "sell commission base (F minus spread) goes negative, so cost is negative for spread 1000" }, () => {
  const res = conv(100, "USD", "TRY");
  const f = fees(res, { spread: 1000, commission: 1000, fixed: 0, tax: 1000 }, "sell", "TRY");
  assert.ok(f.cost >= 0, "cost " + f.cost);
});

test("selling with commission and tax above 100 percent never yields negative proceeds", { todo: "applyFees does not clamp sell net at zero" }, () => {
  const res = conv(100, "USD", "TRY");
  const f = fees(res, { spread: 0, commission: 100, fixed: 0, tax: 50 }, "sell", "TRY");
  assert.ok(f.net >= 0, "net " + f.net);
});

test("selling with a fixed fee above the amount does not return a negative net", { todo: "applyFees does not clamp sell net at zero" }, () => {
  const res = conv(1, "USD", "TRY");
  const f = fees(res, { spread: 0, commission: 0, fixed: 1000, tax: 0 }, "sell", "TRY");
  assert.ok(f.net >= 0, "net " + f.net);
});

test("fees on negative foreign amounts use the absolute foreign size", () => {
  const f0 = { spread: 2, commission: 1, fixed: 0, tax: 0 };
  const f = fees(conv(-100, "USD", "TRY"), f0, "sell", "TRY");
  assert.ok(f.cost > 0);
  near(f.foreign, -100 * R.TRY);
  near(f.cost, fees(conv(100, "USD", "TRY"), f0, "sell", "TRY").cost);
});

test("fees on a zero foreign amount cost nothing", () => {
  const f = fees(conv(0, "USD", "TRY"), { spread: 2, commission: 1, fixed: 10, tax: 1 }, "sell", "TRY");
  assert.equal(f.cost, 0);
  assert.equal(f.pct, 0);
});

test("pct is cost divided by the foreign amount", () => {
  const f = fees(conv(100, "EUR", "TRY"), { spread: 1, commission: 1, fixed: 3, tax: 0 }, "sell", "TRY");
  near(f.pct, f.cost / Math.abs(f.foreign));
});

function netGross(mid, f, dir, hasOwn, fixed) {
  const sp = hasOwn ? 0 : Math.max(0, +f.spread || 0) / 100;
  const cm = Math.max(0, +f.commission || 0) / 100;
  const tx = Math.max(0, +f.tax || 0) / 100;
  if (dir === "buy") return Math.max(0, (mid - fixed) / ((1 + sp / 2) * (1 + cm) + tx));
  const k = (1 - sp / 2) * (1 - cm) - tx;
  return k > 0 ? (mid + fixed) / k : NaN;
}

test("net reverse calculation forward check for buy", () => {
  const f = { spread: 2, commission: 1, fixed: 10, tax: 0.5 };
  const gross = netGross(6000, f, "buy", false, 10);
  near(fees(conv(gross / R.TRY, "USD", "TRY"), f, "buy", "TRY").net, 6000, 1e-9);
});

test("net reverse calculation forward check for sell", () => {
  const f = { spread: 2, commission: 1, fixed: 10, tax: 0.5 };
  const gross = netGross(5000, f, "sell", false, 10);
  near(fees(conv(gross / R.TRY, "USD", "TRY"), f, "sell", "TRY").net, 5000, 1e-9);
});

test("net reverse calculation holds for many fee combinations in both directions", () => {
  const combos = [
    { spread: 0, commission: 0, fixed: 0, tax: 0 },
    { spread: 1.5, commission: 0, fixed: 0, tax: 0 },
    { spread: 0, commission: 2.5, fixed: 0, tax: 0 },
    { spread: 0.2, commission: 0.1, fixed: 0, tax: 0 },
    { spread: 3, commission: 2, fixed: 25, tax: 1 },
    { spread: 0, commission: 0, fixed: 5, tax: 5 }
  ];
  for (const f of combos) for (const dir of ["buy", "sell"]) for (const wanted of [100, 5055, 123456.78]) {
    const gross = netGross(wanted, f, dir, false, Math.max(0, f.fixed));
    if (!(gross > 0)) continue;
    near(fees(conv(gross / R.TRY, "USD", "TRY"), f, dir, "TRY").net, wanted, 1e-9);
  }
});

test("net reverse calculation with an own rate skips spread and still round trips", () => {
  const f = { spread: 4, commission: 1, fixed: 0, tax: 0 };
  const gross = netGross(3900, f, "sell", true, 0);
  const res = CM.convert({ k: "m", m: { USD: gross / 40 } }, "TRY", R, { "USD>TRY": 40 });
  near(fees(res, f, "sell", "TRY").net, 3900, 1e-9);
});

test("net keyword is parsed and flagged on the line", () => {
  const p = line("100 usd net", EN, "TRY");
  assert.equal(p.net, true);
  assert.equal(p.kind, "expr");
  near(p.res.total, 100 * R.TRY, 1e-12);
});

test("merge ignores failed sources entirely", () => {
  const m = CM.merge([
    src("a", { USD: 1, EUR: 0.9 }),
    { id: "b", ok: false, err: "HTTP 500" },
    { id: "c", ok: false, R: { USD: 1, EUR: 5 } }
  ]);
  near(m.R.EUR, 0.9);
  assert.equal(m.R.USD, 1);
});

test("merge with every source failed returns only USD", () => {
  const m = CM.merge([{ id: "a", ok: false }, { id: "b", ok: false }]);
  assert.deepEqual(m.R, { USD: 1 });
  assert.deepEqual(m.codes, ["USD"]);
});

test("merge handles a source that lacks a currency", () => {
  const m = CM.merge([
    src("a", { USD: 1, EUR: 0.9, BTC: 0.00002 }),
    src("b", { USD: 1, EUR: 0.92 }),
    src("c", { USD: 1, EUR: 0.91 })
  ]);
  near(m.R.EUR, 0.91);
  near(m.R.BTC, 0.00002);
  assert.equal(m.spread.BTC, 0);
  assert.ok(m.spread.EUR > 0);
});

test("merge treats zero, negative and non-finite rates as missing", () => {
  const m = CM.merge([
    src("a", { USD: 1, EUR: 0.9, GBP: 0 }),
    src("b", { USD: 1, EUR: -1, GBP: 0.76 }),
    src("c", { USD: 1, EUR: Infinity, GBP: NaN })
  ]);
  near(m.R.EUR, 0.9);
  near(m.R.GBP, 0.76);
  Object.values(m.R).forEach((v) => assert.ok(Number.isFinite(v) && v > 0));
});

test("merge drops a more than 5 percent outlier only with three or more sources", () => {
  const m = CM.merge([src("a", { TRY: 50 }), src("b", { TRY: 50.5 }), src("c", { TRY: 51 }), src("d", { TRY: 53.6 })]);
  near(m.R.TRY, 50.5);
  const within = CM.merge([src("a", { TRY: 50 }), src("b", { TRY: 50.5 }), src("c", { TRY: 51 }), src("d", { TRY: 52.4 })]);
  near(within.R.TRY, 50.75);
});

test("merge outlier drop is symmetric for a low outlier", () => {
  const m = CM.merge([src("a", { TRY: 50 }), src("b", { TRY: 50.2 }), src("c", { TRY: 50.4 }), src("d", { TRY: 20 })]);
  near(m.R.TRY, 50.2);
  assert.ok(m.spread.TRY < 0.02);
});

test("merge with two disagreeing sources keeps both and uses their median", () => {
  const m = CM.merge([src("a", { TRY: 50 }), src("b", { TRY: 80 })]);
  near(m.R.TRY, 65);
  near(m.spread.TRY, 30 / 65);
});

test("merge result has USD equal to one and positive finite rates", () => {
  const m = CM.merge([src("a", { USD: 1.0001, EUR: 0.9 }), src("b", { USD: 0.9999, EUR: 0.9 })]);
  assert.equal(m.R.USD, 1);
  Object.values(m.R).forEach((v) => assert.ok(v > 0 && Number.isFinite(v)));
});

test("merged rates still round trip", () => {
  const m = CM.merge([src("a", R), src("b", Object.assign({}, R, { EUR: R.EUR * 1.001 })), src("c", R)]);
  const there = (100 * m.R.TRY) / m.R.EUR;
  near((there * m.R.EUR) / m.R.TRY, 100, 1e-12);
});

test("tcmb bundle older than five days is ignored and a younger one is used", async () => {
  const none = async () => ({ ok: false, status: 500 });
  const bundle = (age) => ({ time: Date.now() - age, base: "TRY", rates: { TRY: 1, USD: 1 / 50, EUR: 1 / 58, GBP: 1 / 66 } });
  globalThis.CM_TCMB = bundle(5 * 864e5 + 60e3);
  let out = await CM.fetchAll({ timeoutMs: 500 }, none);
  let t = out.find((x) => x.id === "tcmb");
  assert.equal(t.ok, false);
  assert.equal(t.err, "stale");
  globalThis.CM_TCMB = bundle(4 * 864e5);
  out = await CM.fetchAll({ timeoutMs: 500 }, none);
  t = out.find((x) => x.id === "tcmb");
  assert.equal(t.ok, true);
  delete globalThis.CM_TCMB;
});

test("stale tcmb data does not influence the merged rates", async () => {
  const fake = async (url) => {
    if (url.includes("frankfurter")) return { ok: true, json: async () => ({ date: "2026-11-20", rates: { TRY: 50, EUR: 0.9 } }) };
    if (url.includes("er-api")) return { ok: true, json: async () => ({ result: "success", time_last_update_unix: 1, rates: { TRY: 50.4, EUR: 0.9 } }) };
    return { ok: false, status: 500 };
  };
  globalThis.CM_TCMB = { time: Date.now() - 30 * 864e5, base: "TRY", rates: { TRY: 1, USD: 1 / 10, EUR: 1 / 11 } };
  const out = await CM.fetchAll({ timeoutMs: 500 }, fake);
  delete globalThis.CM_TCMB;
  assert.equal(out.find((x) => x.id === "tcmb").ok, false);
  near(CM.merge(out).R.TRY, 50.2);
});

test("tcmb bundle without a usable time is rejected", async () => {
  const none = async () => ({ ok: false, status: 500 });
  globalThis.CM_TCMB = { base: "TRY", rates: { TRY: 1, USD: 1 / 50, EUR: 1 / 58 } };
  const out = await CM.fetchAll({ timeoutMs: 500 }, none);
  delete globalThis.CM_TCMB;
  assert.equal(out.find((x) => x.id === "tcmb").ok, false);
});

test("a source returning no currencies is reported as failed", async () => {
  const fake = async (url) => {
    if (url.includes("frankfurter")) return { ok: true, json: async () => ({ date: "2026-11-20", rates: {} }) };
    return { ok: false, status: 500 };
  };
  const out = await CM.fetchAll({ timeoutMs: 500 }, fake);
  assert.equal(out.find((x) => x.id === "frankfurter").ok, false);
});

test("every fetch rejecting yields a merge with only USD", async () => {
  const boom = async () => { throw new Error("offline"); };
  const out = await CM.fetchAll({ timeoutMs: 500 }, boom);
  out.forEach((s) => assert.equal(s.ok, false));
  assert.deepEqual(CM.merge(out).R, { USD: 1 });
});

test("normalize drops invalid rates", () => {
  const n = CM.normalize("USD", { EUR: 0.9, BAD: 0, NEG: -2, NAN: "x" });
  assert.equal(n.EUR, 0.9);
  assert.equal(n.BAD, undefined);
  assert.equal(n.NEG, undefined);
  assert.equal(n.NAN, undefined);
  assert.deepEqual(CM.normalize("EUR", { USD: 0 }), {});
});

test("converting with a missing rate throws a typed error instead of returning NaN", () => {
  assert.throws(() => CM.convert({ k: "m", m: { ZZZ: 5 } }, "USD", R), (e) => e instanceof CM.Err);
  assert.throws(() => CM.convert({ k: "m", m: { USD: 5 } }, "ZZZ", R), (e) => e instanceof CM.Err);
});
