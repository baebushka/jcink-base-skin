// Pages Jcink builds itself, with no HTML Template (User CP, Search, Calendar, Mod CP, the store...).
// dev/jcink/pages/ holds what a real board outputs for each one, and pages.json lists their addresses.
// Those files can use:
//   <!-- |shared:ucp-menu| -->              a piece from dev/jcink/pages/shared/ used by several pages
//   <!-- each members --> ... <!-- /each --> a row repeated for every item of a list below
//   <!-- |forum_name| -->                    values from your sample data
const fs = require("fs");
const path = require("path");
const { JCINK } = require("./skin");

const DIR = path.join(JCINK, "pages");
const read = (file) => fs.readFileSync(path.join(DIR, file), "utf8").replace(/\r?\n$/, "");
const listPages = () => JSON.parse(read("pages.json"));

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

// Jcink accepts CODE and code. Which forum, topic or post it is doesn't change the page, so those are ignored.
const IGNORED = new Set(["f", "t", "p", "client"]);
const lower = (query) => Object.fromEntries(Object.entries(query).map(([k, v]) => [k.toLowerCase(), String(v).toLowerCase()]));

// The page for an address: every parameter it lists must match, and the most specific one wins.
function findPage(query) {
  const q = lower(query);
  // "Mark all forums as read" uses the log in page's address, but takes you back to the index.
  if (q.act === "login" && q.code === "05") return null;
  let best = null;
  for (const [file, page] of Object.entries(listPages())) {
    const wanted = Object.entries(lower(Object.fromEntries(new URLSearchParams(page.address.split("?")[1])))).filter(([k]) => !IGNORED.has(k));
    // My Friends opens from any member's profile address, so only its CODE has to match.
    const matches = wanted.every(([k, v]) => (k === "showuser" ? k in q : q[k] === v));
    if (matches && (!best || wanted.length > best.score)) best = { file, ...page, score: wanted.length };
  }
  return best;
}

// The viewer's alerts: the newest post by someone else in each sample topic. Today's are unread.
function sampleAlerts(allTopics, viewer) {
  if (!viewer) return [];
  const alerts = allTopics.flatMap((topic) => {
    const post = topic.posts.filter((p) => p.author !== viewer.id).pop();
    return post ? [{ topic, post, unread: /^today/i.test(post.date) }] : [];
  });
  return [...alerts.filter((a) => a.unread), ...alerts.filter((a) => !a.unread)];
}

// Page links for topics with more than one page of posts.
function topicPages(t, perPage = 10) {
  const pages = Math.ceil(t.posts.length / perPage);
  if (pages < 2) return "";
  return `<span class='small'>(Pages ${Array.from({ length: pages }, (_, i) => `<a href='index.php?showtopic=${t.id}&amp;st=${i * perPage}&amp;hl='>${i + 1} </a>`).join("")})</span>`;
}

// ctx: { query, board, fields, groups, categories, allForums, allTopics, alerts, inbox, store, members, viewer, skinName, group, memberVars, fill, dropOptions }
function renderPage(page, ctx) {
  const { query, viewer, members, categories } = ctx;
  const memberById = new Map(members.map((m) => [m.id, m]));

  // ---- which forum and topic the page is about ----
  const topic = ctx.allTopics.find((t) => t.id === Number(query.t)) || ctx.allTopics[0];
  const forum = ctx.allForums.find((f) => f.id === Number(query.f)) || topic?.forum || ctx.allForums[0];
  const posts = (topic?.posts || []).map((p) => ({ ...ctx.memberVars(memberById.get(p.author)), post: p.body, post_date: p.date }));
  const starter = topic && memberById.get(topic.posts[0].author);

  // ---- alerts ----
  const newAlerts = ctx.alerts.filter((a) => a.unread).length;
  const alertIcon = "<img src='html/alerts/alert-new.png' title='New Alert'>";

  // ---- personal messages ----
  const pmMax = 100;
  const messageVars = (m) => {
    const sender = memberById.get(m.from);
    return {
      ...ctx.memberVars(sender),
      pm_id: m.id,
      pm_title: m.title,
      pm_date: m.date,
      pm_read: m.read ? 1 : 0,
      pm_icon: m.read ? "<{M_READ}>" : "<{M_UNREAD}>",
      pm_body: m.body || "",
      pm_signature: sender.signature ? `<{SIG_SEPARATOR}>${sender.signature}` : "",
    };
  };
  // Compose: Reply and Quote both fill in the sender, the title and the message in a quote. A member's PM button only fills in their name.
  const replyTo = query.fwd ? null : ctx.inbox.find((m) => m.id === Number(query.MSID));
  const toBBCode = (html) => String(html || "").replace(/<br\s*\/?>/gi, "\n").replace(/<(\/?)(b|i|u)>/gi, (_, slash, tag) => `[${slash}${tag.toUpperCase()}]`);
  const pmPercent = Math.min(100, Math.ceil((ctx.inbox.length / pmMax) * 100));

  // ---- lists for "each" rows ----
  const counts = new Map();
  for (const p of topic?.posts || []) counts.set(p.author, (counts.get(p.author) || 0) + 1);
  // Shop categories: the store's menu stops at 10, its home page lists them all.
  const storeCategories = (ctx.store.categories || []).map((c) => ({ category_id: c.id, category_name: c.name, category_description: c.description || "" }));
  // A category's items, 25 to a page. View All Shops lists every category's.
  const PER_PAGE = 25;
  const shopItems = (ctx.store.items || []).filter((i) => query.view_all || (query.category && i.category === Number(query.category)));
  const lastPage = Math.max(0, Math.ceil(shopItems.length / PER_PAGE) - 1) * PER_PAGE;
  const itemStart = Math.min(lastPage, Math.max(0, Math.floor((Number(query.page) || 0) / PER_PAGE) * PER_PAGE));
  const shopAddress = `index.php?act=store&code=shop&${query.view_all ? "view_all=all" : `category=${Number(query.category) || 0}`}`;
  const shopFooter = () => {
    const blank = '<tr>\n\t<td class="pformleft" align="center" colspan="8">&nbsp;</td>\t\n</tr>';
    if (!shopItems.length) return `<tr>\n\t<td class="pformleft" align="center" colspan="8"><b>Cannot find anymore items.</b></td>\t\n</tr>\n${blank}`;
    if (shopItems.length <= PER_PAGE) return blank;
    return `<tr>
	<td class="pformstrip" align="left" colspan="2"><a href='${shopAddress}&page=${itemStart - PER_PAGE}'>&laquo; Last</a></td>	
	<td class="pformstrip" align="center" colspan="2">Showing Items ${itemStart}-${Math.min(shopItems.length, itemStart + PER_PAGE)} Out of ${shopItems.length} Items</td>	
	<td class="pformstrip" align="right" colspan="4"><a href='${shopAddress}&page=${itemStart + PER_PAGE}'>Next &raquo;</a></td>	
</tr>`;
  };
  // View New Posts: topics marked "new_posts", latest activity first.
  const age = (t) => (/^today/i.test(t.posts.at(-1).date) ? 0 : /^yesterday/i.test(t.posts.at(-1).date) ? 1 : 2);
  const newTopics = ctx.allTopics.filter((t) => t.new_posts).sort((a, b) => age(a) - age(b));
  const lists = {
    new_topics: () =>
      newTopics.map((t) => {
        const last = t.posts.at(-1);
        const from = memberById.get(t.posts[0].author);
        return {
          topic_id: t.id,
          topic_title: t.title,
          topic_desc: t.description || "",
          topic_icon: t.locked ? "<{B_LOCKED}>" : t.hot ? "<{B_HOT}>" : "<{B_NEW}>",
          topic_pages: topicPages(t),
          topic_replies: t.posts.length - 1,
          topic_views: t.views || 0,
          forum_id: t.forum.id,
          forum_name: t.forum.name,
          starter_id: from.id,
          starter_name: from.name,
          last_date: last.date,
          last_id: last.author,
          last_name: memberById.get(last.author).name,
        };
      }),
    shop_items: () =>
      shopItems.slice(itemStart, itemStart + PER_PAGE).map((i) => ({
        item_id: i.id,
        item_name: i.name,
        item_description: i.description || "",
        item_icon: i.icon || "",
        item_price: i.price ?? 0,
        item_stock: i.stock ?? 0,
      })),
    store_categories: () => storeCategories,
    store_menu: () => storeCategories.slice(0, 10),
    members: () => members.map(ctx.memberVars),
    staff: () => members.filter((m) => m.group === 4).map(ctx.memberVars),
    online: () => members.filter((m) => m.online).map(ctx.memberVars),
    alerts: () =>
      ctx.alerts.map((a, i) => ({
        ...ctx.memberVars(memberById.get(a.post.author)),
        alert_id: i + 1,
        alert_class: a.unread ? "alert-unread" : "alert-read",
        alert_icon: a.unread ? alertIcon : "",
        alert_topic_id: a.topic.id,
        alert_topic: a.topic.title,
        alert_date: a.post.date,
      })),
    inbox: () => ctx.inbox.map(messageVars),
    open_message: () => ctx.inbox.filter((m) => !query.MSID || m.id === Number(query.MSID)).slice(0, 1).map(messageVars),
    posts: () => posts,
    posts_desc: () => [...posts].reverse().slice(0, 10),
    posters: () => [...counts].map(([id, n]) => ({ ...ctx.memberVars(memberById.get(id)), post_count: n })),
  };

  // ---- forum dropdowns ----
  const option = (value, label, extra = "") => `<option value="${value}"${extra}>${label}</option>`;
  const forumOptions = () =>
    categories.flatMap((c) => [
      `<option value='-1'>${c.name}</option>`,
      ...(c.forums || []).flatMap((f) => [
        `${option(f.id, `&nbsp;&nbsp;- ${f.name} ${f.redirect_url ? " (Redirect Forum)" : ""}`)}<!--fx:${f.id}-->`,
        ...(f.subforums || []).map((s) => option(s.id, `  ---- ${s.name}`)),
      ]),
    ]).join("\n");
  const searchForums = () =>
    categories.flatMap((c) => [
      option(`c_${c.id}`, c.name, " class='cat'"),
      ...(c.forums || []).flatMap((f) => [
        f.subforums?.length ? option(f.id, `&middot;&middot;&nbsp;${f.name} (Sub Category)`, " class='sub' ") : option(f.id, `&middot;&middot;&nbsp;${f.name}`),
        ...(f.subforums || []).map((s) => option(s.id, `&middot;&middot;&middot;&middot; ${s.name}`)),
      ]),
    ]).join("\n");

  // ---- Edit Profile Info: one row per custom profile field ----
  const profileFields = () =>
    Object.values(ctx.fields)
      .sort((a, b) => Number(a.forder) - Number(b.forder) || Number(a.fid) - Number(b.fid))
      .filter((d) => d.fedit !== "0")
      .map((d) => {
        const key = `field_${d.fid}`;
        const value = String(viewer?.fields?.[key] ?? viewer?.fields?.[d.fid] ?? "");
        const attrs = `name='${key}'`;
        const input =
          d.ftype === "drop"
            ? `<select ${attrs} class='forminput' id='${key}_input'>${ctx.dropOptions(d).map((o) => `<option value='${esc(o.key)}'${o.key === value || o.label === value ? " selected" : ""}>${o.label}</option>`).join("\n")}\n</select>`
            : d.ftype === "area"
              ? `<textarea cols='60' rows='5' wrap='soft' ${attrs} class='forminput' id='${key}_input'>${esc(value)}</textarea>`
              : `<input type='text' size='50' ${attrs} value='${esc(value)}' class='forminput' id='${key}_input' />`;
        return `  <tr id='${key}'>
  <td class='pformleft' valign='top'>
	<label for="${key}_input" style='font-weight: bold;'>${d.ftitle}</label>
	<br />${d.fdesc || ""}</td>
	<td class='pformright'>            ${input}</td>
  </tr>`;
      })
      .join("");

  // ---- calendar ----
  const now = new Date();
  const month = Number(query.m) >= 1 && Number(query.m) <= 12 ? Number(query.m) - 1 : now.getMonth();
  const year = Number(query.y) >= 1970 && Number(query.y) <= 2100 ? Number(query.y) : now.getFullYear();
  const near = (step) => {
    const d = new Date(year, month + step, 1);
    return { label: `${MONTHS[d.getMonth()]} ${d.getFullYear()}`, query: `m=${d.getMonth() + 1}&amp;y=${d.getFullYear()}` };
  };
  function calendarRows() {
    const blank = "\t<td style='height:100px' class='darkrow1'><br /></td>\n\t\n";
    const cells = Array(new Date(year, month, 1).getDay()).fill(blank);
    const days = new Date(year, month + 1, 0).getDate();
    for (let d = 1; d <= days; d++) {
      const today = d === now.getDate() && month === now.getMonth() && year === now.getFullYear();
      const cell = today ? "style='height:100px;border:2px;border-style:outset' valign='top' class='row1'" : "style='height:100px' valign='top' class='row3'";
      cells.push(`\t<td ${cell}>\n\t<div class='caldate'>${d}</div>\n\t</td>\n\t\n`);
    }
    while (cells.length % 7) cells.push(blank);
    let html = "";
    for (let i = 0; i < cells.length; i += 7) html += `\t<!-- NEW ROW-->\n\t<tr>\n\t\n${cells.slice(i, i + 7).join("")}\t</tr>\n`;
    return html;
  }
  const selected = (yes) => (yes ? " selected" : "");
  const thisYear = now.getFullYear();

  const vars = {
    board_name: ctx.board.board_name,
    skin_name: ctx.skinName,
    viewer_id: viewer?.id ?? 0,
    viewer_name: viewer?.name ?? "Guest",
    viewer_posts: viewer?.posts ?? 0,
    viewer_points: viewer?.points ?? 0,
    store_welcome: ctx.store.welcome || "Welcome to our store.",
    new_topics_total: newTopics.length,
    shop_footer: shopFooter(),
    store_view_all: storeCategories.length ? "<b><a href='index.php?act=store&code=shop&view_all=all'>View All Shops</a></b><br />" : "",
    viewer_joined: viewer?.joined ?? "",
    viewer_posts_day: viewer?.posts ? "1" : "You've yet to post",
    alerts_status: newAlerts ? `You have <b>${newAlerts} new Alert(s)</b> ${alertIcon}` : "You have no new Alerts.",
    alerts_none: ctx.alerts.length ? "" : "\t<tr>\n\t\t<td class='row1' colspan='5' align='center'><b>No Alerts found</b></td>\n\t</tr>",
    pm_to: query.fwd ? "" : esc(memberById.get(replyTo ? replyTo.from : Number(query.MID))?.name),
    pm_reply_title: replyTo ? esc(`Re:${replyTo.title}`) : "",
    pm_reply_body: replyTo ? esc(`[QUOTE]${toBBCode(replyTo.body)}[/QUOTE]\n`) : "",
    pm_total: ctx.inbox.length,
    pm_max: pmMax,
    pm_left: pmMax - ctx.inbox.length,
    pm_percent: pmPercent,
    pm_bar_width: pmPercent ? Math.round(pmPercent * 24) / 10 : 1,
    // Jcink only shows this "Pages" link when the folder is empty.
    inbox_pages: ctx.inbox.length ? "" : "Pages: <a href='index.php?act=Msg&&amp;CODE=1&amp;&st=0&amp;VID=in&amp;sort='>View all</a>",
    inbox_none: ctx.inbox.length ? "" : "      <tr>\n      <td class='row1' colspan='5' align='center'><b>No messages found</b></td>                \n      </tr>",
    cat_id: forum?.cat.id ?? "",
    cat_name: forum?.cat.name ?? "",
    forum_id: forum?.id ?? "",
    forum_name: forum?.name ?? "",
    topic_id: topic?.id ?? "",
    topic_title: topic?.title ?? "",
    topic_replies: Math.max(0, posts.length - 1),
    topic_views: topic?.views || 0,
    starter_id: starter?.id ?? "",
    starter_name: starter?.name ?? "",
    first_post: posts[0]?.post ?? "",
    first_post_text: esc(String(posts[0]?.post ?? "").replace(/<br\s*\/?>/gi, "\n")),
    first_post_date: posts[0]?.post_date ?? "",
    forum_options: forumOptions(),
    search_forums: searchForums(),
    group_options: ctx.groups.map((g) => `<option value='${g.id}'>${g.name}</option>`).join("\n") + "\n",
    profile_fields: profileFields(),
    calendar_month: near(0).label,
    calendar_prev: near(-1).label,
    calendar_prev_query: near(-1).query,
    calendar_next: near(1).label,
    calendar_next_query: near(1).query,
    calendar_rows: calendarRows(),
    calendar_month_options: MONTHS.map((m, i) => `\t<option value='${i + 1}'${selected(i === month)}>${m}\n`).join(""),
    calendar_year_options: Array.from({ length: 31 }, (_, i) => thisYear - 20 + i).map((y) => `\t<option value='${y}'${selected(y === year)}>${y}\n`).join(""),
  };

  const fill = (text) => ctx.fill(text, vars, `dev/jcink/pages/${page.file}.html`);
  const html = read(`${page.file}.html`)
    .replace(/<!-- \|shared:([\w-]+)\| -->/g, (_, name) => read(`shared/${name}.html`))
    .replace(/<!-- each (\w+) -->([^]*?)<!-- \/each -->/g, (_, list, row) =>
      lists[list]().map((item) => ctx.fill(row, { ...vars, ...item }, `dev/jcink/pages/${page.file}.html`)).join(""));

  return {
    title: fill(page.title || ""),
    nav: (page.nav || []).map((crumb) => crumb.map(fill)),
    board: fill(html),
    popup: Boolean(page.popup),
  };
}

module.exports = { topicPages, sampleAlerts, findPage, renderPage, listPages };
