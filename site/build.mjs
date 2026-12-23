// Builds the website into site/dist. No packages needed: `node site/build.mjs`
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { crc32, deflateRawSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url)), root = join(here, ".."), out = join(here, "dist");
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || "localhost:4000";
const site = `https://${host}`;
const { version } = JSON.parse(await readFile(join(root, "plugin/.claude-plugin/plugin.json"), "utf8"));

/** A small zip writer, so the download is always the same as the skill in this repo. */
async function zip(folder, name) {
  const files = (await readdir(folder, { recursive: true, withFileTypes: true }))
    .filter(f => f.isFile() && /\.(md|py|js)$/.test(f.name)).map(f => join(f.parentPath, f.name)).sort();
  const parts = [], index = [];
  let at = 0;
  for (const f of files) {
    const data = await readFile(f), small = deflateRawSync(data), path = Buffer.from(`${name}/${relative(folder, f).replaceAll("\\", "/")}`);
    const info = Buffer.alloc(26);   // the part that both headers share
    info.writeUInt16LE(20, 0); info.writeUInt16LE(0x800, 2); info.writeUInt16LE(8, 4); info.writeUInt16LE(0x21, 8);
    info.writeUInt32LE(crc32(data), 10); info.writeUInt32LE(small.length, 14); info.writeUInt32LE(data.length, 18); info.writeUInt16LE(path.length, 22);
    parts.push(Buffer.from("PK\x03\x04", "latin1"), info, path, small);
    const tail = Buffer.alloc(14);
    tail.writeUInt32LE(at, 10);
    index.push(Buffer.from("PK\x01\x02\x14\x00", "latin1"), info, tail, path);
    at += 30 + path.length + small.length;
  }
  const dir = Buffer.concat(index), end = Buffer.alloc(18);
  end.writeUInt16LE(files.length, 4); end.writeUInt16LE(files.length, 6); end.writeUInt32LE(dir.length, 8); end.writeUInt32LE(at, 12);
  return Buffer.concat([...parts, dir, Buffer.from("PK\x05\x06", "latin1"), end]);
}

const first = "/plugin marketplace add geemalfernando/ethical-hacking-skill", second = "/plugin install ethical-hacking@geemal-security";
const command = t => `<div class="code"><pre><code>${t}</code></pre><button class="copy" type="button" data-copy="${t}">Copy</button></div>`;
const links = [["/how-it-works", "How it works"], ["/install", "Install"], ["/example", "Example report"], ["https://github.com/geemalfernando/ethical-hacking-skill", "GitHub"]];

const NAME = "Ethical Hacking", REPO = "https://github.com/geemalfernando/ethical-hacking-skill";

/** What search engines read about a page: a short fact sheet in the schema.org format. */
const facts = (path, title, description) => JSON.stringify({ "@context": "https://schema.org", ...(path === "/" ? {
  "@type": "SoftwareApplication", name: NAME, description, url: `${site}/`, image: `${site}/img/share.png`, applicationCategory: "SecurityApplication",
  softwareVersion: version, license: ["https://spdx.org/licenses/MIT.html", "https://spdx.org/licenses/Apache-2.0.html"], downloadUrl: `${site}/install`, sameAs: REPO, operatingSystem: "Windows, macOS, Linux",
  isAccessibleForFree: true, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  author: { "@type": "Person", name: "Geemal Fernando", url: "https://my-protofolio-duskey.vercel.app/" },
} : {
  "@type": "BreadcrumbList", itemListElement: [[NAME, "/"], [title, path]].map(([name, at], i) => ({ "@type": "ListItem", position: i + 1, name, item: site + at })),
}) }).replaceAll("<", "\\u003c");

const page = (path, title, description, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${path === "/" ? title : `${title} | ${NAME}`}</title><meta name="description" content="${description}">
${path === "/404" ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${site}${path}"><meta property="og:url" content="${site}${path}"><script type="application/ld+json">${facts(path, title, description)}</script>`}
<meta property="og:type" content="website"><meta property="og:site_name" content="${NAME}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:image" content="${site}/img/share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${NAME}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="preload" href="/fonts/alegreya.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/style.css"><script src="/site.js" type="module"></script></head>
<body class="${path === "/" ? "home" : "page"}"><a class="skip" href="#main">Skip to the text</a>
<header><div class="wrap"><a class="name" href="/">Ethical Hacking</a><nav aria-label="Main">${links.map(([u, t]) => `<a href="${u}"${u === path ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav></div></header>
<main id="main">${body}</main>
<footer><div class="wrap"><p>Made by <a href="https://my-protofolio-duskey.vercel.app/">Geemal Fernando</a>, an IT student in Moratuwa, Sri Lanka, with help from Claude.<br>Not an official product of any of the companies named here.<br>Also by me: <a href="https://toolguard-ai-omega.vercel.app">ToolGuard</a>, <a href="https://nightshift-ai-ashen.vercel.app">NightShift</a>, <a href="https://surerag.vercel.app">SureRAG</a> and <a href="https://recreate-website-sigma.vercel.app">Recreate Website</a>.</p><p><a href="/install#privacy">Privacy</a></p></div></footer></body></html>
`;

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(here, "public"), out, { recursive: true });
const download = await zip(join(root, "plugin/skills/ethical-hacking"), "ethical-hacking");
await writeFile(join(out, "ethical-hacking.zip"), download);
/** Enough Markdown for the example report. */
function markdown(text) {
  const inline = t => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  return text.split(/```\w*\n([\s\S]*?)```/).map((part, i) => i % 2 ? `<pre><code>${part.replaceAll("&", "&amp;").replaceAll("<", "&lt;").trimEnd()}</code></pre>` : part.split(/\n\s*\n/).map(b => {
    b = b.trim();
    if (!b) return "";
    const head = b.match(/^(#+) (.+)$/);
    if (head) return `<h${head[1].length + 1}>${inline(head[2])}</h${head[1].length + 1}>`;
    if (b.startsWith("|")) {
      const rows = b.split("\n").filter(r => !/^[|\s-]+$/.test(r)).map(r => r.split("|").slice(1, -1).map(c => inline(c.trim())));
      return `<div class="scroll"><table><thead><tr>${rows[0].map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    }
    const lines = b.split("\n"), at = lines.findIndex(l => /^(- |\d+\. )/.test(l));
    if (at < 0) return `<p>${lines.map(inline).join("<br>")}</p>`;
    const tag = lines[at].startsWith("-") ? "ul" : "ol";
    return `${at ? `<p>${lines.slice(0, at).map(inline).join("<br>")}</p>` : ""}<${tag}>${lines.slice(at).map(l => `<li>${inline(l.replace(/^(- |\d+\. )/, ""))}</li>`).join("")}</${tag}>`;
  }).join("\n")).join("\n");
}
const report = markdown(await readFile(join(root, "examples/report.md"), "utf8"));
const paths = [];
for (const file of (await readdir(join(here, "pages"))).sort()) {
  const text = await readFile(join(here, "pages", file), "utf8");
  const [, title, description] = text.match(/^<!-- title: (.+)\ndescription: (.+) -->\n/) ?? [];
  if (!title) throw new Error(`${file} needs a title and a description at the top`);
  if (title.length > 65 || description.length > 165) throw new Error(`${file}: search results would cut the title or the description`);
  const name = file.replace(".html", ""), path = name === "index" ? "/" : `/${name}`;
  const body = text.replace(/^<!--[\s\S]*?-->\n/, "").replace("{{npx}}", command("npx skills add geemalfernando/ethical-hacking-skill")).replace("{{commands}}", command(first) + command(second)).replace("{{version}}", version).replace("{{report}}", report);
  if (body.includes("{{")) throw new Error(`${file} has a placeholder that nobody fills`);
  await writeFile(join(out, file), page(path, title, description, body));
  if (name !== "404") paths.push(path);
}
await writeFile(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.sort().map(p => `<url><loc>${site}${p}</loc></url>`).join("")}</urlset>\n`);
await writeFile(join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
console.log(`built ${paths.length} pages and the 404, skill ${version}, zip ${download.length} bytes`);
