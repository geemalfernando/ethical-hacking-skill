import { cvss31 } from "./cvss.js";

for (const b of document.querySelectorAll("[data-copy]")) {
  const label = b.textContent;
  b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Select it"; }
    setTimeout(() => { b.textContent = label; }, 1800);
  });
}

const ASK = [
  ["AV", "Where must the attacker be?", [["N", "Anywhere online"], ["A", "Same network"], ["L", "On the computer"], ["P", "Touching it"]]],
  ["AC", "Does it work every time?", [["L", "Yes"], ["H", "Only with luck or special conditions"]]],
  ["PR", "Which account is needed?", [["N", "None"], ["L", "Normal user"], ["H", "Admin"]]],
  ["UI", "Must another person do something, like click?", [["N", "No"], ["R", "Yes"]]],
  ["S", "Does it reach beyond the broken part?", [["U", "No"], ["C", "Yes"]]],
  ["C", "How much secret data can be read?", [["N", "None"], ["L", "Some"], ["H", "All of it"]]],
  ["I", "How much data can be changed?", [["N", "None"], ["L", "Some"], ["H", "All of it"]]],
  ["A", "How much can be taken down?", [["N", "Nothing"], ["L", "It gets slower"], ["H", "All of it"]]],
];
const CASES = [["Customers can open each other's orders", "NLLNUHNN"], ["A script runs in a visitor's browser", "NLNRCLLN"], ["Admin page without a login", "NLNNUHHH"], ["Error page shows the server version", "NLNNULNN"]];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
const form = document.getElementById("ask");
if (form) {
  for (const [key, q, options] of ASK) {
    const f = el("fieldset"), box = el("div", "options");
    f.append(el("legend", "", q));
    for (const [v, text] of options) {
      const l = el("label"), i = el("input");
      i.type = "radio"; i.name = key; i.value = v;
      l.append(i, el("span", "", text)); box.append(l);
    }
    f.append(box); form.append(f);
  }
  const $ = id => document.getElementById(id), title = $("finding");
  const draw = () => {
    const d = new FormData(form), vector = "CVSS:3.1/" + ASK.map(([k]) => `${k}:${d.get(k)}`).join("/"), [score, level] = cvss31(vector);
    $("score").firstChild.data = score.toFixed(1); $("level").textContent = level;
    $("sheet").dataset.level = level; $("vector").textContent = vector;
    $("bar").style.width = score * 10 + "%";
    $("copy").dataset.copy = `${title.value.trim() || "Finding"}\nSeverity: ${score.toFixed(1)} ${level}\n${vector}`;
  };
  const pick = ([name, code]) => {
    title.value = name;
    ASK.forEach(([k], i) => { form.querySelector(`[name=${k}][value=${code[i]}]`).checked = true; });
    draw();
  };
  $("cases").append(...CASES.map(c => { const b = el("button", "", c[0]); b.type = "button"; b.onclick = () => pick(c); return b; }));
  form.addEventListener("change", draw); title.addEventListener("input", draw);
  pick(CASES[0]); $("tool").hidden = false;
}
