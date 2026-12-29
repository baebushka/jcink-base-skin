// Reads the skin/ and data/ folders. Everything is re-read on each request so edits show up immediately.
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SKIN = path.join(ROOT, "skin");
const DATA = path.join(ROOT, "data");
const JCINK = path.join(__dirname, "jcink");

// Each file in skin/templates maps to one box in ACP > Skins & Templates > HTML Templates.
// `xmlName` is what Jcink calls the template in its XML files, when that differs from the file name here.
const TEMPLATES = [
  { name: "cat_head", label: "Category List Header" },
  { name: "subf_head", label: "Subforum List Header" },
  { name: "forum_row", label: "Forum Row" },
  { name: "redirect_row", label: "Redirect Row" },
  { name: "topic_list_head", label: "Topic List Header" },
  { name: "topic_row", label: "Topic Row" },
  { name: "board_stats", label: "Board Statistics" },
  { name: "mini_profile", label: "Mini Profile" },
  { name: "post_row", label: "Post Row" },
  { name: "profile", label: "Main Profile" },
  { name: "member_list_head", label: "Member List Header", xmlName: "memberlist_head" },
  { name: "member_list_row", label: "Member List Row", xmlName: "memberlist_row" },
];

const read = (file) => fs.readFileSync(file, "utf8");

function readJSON(file) {
  try {
    return JSON.parse(read(file));
  } catch (err) {
    throw new Error(`${path.relative(ROOT, file)} is not valid JSON: ${err.message}`);
  }
}

// The one name shared by the XML files and everything Jcink imports from them ("name" in skin/skin.json).
const NAME_RULE = "Use only letters (A-Z, a-z), numbers (0-9) and spaces, up to 24 characters, starting and ending with a letter or number.";
const nameProblem = (name) => (typeof name === "string" && /^(?=.{1,24}$)[A-Za-z0-9]+( +[A-Za-z0-9]+)*$/.test(name) ? "" : `The skin name "${name ?? ""}" can't be used. ${NAME_RULE}`);

function checkedName(name) {
  const problem = nameProblem(name);
  if (problem) throw new Error(`${problem} Change "name" in skin/skin.json, or set it on the Copy page.`);
  return name;
}

function saveSkinName(typed) {
  const name = typeof typed === "string" ? typed.trim() : typed;
  const problem = nameProblem(name);
  if (problem) throw new Error(problem);
  const file = path.join(SKIN, "skin.json");
  fs.writeFileSync(file, JSON.stringify({ ...readJSON(file), name }, null, 2) + "\n");
  return { name };
}

// Webpages for ACP > Skins & Templates > Webpage Maker: { "NAME": code } from skin/pages/NAME.html.
// The file name is the page's include key: index.php?act=Pages&kid=NAME, and <% NAME %> in the wrapper.
function loadWebpages() {
  const dir = path.join(SKIN, "pages");
  if (!fs.existsSync(dir)) return {};
  const files = fs.readdirSync(dir).filter((f) => /^[^.].*\.html$/i.test(f)).sort((a, b) => a.localeCompare(b));
  return Object.fromEntries(files.map((f) => [f.slice(0, -5), read(path.join(dir, f))]));
}

// The Copy page's two settings for each webpage. Both are on unless "webpages" in skin/skin.json says false.
const WEBPAGE_SETTINGS = ["copy", "wrapper"];
function webpageSettings(info, name) {
  const saved = Object.hasOwn(info.webpages || {}, name) ? info.webpages[name] : {};
  return Object.fromEntries(WEBPAGE_SETTINGS.map((key) => [key, saved?.[key] !== false]));
}

function saveWebpageSetting({ webpage, setting, value }) {
  const names = Object.keys(loadWebpages());
  if (!names.includes(webpage)) throw new Error(`There's no skin/pages/${webpage}.html. Reload the page to update the list.`);
  if (!WEBPAGE_SETTINGS.includes(setting) || typeof value !== "boolean") throw new Error("That isn't a webpage setting.");
  const file = path.join(SKIN, "skin.json");
  const { webpages: saved, ...info } = readJSON(file);
  // Only what's turned off is written down, and only for webpages that still exist.
  const off = names.flatMap((name) => {
    const settings = webpageSettings({ webpages: saved }, name);
    if (name === webpage) settings[setting] = value;
    const entries = Object.entries(settings).filter(([, on]) => !on);
    return entries.length ? [[name, Object.fromEntries(entries)]] : [];
  });
  if (off.length) info.webpages = Object.fromEntries(off);
  fs.writeFileSync(file, JSON.stringify(info, null, 2) + "\n");
  return { webpage, setting, value };
}

const webpageUrl = (name) => `index.php?act=Pages&kid=${encodeURIComponent(name)}`;

// Jcink's own wrapper tags, which an include key can't replace.
const WRAPPER_TAGS = ["TITLE", "CSS", "BOARD HEADER", "NAVIGATION", "PM", "DSHOUTBOX", "BOARD", "SKIN_SELECTOR", "AFFS", "COPYRIGHT", "STATS", "JAVASCRIPT", "GENERATOR"];

// Why a webpage's name wouldn't work as its include key ("" if it would).
function webpageProblem(name) {
  if (name.length > 12) return `"${name}" is ${name.length} characters, and Jcink's include keys can only have 12. Shorten the file's name.`;
  if (!/^[A-Za-z0-9_-]+$/.test(name)) return `"${name}" has a space or symbol in it. Use only letters, numbers, - and _ in the file's name.`;
  if (WRAPPER_TAGS.includes(name)) return `<% ${name} %> is one of Jcink's own wrapper tags. Give the file another name.`;
  return "";
}

function loadSkin() {
  const templates = {};
  for (const t of TEMPLATES) {
    const file = path.join(SKIN, "templates", `${t.name}.html`);
    templates[t.name] = fs.existsSync(file) ? read(file) : "";
  }
  return {
    info: readJSON(path.join(SKIN, "skin.json")),
    wrapper: read(path.join(SKIN, "wrapper.html")),
    stylesheet: read(path.join(SKIN, "stylesheet.css")),
    macros: readJSON(path.join(SKIN, "macros.json")),
    templates,
    webpages: loadWebpages(),
  };
}

// data/groups.json: [{ id, name, "clr1-hex", "clr2-hex", ... }], plus optional prefix, suffix and icon.
function loadGroups() {
  const groups = readJSON(path.join(DATA, "groups.json"));
  if (!Array.isArray(groups)) throw new Error(`data/groups.json should be a list: [ { "id": 1, "name": "..." }, ... ]`);
  groups.forEach((g, i) => {
    if (!g || typeof g !== "object" || g.id === undefined || g.id === "" || !g.name) {
      throw new Error(`data/groups.json: group number ${i + 1} in the list needs an "id" and a "name".`);
    }
  });
  return groups.map((g) => ({ ...g, id: Number(g.id) }));
}

// Group settings that aren't CSS. "prefix"/"suffix" are from older versions and only trigger a warning.
const GROUP_SETTINGS = new Set(["id", "name", "icon", "prefix", "suffix"]);

// Splits a group into its colours ("clr1-hex": "#4DB6AC" -> hex + "77, 182, 172") and its other
// CSS variables ("radius": "6px" -> --radius: 6px), plus problems to warn about.
function groupStyle(g) {
  const colours = [];
  const vars = [];
  const problems = [];
  for (const [key, raw] of Object.entries(g)) {
    if (GROUP_SETTINGS.has(key) || key.startsWith("g_")) continue; // g_ settings are permissions
    const clr = key.match(/^clr(\d+)-hex$/);
    if (clr) {
      const m = String(raw).trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
      if (!m) {
        problems.push(`"${key}" ("${raw}") isn't a hex colour like #4DB6AC`);
        continue;
      }
      const hex = (m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]).toUpperCase();
      const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ");
      colours.push({ key, n: Number(clr[1]), hex: `#${hex}`, rgb });
      continue;
    }
    if (/^clr\d+-rgb$/.test(key)) {
      problems.push(`"${key}" is made for you from "${key.replace(/-rgb$/, "-hex")}". Remove it.`);
      continue;
    }
    const name = key.replace(/^--/, "");
    if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(name)) {
      problems.push(`"${key}" isn't a valid CSS variable name. Use letters, numbers, - and _.`);
      continue;
    }
    const value = typeof raw === "string" || typeof raw === "number" ? String(raw).trim() : "";
    if (!value) {
      problems.push(`"${key}" should be a CSS value, like "6px" or "bold"`);
      continue;
    }
    if (/[<>{};]/.test(value)) {
      problems.push(`"${key}" can't contain HTML or the characters < > { } ;. It's a CSS value only.`);
      continue;
    }
    vars.push({ key, name: `--${name}`, value });
  }
  colours.sort((a, b) => a.n - b.n);
  return { colours, vars, problems };
}

function loadData() {
  return {
    board: readJSON(path.join(DATA, "board.json")),
    groups: loadGroups(),
    fields: readJSON(path.join(DATA, "custom-fields.json")),
    members: readJSON(path.join(DATA, "members.json")),
    categories: readJSON(path.join(DATA, "forums.json")),
    messages: fs.existsSync(path.join(DATA, "messages.json")) ? readJSON(path.join(DATA, "messages.json")) : [],
    store: fs.existsSync(path.join(DATA, "store.json")) ? readJSON(path.join(DATA, "store.json")) : {},
    jcink: {
      header: read(path.join(JCINK, "board-header.html")),
      shoutbox: read(path.join(JCINK, "shoutbox.html")),
      copyright: read(path.join(JCINK, "copyright.html")),
    },
    fallbackMacros: readJSON(path.join(JCINK, "fallback-macros.json")),
  };
}

module.exports = { ROOT, SKIN, DATA, JCINK, TEMPLATES, NAME_RULE, nameProblem, checkedName, saveSkinName, webpageSettings, saveWebpageSetting, webpageUrl, webpageProblem, loadSkin, loadData, loadGroups, groupStyle };
