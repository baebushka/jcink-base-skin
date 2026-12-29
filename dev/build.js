// `npm run build`: writes importable XML files to dist/.
const fs = require("fs");
const path = require("path");
const { ROOT, checkedName, loadSkin } = require("./skin");
const { skinXml, templatesXml } = require("./pieces");

const skin = loadSkin();
const dist = path.join(ROOT, "dist");
let name;
try {
  name = checkedName(skin.info.name);
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
fs.mkdirSync(dist, { recursive: true });
fs.writeFileSync(path.join(dist, `${name}-skin.xml`), skinXml(skin));
fs.writeFileSync(path.join(dist, `${name}-templates.xml`), templatesXml(skin));
console.log(`dist/${name}-skin.xml       -> ACP > Skins & Templates > Manage Skin Sets (import): stylesheet, wrapper, macros and templates`);
console.log(`dist/${name}-templates.xml  -> ACP > Skins & Templates > HTML Templates (import): templates only`);
const webpages = Object.keys(skin.webpages).length;
if (webpages) console.log(`Not in these files: your ${webpages} webpage${webpages === 1 ? "" : "s"} in skin/pages/. Jcink can't import those, so copy them from the Copy page.`);
