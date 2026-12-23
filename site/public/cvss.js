// CVSS 3.1 base score. Same as the code in the skill, checked by tests/test_skill.py for every possible answer.
export function cvss31(vector) {
  const m = Object.fromEntries(vector.replace("CVSS:3.1/", "").split("/").map(p => p.split(":")));
  const changed = m.S === "C", cia = { H: 0.56, L: 0.22, N: 0 };
  const pr = { N: 0.85, L: changed ? 0.68 : 0.62, H: changed ? 0.5 : 0.27 }[m.PR];
  const iss = 1 - (1 - cia[m.C]) * (1 - cia[m.I]) * (1 - cia[m.A]);
  const impact = changed ? 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15 : 6.42 * iss;
  const ease = 8.22 * { N: 0.85, A: 0.62, L: 0.55, P: 0.2 }[m.AV] * { L: 0.77, H: 0.44 }[m.AC] * pr * { N: 0.85, R: 0.62 }[m.UI];
  if (impact <= 0) return [0, "None"];
  const n = Math.round(Math.min((changed ? 1.08 : 1) * (impact + ease), 10) * 100000);
  const score = n % 10000 === 0 ? n / 100000 : (Math.floor(n / 10000) + 1) / 10;
  return [score, score >= 9 ? "Critical" : score >= 7 ? "High" : score >= 4 ? "Medium" : "Low"];
}
