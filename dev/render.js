// Builds board pages the way Jcink does: data -> HTML templates -> wrapper -> macros.
const { loadSkin, loadData, groupStyle, nameProblem, webpageSettings, webpageProblem } = require("./skin");
const { esc } = require("./page-kit");
const { sampleAlerts, topicPages, findPage, renderPage } = require("./captured-pages");

const GUEST_GROUP = 2; // Jcink's built-in Guests group

const attr = (text) => String(text ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;");
const stripTags = (html) => String(html).replace(/<[^>]*>/g, "");
const nl2br = (text) => String(text).replace(/\r?\n/g, "<br />");

// Group settings available in the wrapper. Add one to a group in data/groups.json ("g_use_pm": 0) to change it.
// Order: [Admin, every other group, Guests].
const PERMISSIONS = {
  g_view_board: [1, 1, 1],
  g_edit_profile: [1, 1, 0],
  g_subacct_max: [10, 10, 0],
  g_post_new_topics: [1, 1, 0],
  g_reply_own_topics: [1, 1, 0],
  g_reply_other_topics: [1, 1, 0],
  g_delete_own_posts: [1, 0, 0],
  g_open_close_posts: [1, 0, 0],
  g_edit_posts: [1, 1, 0],
  g_vote_polls: [1, 1, 0],
  g_use_pm: [1, 1, 0],
  g_access_offline: [1, 0, 0],
  g_avoid_q: [1, 0, 0],
  g_avoid_flood: [1, 0, 0],
  g_avatar_upload: [1, 1, 0],
  g_calendar_post: [1, 0, 0],
  g_max_messages: [100, 100, 0],
  g_max_mass_pm: [10, 0, 0],
  g_hide_from_list: [0, 0, 0],
  g_dohtml: [1, 0, 0],
  g_access_cp: [1, 0, 0],
  g_is_supmod: [1, 0, 0],
};
const groupPermissions = (g) => {
  const column = g.id === 4 ? 0 : g.id === GUEST_GROUP ? 2 : 1;
  return Object.fromEntries(Object.entries(PERMISSIONS).map(([key, defaults]) => [key, g[key] === undefined ? defaults[column] : Number(g[key])]));
};

function createRenderer(query, cookies = {}) {
  const skin = loadSkin();
  const data = loadData();
  const { board, fields, categories, groups } = data;
  const warnings = new Set();
  if (nameProblem(skin.info.name)) warnings.add(`skin/skin.json: ${nameProblem(skin.info.name)}`);

  // ---------- member groups ----------

  const groupById = new Map();
  for (const g of groups) {
    if (groupById.has(g.id)) warnings.add(`data/groups.json: two groups use "id": ${g.id}. Give one of them a new number.`);
    groupById.set(g.id, g);
    for (const problem of groupStyle(g).problems) warnings.add(`data/groups.json: ${g.name}'s ${problem}`);
  }
  if (board.groups) warnings.add(`data/board.json: "groups" is no longer used. Member groups now live in data/groups.json.`);

  // The toolbar's group dropdown stores its choice in a "dev_group" cookie: the viewer is previewed as that group.
  const ownViewer = data.members.find((m) => m.id === board.viewer);
  const previewGroup = groupById.has(Number(cookies.dev_group)) ? Number(cookies.dev_group) : null;
  const asGuest = Boolean(query.guest) || previewGroup === GUEST_GROUP;
  const members = data.members.map((m) => (m === ownViewer && previewGroup && !asGuest ? { ...m, group: previewGroup } : m));

  // ---------- template filling ----------

  // <!-- |var| --> -> value. Jcink prints nothing for unknown variables; we do the same but warn.
  function fill(tpl, vars, where) {
    return tpl.replace(/<!--\s*\|([a-zA-Z0-9_]+)\|\s*-->/g, (_, key) => {
      if (key in vars) return vars[key] ?? "";
      if (/^field_\d+$/.test(key)) warnings.add(`${where}: <!-- |${key}| --> isn't in data/custom-fields.json`);
      else warnings.add(`${where}: <!-- |${key}| --> isn't simulated locally`);
      return "";
    });
  }

  // <% CORE %> -> value
  const core = (tpl, parts) =>
    tpl.replace(/<%\s*([^%<>]+?)\s*%>/g, (tag, key) => (Object.hasOwn(parts, key) ? parts[key] : tag));

  const template = (name, vars, parts = {}) => core(fill(skin.templates[name], vars, name), parts);

  function applyMacros(html) {
    // Macros can contain other macros (e.g. AVATAR), so run a couple of passes.
    for (let i = 0; i < 3; i++) {
      html = html.replace(/<\{([A-Za-z0-9_]+)\}>/g, (_, key) => {
        if (key in skin.macros) return skin.macros[key];
        if (key in data.fallbackMacros) return data.fallbackMacros[key];
        warnings.add(`Macro <{${key}}> isn't in skin/macros.json`);
        return `<span class="dev-missing">&lt;{${key}}&gt;</span>`;
      });
    }
    return html;
  }

  // ---------- data lookups ----------

  const memberById = new Map(members.map((m) => [m.id, m]));
  function group(id) {
    const g = groupById.get(Number(id));
    if (!g) {
      warnings.add(`Group ${id} isn't in data/groups.json`);
      return { title: "", prefix: "", suffix: "", icon: "" };
    }
    // Every group's name prefix/suffix is a g-<id> span, so names can be styled per group with CSS.
    return { title: g.name, prefix: `<span class='g-${g.id}'>`, suffix: "</span>", icon: g.icon || "" };
  }
  for (const g of groups) {
    if ("prefix" in g || "suffix" in g) warnings.add(`data/groups.json: ${g.name}'s "prefix" and "suffix" aren't used. Names are always wrapped in <span class='g-${g.id}'>.`);
  }
  for (const m of members) if (!groupById.has(Number(m.group))) warnings.add(`data/members.json: ${m.name} has "group": ${m.group}, but no group in data/groups.json has that id.`);
  // Variables Jcink prints as JSON for use in a <script>. Macros are swapped in first, so their quotes can't break it.
  const json = (value) => JSON.stringify(value, (_, v) => (typeof v === "string" ? applyMacros(v) : v)).replace(/<\//g, "<\\/");
  const groupUrl = (g) => `index.php?act=Members&filter=${g.id}`;
  const memberGroups = json(Object.fromEntries(groups.map((g) => [g.id, { id: g.id, ...group(g.id), total: members.filter((m) => Number(m.group) === g.id).length, url: groupUrl(g) }])));
  // Log In, Register and similar pages are only ever seen logged out.
  let captured = findPage(query);
  const viewer = asGuest || captured?.guest ? null : memberById.get(board.viewer) || null;
  // Guests get Jcink's "you're not logged in" message on members-only pages.
  if (!viewer && captured && ["User CP", "Personal messages", "Mod CP"].includes(captured.group)) captured = findPage({ act: "UserCP", guest: "1" });

  const isStaff = viewer?.group === 4;

  const allForums = [];
  for (const cat of categories) {
    for (const f of cat.forums || []) {
      allForums.push({ ...f, cat });
      for (const sub of f.subforums || []) allForums.push({ ...sub, cat, parent: f });
    }
  }
  const forumById = (id) => allForums.find((f) => f.id === Number(id));
  const allTopics = allForums.flatMap((f) => (f.topics || []).map((t) => ({ ...t, forum: f })));
  // With nothing new, View New Posts is a "no new posts found" message instead of a list.
  if (captured?.file === "new-posts-list" && !allTopics.some((t) => t.new_posts)) captured = findPage({ ...query, none: "1" });

  // Catch the usual hand-editing mistakes with messages that say what to fix.
  for (const t of allTopics) {
    if (!t.posts?.length) throw new Error(`data/forums.json: topic ${t.id} ("${t.title}") has no posts. Every topic needs at least one.`);
    for (const p of t.posts) {
      if (!memberById.has(p.author)) {
        throw new Error(`data/forums.json: a post in topic ${t.id} ("${t.title}") has "author": ${p.author}, but no member in data/members.json has that id.`);
      }
    }
  }
  // A message to or from a member who's gone is left out, so deleting a member never breaks the preview.
  const messages = data.messages.filter((m) => {
    const missing = ["to", "from"].find((key) => !memberById.has(m[key]));
    if (missing) warnings.add(`data/messages.json: message ${m.id} ("${m.title}") has "${missing}": ${m[missing]}, but no member in data/members.json has that id.`);
    return !missing;
  });
  const dupes = (list, what) => {
    const seen = new Set();
    for (const item of list) {
      if (seen.has(item.id)) warnings.add(`data/forums.json: two ${what} use "id": ${item.id}. Give one of them a new number.`);
      seen.add(item.id);
    }
  };
  dupes(categories, "categories");
  dupes(allForums, "forums");
  dupes(allTopics, "topics");

  // Custom fields: data/custom-fields.json is Jcink's own export ({ "76": { fid, ftitle, ftype, ... } }),
  // and each member's answers live in members.json under "fields" as "field_76" (or just "76").
  // ftype is "text", "area" (multi-line) or "drop" (fcontent lists the options as "key=Label|key=Label").
  const dropOptions = (def) =>
    String(def.fcontent || "")
      .split("|")
      .filter(Boolean)
      .map((opt) => {
        const [key, ...label] = opt.split("=");
        return label.length ? { key: key.trim(), label: label.join("=").trim() } : { key: opt.trim(), label: opt.trim() };
      });

  function fieldVars(member) {
    const vars = {};
    const answers = member?.fields || {};
    for (const def of Object.values(fields)) {
      const key = `field_${def.fid}`;
      let value = String(answers[key] ?? answers[def.fid] ?? "");
      const where = `${member?.name ?? "Guest"}, ${key} (${def.ftitle})`;
      if (member && def.freq === "1" && !value) warnings.add(`${where} is required but empty`);
      if (Number(def.fmaxinput) > 0 && value.length > Number(def.fmaxinput)) {
        warnings.add(`${where} is ${value.length} characters, over the ${def.fmaxinput} limit`);
      }
      if (def.ftype === "drop" && value) {
        const option = dropOptions(def).find((o) => o.key === value || o.label === value);
        if (option) value = option.label;
        else warnings.add(`${where}: "${value}" isn't one of its dropdown options`);
      }
      vars[key] = def.ftype === "area" ? nl2br(value) : value;
    }
    const known = new Set(Object.values(fields).flatMap((d) => [`field_${d.fid}`, String(d.fid)]));
    for (const key of Object.keys(answers)) {
      if (!known.has(key)) warnings.add(`${member.name} has ${key}, but it isn't in data/custom-fields.json`);
    }
    return vars;
  }

  const profileUrl = (m) => `index.php?showuser=${m.id}`;
  const memberLink = (m) => {
    const g = group(m.group);
    return `<a href='${profileUrl(m)}'>${g.prefix}${m.name}${g.suffix}</a>`;
  };

  // Default ranks: one pip, two from 10 posts, three from 30.
  const pips = (m) => "<{A_STAR}>".repeat(m.posts >= 30 ? 3 : m.posts >= 10 ? 2 : 1);
  const mailUrl = (m) => `index.php?act=Mail&amp;CODE=00&amp;MID=${m.id}`;
  // "awards" and "inventory" list item ids from data/store.json.
  const storeIcons = (ids, member, key) =>
    (ids || [])
      .map((id) => {
        const item = (data.store.items || []).find((i) => i.id === Number(id));
        if (!item) warnings.add(`data/members.json: ${member.name}'s "${key}" lists item ${id}, but no item in data/store.json has that id.`);
        return item ? `<img src='${item.icon || ""}' alt='${attr(item.name)}' title='${attr(item.name)}' />` : "";
      })
      .join(" ");

  // Variables every member-based template shares (mini profile, post row, profile, member list).
  function memberVars(m) {
    const g = group(m.group);
    const avatarUrl = m.avatar || "<{AVATAR_URL}>";
    const warn = Math.min(5, Math.max(0, Math.round(Number(m.warn) || 0)));
    const awards = m.awards || [];
    return {
      id: m.id,
      parent_id: m.parent_id || 0,
      name: memberLink(m),
      author_name: m.name,
      member_name: m.name,
      avatar: m.avatar ? `<img src='${m.avatar}' border='0' alt='' />` : "<{AVATAR}>",
      avatar_url: avatarUrl,
      posts: m.posts,
      points: m.points,
      title: m.title,
      g_id: m.group,
      g_title: g.title,
      group: g.title,
      member_group: g.title,
      prefix: g.prefix,
      suffix: g.suffix,
      g_icon: g.icon,
      member_rank_img: g.icon ? `<img src='${g.icon}' alt='' />` : pips(m),
      member_joined: m.joined,
      joined: m.joined,
      age: m.age,
      birthday: m.birthday,
      location: m.location,
      interests: m.interests,
      website: m.website ? `<a href='${m.website}' target='_blank'><{P_WEBSITE}></a>` : "",
      website_url: m.website,
      status: m.online ? "Online" : "Offline",
      last_activity: m.last_activity,
      last_post: m.last_activity,
      signature: m.signature,
      pm: `index.php?act=Msg&amp;CODE=04&amp;MID=${m.id}`,
      email: mailUrl(m),
      photo: m.photo ? `<img src='${m.photo}' border='0' alt='' />` : "<{NO_PHOTO}>",
      photo_url: m.photo || "",
      reputation: m.reputation ?? 0,
      rep: `Reputation: ${m.reputation ?? 0}`,
      awards: storeIcons(awards, m, "awards"),
      awards_total: `<a href='${profileUrl(m)}'>Awards: ${awards.length}</a>`,
      name_prefix: m.name_prefix || "",
      name_suffix: m.name_suffix || "",
      warn_text: `Warn: (${warn * 20}%)`,
      warn_minus: isStaff ? "<a href='#'><{WARN_MINUS}></a>" : "",
      warn_img: `<{WARN_${warn}}>`,
      warn_add: isStaff ? "<a href='#'><{WARN_ADD}></a>" : "",
      member_inventory: storeIcons(m.inventory, m, "inventory"),
      ...fieldVars(m),
    };
  }

  // ---------- forums & topics ----------

  const lastPost = (t) => t.posts[t.posts.length - 1];
  const topicUrl = (t) => `index.php?showtopic=${t.id}`;

  // Topics are listed newest-activity first, so the forum's "last post" is its first topic.
  function forumRowVars(f) {
    const topics = f.topics || [];
    const last = topics[0];
    const lp = last && lastPost(last);
    const poster = lp && memberById.get(lp.author);
    const subs = f.subforums || [];
    const subList = subs
      .map((s) => `${s.new_posts ? "<{SUBLINKS_NEW}>" : ""}<a href='index.php?showforum=${s.id}'>${s.name}</a>`)
      .join("<{SUB_SEPCHAR}>");
    const replies = topics.reduce((n, t) => n + t.posts.length - 1, 0);
    return {
      img_new_post: f.locked ? "<{C_LOCKED}>" : f.new_posts ? "<{C_ON}>" : "<{C_OFF}>",
      class_new_post: f.new_posts ? "forum-new-post" : "",
      name: `<a href='index.php?showforum=${f.id}'>${f.name}</a>`,
      name_text: f.name,
      forum_url: `index.php?showforum=${f.id}`,
      forum_id: f.id,
      cat_id: f.cat.id,
      description: f.description || "",
      description_clean: stripTags(f.description || ""),
      topics: topics.length,
      replies,
      total_posts: topics.length + replies,
      last_post: lp ? lp.date : "--",
      last_topic: last ? `<a href='${topicUrl(last)}&amp;view=getnewpost' title='${last.title}'>${last.title}</a>` : "N/A",
      last_topic_text: last ? (last.title.length > 30 ? `${last.title.slice(0, 27)}...` : last.title) : "",
      last_topic_fulltext: last ? last.title : "",
      last_topic_url: last ? topicUrl(last) : "",
      last_topic_id: last ? last.id : "",
      last_poster: poster ? memberLink(poster) : "",
      last_poster_text: poster ? poster.name : "",
      last_poster_avatar: poster ? memberVars(poster).avatar : "",
      last_poster_avatar_url: poster ? memberVars(poster).avatar_url : "",
      last_poster_url: poster ? profileUrl(poster) : "",
      last_poster_id: poster ? poster.id : "",
      last_poster_g_id: poster ? poster.group : "",
      last_poster_prefix: poster ? group(poster.group).prefix : "",
      last_poster_suffix: poster ? group(poster.group).suffix : "",
      last_unread: last ? `<a href='${topicUrl(last)}&amp;view=getlastpost'><{LAST_POST}></a>` : "",
      subforums: subs.length ? `<br /><i>Subforums:</i> ${subList}` : "",
      subforums_list: subList,
      moderators: f.moderators?.length ? `Forum Led by: ${f.moderators.map((id) => memberById.get(id)).filter(Boolean).map(memberLink).join(", ")}` : "",
      viewing: f.viewing ? `(${f.viewing} Viewing)` : "",
      redirect_on: f.redirect_url ? 1 : 0,
      redirect_url: f.redirect_url || "",
      redirect_hits: f.redirect_hits || 0,
    };
  }

  const forumRows = (forums, cat) =>
    forums.map((f) => ({ cat, ...f })).map((f) => template(f.redirect_url ? "redirect_row" : "forum_row", forumRowVars(f))).join("\n");

  // "icon" on a topic or post is the number of a post icon, as on the New Topic page.
  const postIcon = (n) => (Number(n) ? `<img src='style_images/1/icon${Number(n)}.gif' alt='' />` : "");

  function topicRowVars(t) {
    const first = t.posts[0];
    const lp = lastPost(t);
    const starter = memberById.get(first.author);
    const poster = memberById.get(lp.author);
    const marker = t.locked ? "<{B_LOCKED}>" : t.type === "pinned" || t.type === "announcement" ? "<{B_PIN}>" : t.hot ? "<{B_HOT}>" : t.new_posts ? "<{B_NEW}>" : "<{B_NORM}>";
    return {
      tid: t.id,
      macro_img: marker,
      posticon: postIcon(t.icon),
      topic: `<a href='${topicUrl(t)}' title='This topic was started: ${first.date}'>${t.title}</a>`,
      topic_text: t.title,
      topic_url: topicUrl(t),
      pages: topicPages(t),
      topic_desc: t.description || "",
      description: t.description || "",
      starter: memberLink(starter),
      starter_name: starter.name,
      starter_id: starter.id,
      starter_g_id: starter.group,
      starter_avatar: memberVars(starter).avatar,
      starter_avatar_url: memberVars(starter).avatar_url,
      start_date: first.date,
      replies: `<a href='javascript:who_posted(${t.id});'>${t.posts.length - 1}</a>`,
      replies_int: t.posts.length - 1,
      views: t.views || 0,
      last_post: lp.date,
      last_poster: memberLink(poster),
      last_poster_text: poster.name,
      last_poster_avatar: memberVars(poster).avatar,
      last_poster_avatar_url: memberVars(poster).avatar_url,
      last_post_url: `${topicUrl(t)}&amp;view=getlastpost`,
      last_poster_id: poster.id,
      last_poster_g_id: poster.group,
      prefix: t.type === "pinned" ? "<b>Pinned:</b>" : "",
      go_new_post: t.new_posts ? `<a href='${topicUrl(t)}&amp;view=getnewpost'><{NEW_POST}></a>` : "",
      class_new_post: t.new_posts ? "topic-new-post" : "",
      mod_checkbox: isStaff ? `<input type='checkbox' name='tid[]' value='${t.id}' class='checkbox' />` : "",
      type: t.type || "regular",
    };
  }

  // ---------- pages ----------

  const buttons = (inner) =>
    `<table width='100%' cellpadding='0' cellspacing='0' border='0'><tr><td align='left' nowrap='nowrap'>Pages: (1) <b>[1]</b></td><td align='right'>${inner}</td></tr></table><br />`;

  function indexPage(onlyCat) {
    const cats = onlyCat ? categories.filter((c) => c.id === Number(onlyCat)) : categories;
    const html = cats
      .map((cat) =>
        // catcollapse.js stores collapsed categories in a "Cat<id>" cookie, which Jcink reads on page load.
        template(
          "cat_head",
          cookies[`Cat${cat.id}`] === "Collapsed"
            ? { cat_id: cat.id, cat_name: cat.name, collapsed_class: " collapsed", collapse_img: "<{B_PLUS_SHOW}>", collapsed_style: "display: none;" }
            : { cat_id: cat.id, cat_name: cat.name, collapsed_class: "", collapse_img: "<{B_MINUS_HIDE}>", collapsed_style: "" },
          { FORUM_ROWS: forumRows(cat.forums || [], cat) }
        )
      )
      .join("\n");
    return { title: board.board_name, nav: [], board: html + boardStats() };
  }

  // Shown under the index when logged out. The fields are the ones on Jcink's log in page.
  const quickLogin = () => `<form action='index.php?act=Login&amp;CODE=01&amp;CookieDate=1' method='post'>
  <div align='right'><strong>Quick Log In</strong>
    <input type='text' class='forminput' size='10' name='UserName' placeholder='User Name' />
    <input type='password' class='forminput' size='10' name='PassWord' placeholder='Password' />
    <input type='submit' class='forminput' value='Go' />
  </div>
</form>`;

  function storeStats() {
    const items = data.store.items || [];
    const sum = (list, value) => list.reduce((n, x) => n + (Number(value(x)) || 0), 0);
    const worth = (m) => (Number(m.points) || 0) + (Number(m.banked) || 0);
    const richest = [...members].sort((a, b) => worth(b) - worth(a))[0];
    const onHand = sum(members, (m) => m.points);
    const banked = sum(members, (m) => m.banked);
    return {
      store_products: sum(items, (i) => i.stock),
      store_value: sum(items, (i) => (i.price || 0) * (i.stock || 0)),
      points_total: onHand + banked,
      points_banked: banked,
      points_circulated: onHand,
      richest_member: richest ? memberLink(richest) : "",
      richest_member_total: richest ? worth(richest) : 0,
    };
  }

  function boardStats() {
    const online = members.filter((m) => m.online);
    const s = board.stats;
    return template("board_stats", {
      total_users: online.length + s.total_guests + s.total_anons,
      total_guests: s.total_guests,
      total_anons: s.total_anons,
      total_mems: online.length,
      online_list: online.map(memberLink).join(", "),
      online_legend: groups.filter((g) => g.id !== GUEST_GROUP).map((g) => `[ <a href='${attr(groupUrl(g))}'>${group(g.id).prefix}${g.name}${group(g.id).suffix}</a> ]`).join(" "),
      list_links: "Show detailed by: <a href='index.php?act=Online&amp;CODE=listall&amp;sort_key=click'>Last Click</a>, <a href='index.php?act=Online&amp;CODE=listall&amp;sort_key=name&amp;sort_order=asc&amp;show_mem=reg'>Member Name</a>",
      events: s.events || "There are no forthcoming calendar events",
      events_limit: s.events_limit ?? 7,
      birthdays: s.birthdays,
      birthdays_list: s.birthdays_list,
      total_posts: allTopics.reduce((n, t) => n + t.posts.length, 0),
      total_mem_reg: members.length,
      newest_member: memberLink(members[members.length - 1]),
      most_online: s.most_online,
      most_online_date: s.most_online_date,
      online_today: online.length,
      online_today_list: online.map(memberLink).join(", "),
      most_online_oneday: s.most_online_oneday,
      most_online_oneday_date: s.most_online_oneday_date,
      ...storeStats(),
      quick_login: viewer ? "" : quickLogin(),
      toplinks: "<div class='toplinks' align='center'><a href='index.php?act=Search&amp;CODE=getactive'>Today's active topics</a> &middot; <a href='index.php?act=Stats'>Today's top 10 posters</a> &middot; <a href='index.php?act=Stats&amp;CODE=leaders'>The moderating team</a></div>",
      member_groups: memberGroups,
    });
  }

  function forumPage(id) {
    const f = forumById(id);
    if (!f) return notFound(`Forum ${id} isn't in data/forums.json`);
    // On Jcink, opening a redirect forum sends you straight to its address; the preview stays put and links to it.
    if (f.redirect_url) {
      const url = String(f.redirect_url).replace(/&/g, "&amp;").replace(/'/g, "&#39;").replace(/</g, "&lt;");
      return notFound(`${f.name} is a redirect forum. On Jcink, opening it sends you to <a href='${url}'>${url}</a>.`);
    }
    let html = "";
    if (f.subforums?.length) {
      html += template("subf_head", { forum_id: f.id }, { FORUM_ROWS: forumRows(f.subforums, f.cat) });
    }
    const SUBHEADS = { announcement: "<{T_ANNO_SUBHEAD}>", pinned: "<{T_PIN_SUBHEAD}>", regular: "<{T_REG_SUBHEAD}>" };
    let lastType = null;
    const topicRows = (topics) => topics
      .map((t) => {
        const type = t.type in SUBHEADS ? t.type : "regular";
        const head = type !== lastType ? `<tr><td colspan='8' class='darkrow1'>${SUBHEADS[type]}</td></tr>` : "";
        lastType = type;
        return head + template("topic_row", topicRowVars(t));
      })
      .join("\n");
    const announcements = topicRows((f.topics || []).filter((t) => t.type === "announcement"));
    const rows = topicRows((f.topics || []).filter((t) => t.type !== "announcement"));
    const dropdown = (name, options) => `<select name='${name}' class='forminput'>${options.map((o) => `<option>${o}</option>`).join("")}</select>`;
    html += buttons(`<a href='#'><{A_POST}></a><a href='#'><{A_POLL}></a>`);
    // Moderators get a form around the topic list for the checkboxes. The template has to close it with mod_form_end.
    if (isStaff) html += "<form action='#' method='post' name='modform'>";
    html += template(
      "topic_list_head",
      {
        forum_id: f.id,
        forum_name: f.name,
        mod_form_end: isStaff ? "<input type='hidden' name='act' value='mod' /></form>" : "",
        forum_active: `<div class='activeuserstrip'>${f.viewing || 1} User(s) are browsing this forum (${viewer ? (f.viewing || 1) - 1 : f.viewing || 1} Guests and 0 Anonymous Users)${viewer ? `<br />1 Members: ${memberLink(viewer)}` : ""}</div>`,
        sort_options: `<div class='darkrow1' align='center'><form action='index.php?showforum=${f.id}' method='post'>Showing topics sorted by ${dropdown("sort_key", ["last posting date", "topic title", "topic starter", "topic replies", "topic views"])} in ${dropdown("sort_by", ["descending order", "ascending order"])} from ${dropdown("prune_day", ["the beginning", "today", "the last 7 days", "the last 30 days"])} <input type='submit' value='Go!' class='forminput' /></form></div>`,
      },
      { ANNOUNCEMENTS: announcements, TOPIC_ROWS: rows || "<tr><td colspan='8' class='row4'><{NO_TOPICS}></td></tr>" }
    );
    const nav = f.parent ? [[f.parent.name, `index.php?showforum=${f.parent.id}`], [f.name]] : [[f.name]];
    return { title: `${board.board_name} -> ${f.name}`, nav: [[f.cat.name, `index.php?c=${f.cat.id}`], ...nav], board: html };
  }

  function topicPage(id) {
    const t = allTopics.find((t) => t.id === Number(id));
    if (!t) return notFound(`Topic ${id} isn't in data/forums.json`);
    const posts = t.posts
      .map((p, i) => {
        const m = memberById.get(p.author);
        const pid = t.id * 1000 + i + 1;
        const mv = memberVars(m);
        const mini = template("mini_profile", { ...mv, topic_id: t.id, forum_id: t.forum.id, icon_id: p.icon || 0 });
        return template("post_row", {
          ...mv,
          // In post rows these are the group's prefix and suffix, not the store's.
          name_prefix: mv.prefix,
          name_suffix: mv.suffix,
          pid,
          topic_id: t.id,
          forum_id: t.forum.id,
          poster_id: m.id,
          name_css: "normalname",
          post_class: "post-normal",
          post_css: i % 2 ? "post2" : "post1",
          posticon: postIcon(p.icon),
          post_icon: postIcon(p.icon),
          permalink: `index.php?showtopic=${t.id}&amp;view=findpost&amp;p=${pid}`,
          post_date: p.date,
          mod_checkbox: isStaff ? `<input type='checkbox' name='pid[]' value='${pid}' class='checkbox' />` : "",
          mini_profile: mini,
          signature: m.signature ? `<{SIG_SEPARATOR}><div class='signature'>${m.signature}</div>` : "",
          attachment: p.attachment || "",
          attachments: p.attachment || "",
          post: p.body,
          ip_address: isStaff ? "IP: 127.0.0.1" : "",
          report_link: `<a href='#'><{P_REPORT}></a>`,
          delete_button: `<a href='#'><{P_DELETE}></a>`,
          edit_button: `<a href='#'><{P_EDIT}></a>`,
          quote_button: `<a href='#'><{P_QUOTE}></a>`,
          pm: `<a href='${mv.pm}'><{P_MSG}></a>`,
          email: `<a href='${mv.email}'><{P_EMAIL}></a>`,
          gtalk: "",
          aim: "",
          yahoo: "",
          msn: "",
          rep_options: viewer ? "<a href='#' title='Add'>+</a> <a href='#' title='Subtract'>-</a>" : "",
        });
      })
      .join("\n");
    const btns = buttons(`<a href='#'><{A_REPLY}></a><a href='#'><{A_POLL}></a><a href='#'><{A_POST}></a>`);
    const html = `<a name='top'></a>${btns}
<div class='tableborder'>
  <div class='maintitle'><{CAT_IMG}>&nbsp;<b>${t.title}</b>${t.description ? `<{TOPIC_DESC_SEPCHAR}>${t.description}` : ""}</div>
  <div class='postlinksbar'><b><a href='#'>Track this topic</a> | <a href='#'>Email this topic</a> | <a href='#'>Print this topic</a></b></div>
  ${posts}
  <div class='activeuserstrip'>1 user(s) are reading this topic (1 Guests and 0 Anonymous Users)</div>
</div>
<br />${btns}`;
    return {
      title: `${board.board_name} -> ${t.title}`,
      nav: [[t.forum.cat.name, `index.php?c=${t.forum.cat.id}`], [t.forum.name, `index.php?showforum=${t.forum.id}`], [t.title]],
      board: html,
    };
  }

  function profilePage(id) {
    const m = memberById.get(Number(id));
    if (!m) return notFound(`Member ${id} isn't in data/members.json`);
    // The other sample members stand in for this one's visitors, commenters and friends.
    const others = members.filter((o) => o !== m).slice(0, 3);
    const thumb = (o) => (o.avatar ? `<img src='${o.avatar}' border='0' width='25' height='25' alt='' />` : "<{AVATAR}>");
    const subaccounts = members.filter((o) => o.parent_id === m.id);
    const now = new Date();
    const joined = Date.parse(String(m.joined).replace(/^(\d+)-(\w+) (\d{2})$/, "$1 $2 20$3"));
    const days = Number.isNaN(joined) ? 1 : Math.max(1, Math.ceil((now - joined) / 86400000));
    const html = template("profile", {
      ...memberVars(m),
      awards_total: (m.awards || []).length,
      parent_name: memberById.get(m.parent_id)?.name || "",
      local_time: now.toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" }),
      posts_day: Math.round((m.posts / days) * 10) / 10,
      activity: m.online ? "Viewing Board Index" : "(Offline)",
      visitors: json(others.map((o) => ({ visitor_id: String(o.id), visitor_name: o.name, visitor_avatar: thumb(o), visitor_date: o.last_activity }))),
      comments: json(others.map((o, i) => ({
        comment_id: String(others.length - i),
        avatar: thumb(o),
        name: `<a href='?showuser=${o.id}'>${o.name}</a>`,
        date: o.last_activity,
        message: ["Welcome to the board!", "Love your character.", "We should plot sometime."][i],
        options: isStaff || viewer === m ? "[  <a href='#'>Delete</a> ]" : "",
      }))),
      comment_form: viewer ? `<form action='${profileUrl(m)}' method='post'><input type='text' name='comment' id='comment-message' class='forminput' /> <input type='submit' value='Add Comment' class='forminput' /></form>` : "",
      friends: json(others.map((o) => ({ friend_id: String(o.id), friend_name: o.name, friend_avatar: thumb(o) }))),
      subaccounts: subaccounts.length
        ? `<select class='forminput' onchange="if (this.value) location.href='index.php?showuser=' + this.value"><option value=''>Subaccounts (${subaccounts.length})</option>${subaccounts.map((o) => `<option value='${o.id}'>${o.name}</option>`).join("")}</select>`
        : "",
    });
    return { title: `${board.board_name} -> Viewing Profile: ${m.name}`, nav: [[`Viewing Profile: ${m.name}`]], board: html };
  }

  function membersPage() {
    const rows = members
      .map((m) => template("member_list_row", {
        ...memberVars(m),
        pips: pips(m),
        email_macro: `<a href='${mailUrl(m)}'><{P_EMAIL}></a>`,
        photo_macro: m.photo ? `<a href='${m.photo}' target='_blank'><{CAMERA}></a>` : "",
      }))
      .join("\n");
    const html = template(
      "member_list_head",
      {
        search_input: "<input type='text' size='15' name='name' value='' class='forminput' />",
        group_dropdown: "<select class='forminput'><option>All Groups</option></select>",
        sortby_dropdown: "<select class='forminput'><option>Member Name</option></select>",
        order_dropdown: "<select class='forminput'><option>Ascending Order</option></select>",
        max_dropdown: "<select class='forminput'><option>10</option></select>",
        pages: "Pages: (1) <b>[1]</b>",
        photoonly_checkbox: "<input type='checkbox' value='1' name='photoonly' class='checkbox' />",
        member_groups: memberGroups,
      },
      { MEMBERLIST_ROWS: rows }
    );
    return { title: `${board.board_name} -> Member List`, nav: [["Member List"]], board: html };
  }

  // A page made with Jcink's Webpage Maker, from skin/pages/. It can use the wrapper's variables.
  function webpage(name) {
    const problem = webpageProblem(name);
    if (problem) warnings.add(`skin/pages/${name}.html: ${problem}`);
    return fill(skin.webpages[name], wrapperVars(), `skin/pages/${name}.html`);
  }

  // Capitals in the address have to match, in "Pages" and in the include key.
  function webpagePage(name) {
    if (query.act !== "Pages") return notFound(`Webpage links are case-sensitive. Write <b>act=Pages</b>, not act=${esc(query.act)}.`);
    if (!name) return notFound("The preview opens webpages by their include key, like <b>index.php?act=Pages&amp;kid=NAME</b>.");
    const similar = Object.keys(skin.webpages).find((key) => key !== name && key.toLowerCase() === name.toLowerCase());
    if (!Object.hasOwn(skin.webpages, name) && similar) return notFound(`Webpage links are case-sensitive. Write <b>kid=${esc(similar)}</b>, not kid=${esc(name)}.`);
    if (!Object.hasOwn(skin.webpages, name)) return notFound(`There's no webpage called "${esc(name)}". Add it as skin/pages/${esc(name)}.html (capitals matter).`);
    return { title: `${board.board_name} -> ${esc(name)}`, nav: [[esc(name)]], board: webpage(name) };
  }

  function notFound(message) {
    return {
      title: board.board_name,
      nav: [["Not simulated"]],
      board: `<div class='tableborder'><div class='maintitle'>Local preview</div><div class='tablepad'>${message}</div></div>`,
    };
  }

  // ---------- wrapper ----------

  function navigation(nav) {
    const links = [`<a href='index.php?act=idx'>${board.board_name}</a>`, ...nav.map(([label, url]) => (url ? `<a href='${url}'>${label}</a>` : label))];
    return `<div id='navstrip' align='left'><{F_NAV}>&nbsp;${links.join("<{F_NAV_SEP}>")}</div>\n<br />\n<br />`;
  }

  const inbox = viewer ? messages.filter((m) => m.to === viewer.id) : [];
  const alerts = sampleAlerts(allTopics, viewer);
  const newAlerts = alerts.filter((a) => a.unread).length;

  function userlinks() {
    if (!viewer) {
      return `<table width="100%" id="userlinks" cellspacing="6"><tr><td>Welcome Guest ( <a href='index.php?act=Login&amp;CODE=00'>Log In</a> | <a href='index.php?act=Reg&amp;CODE=00'>Register</a> )</td><td align='right'><a href='index.php?act=Reg&amp;CODE=reval'>Resend Validation Email</a></td></tr></table>`;
    }
    // Copied from a real board. Admins get the Admin CP and Mod CP links; accounts with subaccounts get Switch Account.
    const staff = viewer.group === 4;
    const linked = members.some((m) => m.parent_id === viewer.id) || viewer.parent_id;
    // With unread alerts the link is bold. Jcink always adds a hidden "Recent Alerts" box after it.
    const alertsLink = newAlerts
      ? `<a href='index.php?act=UserCP&amp;CODE=alerts' title='Alerts' class='alerts-indicator alerts-new' id='alerts-indicator'><strong>Alerts (${newAlerts})</strong></a>`
      : `<a href='index.php?act=UserCP&amp;CODE=alerts' title='Alerts' class='alerts-indicator' id='alerts-indicator'>Alerts (0)</a>`;
    const recentAlerts = `
	 <div id='recent-alerts' style='display: none;'>
	<div class='tableborder'>
		<div class="pformstrip"> Recent Alerts <div style="float: right;"><a href="javascript:document.getElementById('recent-alerts').style.display='none';void(0);">[x]</a></div></div>
			<span id='recent-alerts-data'></span>
			<div class='pformstrip' style='text-align: center;'>
				<a href='index.php?act=UserCP&CODE=alerts' title='View All Alerts'>View All Alerts</a> &middot; <a  href='javascript:void(0);'  title='Mark All Read'>Mark All Read</a>
			</div>
		</div>
	</div>`;
    return `<table width="100%" id="userlinks" cellspacing="6"><tr><td><strong>Logged in as:  <a href='${profileUrl(viewer)}' id='logged-in-as'>${viewer.name}</a></strong> ( <a href='index.php?act=Login&amp;CODE=03' id='log-out'>Log Out</a>${linked ? `<span id='subacct_link'> &middot; <a href='javascript:void(0);'>Switch Account</a></span>` : ""}${staff ? `&nbsp;&middot; <b><a href='#' id='admin-link'>Admin CP</a></b> &middot; <b><a href='index.php?act=modcp' id='modcp-link'>Mod CP</a></b>  ` : ""} )</td><td align='right'><b><a href='index.php?act=UserCP&amp;CODE=00' title='Edit my settings, such as signature, avatar and more...' id='my-controls'>My Controls</a></b> &middot; <a href='index.php?act=Msg&amp;CODE=01' id='x-new-messages'>0 New Messages</a> &middot; <a href='index.php?act=Search&amp;CODE=getnew' id='view-new-posts'>View New Posts</a> &middot; ${alertsLink}${recentAlerts} &middot; <a href="javascript:window.open('index.php?showuser=${viewer.id}&amp;CODE=friends','Friends','width=620,height=460,resizable=yes,scrollbars=yes');void(0);" id='my-friends'>My Friends</a></td></tr></table>`;
  }

  // Wrapper variables: the logged-in member + board info + <!-- |input_x| --> from the URL.
  function wrapperVars() {
    const vars = {
      board_name: board.board_name,
      new_msg: 0,
      msg_total: inbox.length,
      new_alerts: newAlerts,
      skin_name: skin.info.name,
      skin_id: 1,
      skin_hidden: 0,
      skin_default: 1,
      modcp_issues: 0,
      server_load: "[ Server Load: 0.42 ]",
      input_IP_ADDRESS: "127.0.0.1",
    };
    for (const [k, v] of Object.entries(query)) vars[`input_${k}`] = v;
    if (viewer) {
      const g = group(viewer.group);
      Object.assign(vars, fieldVars(viewer), groupPermissions(groupById.get(Number(viewer.group)) || {}), {
        name: viewer.name,
        id: viewer.id,
        parent_id: viewer.parent_id || 0,
        avatar: viewer.avatar || "<{AVATAR_URL}>",
        posts: viewer.posts,
        email: viewer.email || "member@example.com",
        view_sigs: 1,
        view_avs: 1,
        joined: viewer.joined,
        last_post: viewer.last_activity,
        last_visit: viewer.last_activity,
        last_activity: viewer.last_activity,
        time_offset: 0,
        g_id: viewer.group,
        prefix: g.prefix,
        suffix: g.suffix,
        g_title: g.title,
        g_icon: g.icon,
        is_mod: allForums.some((f) => f.moderators?.includes(viewer.id)) ? 1 : 0,
      });
    } else {
      const g = group(GUEST_GROUP);
      Object.assign(vars, fieldVars(null), groupPermissions(groupById.get(GUEST_GROUP) || { id: GUEST_GROUP }), {
        parent_id: 0, avatar: "", email: "", view_sigs: 1, view_avs: 1, joined: "", last_post: "", last_visit: "", last_activity: "", time_offset: 0, is_mod: 0,
        name: "Guest", id: 0, g_id: GUEST_GROUP, g_title: g.title, prefix: g.prefix, suffix: g.suffix, g_icon: g.icon, posts: 0 });
    }
    return vars;
  }

  function page() {
    let p;
    const act = String(query.act || "").toLowerCase();
    if (captured?.file === "pm-read" && !inbox.some((m) => !query.MSID || m.id === Number(query.MSID))) {
      p = notFound(query.MSID ? `Message ${Number(query.MSID)} isn't in ${viewer.name}'s inbox in data/messages.json` : `${viewer.name} has no messages in data/messages.json`);
    } else if (captured) {
      p = renderPage(captured, { query, board, fields, groups, categories, allForums, allTopics, alerts, inbox, store: data.store, members, viewer, skinName: skin.info.name, memberVars, fill, dropOptions });
    }
    // The older addresses Jcink still uses in its own links.
    else if (act === "sf" && query.f) p = forumPage(query.f);
    else if (act === "st" && query.t) p = topicPage(query.t);
    else if (act === "sc" && query.c) p = indexPage(query.c);
    else if (act === "profile" && query.MID) p = profilePage(query.MID);
    else if (act === "login") p = indexPage();
    else if (query.showforum) p = forumPage(query.showforum);
    else if (query.showtopic) p = topicPage(query.showtopic);
    else if (query.showuser) p = profilePage(query.showuser);
    else if (query.act === "Members") p = membersPage();
    else if (act === "pages") p = webpagePage(query.kid);
    else if (query.act && query.act !== "idx") p = notFound(`The "${query.act}" page isn't simulated locally.`);
    else p = indexPage(query.c);

    const toolbar = { groups, selected: query.guest ? GUEST_GROUP : previewGroup, own: ownViewer && group(ownViewer.group).title };
    const CSS = '<link rel="stylesheet" type="text/css" href="/__skin/stylesheet.css" data-dev-css />';
    // Pop-ups and the printable version are whole pages of their own: Jcink doesn't put them in the wrapper.
    if (p.popup) return { html: applyMacros(core(p.board, { CSS })), warnings: [...warnings], toolbar };

    const shouts = (board.shouts || [])
      .map((s) => `<div class='row2'><b>${memberLink(memberById.get(s.member))}</b> <span class='desc'>${s.date}</span>: ${s.text}</div>`)
      .join("");

    let html = fill(skin.wrapper, wrapperVars(), "wrapper");
    // <% NAME %> puts a webpage in the wrapper. Only the ones the wrapper uses are filled in, if the Copy page allows it.
    const tags = [...new Set([...html.matchAll(/<%\s*([^%<>]+?)\s*%>/g)].map((m) => m[1]))];
    const included = Object.fromEntries(tags.filter((t) => Object.hasOwn(skin.webpages, t) && webpageSettings(skin.info, t).wrapper).map((t) => [t, webpage(t)]));
    const parts = {
      ...included,
      TITLE: p.title,
      CSS,
      "BOARD HEADER": fill(data.jcink.header, { board_name: board.board_name, userlinks: userlinks() }, "board header"),
      NAVIGATION: navigation(p.nav),
      PM: "",
      DSHOUTBOX: fill(data.jcink.shoutbox, { shouts }, "shoutbox"),
      BOARD: p.board,
      SKIN_SELECTOR: `<select class='forminput'><option>${skin.info.name}</option></select>`,
      AFFS: "",
      COPYRIGHT: data.jcink.copyright,
      STATS: "",
      JAVASCRIPT: "",
      GENERATOR: "",
    };
    for (const tag of tags) {
      if (Object.hasOwn(parts, tag)) continue;
      if (Object.hasOwn(skin.webpages, tag)) warnings.add(`wrapper: <% ${tag} %> is a webpage that's turned off for board wrappers. Turn it on under "Manage webpages" on the Copy page.`);
      else warnings.add(`wrapper: <% ${tag} %> isn't a tag the preview knows, and there's no skin/pages/${tag}.html`);
    }
    html = core(html, parts);
    return { html: applyMacros(html), warnings: [...warnings], toolbar };
  }

  return { page };
}

module.exports = { createRenderer };
