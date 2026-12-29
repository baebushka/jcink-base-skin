# Changelog

Every notable change to this project is listed here, newest first.

Each version is listed as **🆕** (added new features, extended support, further tools), **🔁** (changes and things that work differently now) or **⏺️** (bug fixes, things that were broken). The version number is also in `package.json`, so you can cross-check which version you are on.

## How the Changelog Works

Version numbers go up like this:
- **Small fixes** raise the last number (1.1.0 → 1.1.1).
- **New features** raise the middle number (1.1.1 → 1.2.0).
- **Changes that need people to redo their setup** raise the first number (1.2.0 → 2.0.0).

---

## 1.9.0 – 2026-12-29

- [ 🆕 ] **Custom fonts** work in the preview. Put them in `skin/files/fonts/` and link to `/files/fonts/your-font.ttf` in an `@font-face` rule.
- [ 🔁 ] `skin/images/` is now `skin/files/`, with an `images/` and a `fonts/` folder inside. Images are at `/files/images/your-file.png` instead of `/images/your-file.png`.
- [ ⏺️ ] Your own images and fonts were never found, because the preview looked for them in the wrong folder.

## 1.8.0 – 2026-12-29

- [ 🆕 ] **Your own webpages**, for Jcink's Webpage Maker. Save one as `skin/pages/NAME.html` to open it at `index.php?act=Pages&kid=NAME`, the same link as on Jcink (capitals have to match), or put it in your wrapper with `<% NAME %>`. See "Your own webpages" in the README.
- [ 🆕 ] **Manage webpages** on the Copy page lists them all, says if a name won't work as an include key, and asks two things about each one: **Include in copy?** and **Include in board wrappers?** Both start as Yes.
- [ 🆕 ] The **Copy page** has a **Webpages** section before the macros, with a Copy button for each one you include. **All pages** and `npm run copy` list them too.
- [ 🆕 ] The toolbar warns about wrapper tags that aren't Jcink's and don't match a webpage, such as a misspelled `<% NAME %>`, and about webpages your wrapper uses that aren't included in board wrappers.

## 1.7.0 – 2026-12-28

- [ 🆕 ] **Every variable in Jcink's [HTML Templates](https://jcink.com/wiki/jfh-html-templates) and [Board Wrappers](https://jcink.com/wiki/jfb-skinning-board-wrappers-advanced) guides now works in the preview.** New ones include the store totals (`<!-- |richest_member| -->`, `<!-- |points_total| -->`…), the group permissions (`<!-- |g_use_pm| -->`…) and `<!-- |server_load| -->`.
- [ 🆕 ] Optional settings for members (photo, awards, reputation, warnings…), forums (moderators, people viewing), posts (icon, attachment) and groups (permissions). See "Optional sample settings" in the README.
- [ 🆕 ] **Announcement** topics (`"type": "announcement"`), also on the Forums page.
- [ 🆕 ] **Name your skin** on the Copy page (or in `skin/skin.json`). The XML files and everything Jcink imports from them share this one name, with capitals kept.
- [ 🔁 ] Skin names can only use letters, numbers and spaces, up to 24 characters. **If yours has symbols or is longer, change it**: the XML files won't build until you do.
- [ ⏺️ ] `<!-- |quick_login| -->` now shows the log in form when you preview as a guest. It was always blank.
- [ ⏺️ ] Other variables that were always blank now show sample content: top links, group legend, events, sort options, page links, moderator checkboxes, email buttons, warnings, and profile comments, visitors, friends and subaccounts.
- [ ⏺️ ] `<!-- |member_groups| -->` now includes each group's `id`, `total` and `url`, as on Jcink.
- [ ⏺️ ] The **Main Profile**, **Member List Header** and **Member List Row** templates are now included in both importable XML files, under the names Jcink's own skin export uses. **Run `npm run build` again** to get files with all 12 templates.

## 1.6.0 – 2026-12-24

- [ 🆕 ] **90 more pages in the preview**: posting, search, calendar, User CP, personal messages, Mod CP, store, log in and register, help, who's online, pop-ups and more. They use the HTML a real board outputs (`dev/jcink/pages/`), filled with your sample data.
- [ 🆕 ] An **All pages** list (`localhost:3000/__pages`, or **All pages** in the toolbar) linking to every page.
- [ 🆕 ] The **Alerts** page lists new and read alerts made from your sample topics, and the "Logged in as" bar shows how many are new.
- [ 🆕 ] The **inbox** lists sample messages, read and unread, from the new `data/messages.json`. Click one to read it, and Reply or Quote to answer it with the recipient, title and quote filled in.
- [ 🆕 ] The **store** has sample shop categories with items to buy, from the new `data/store.json`, and shows your points in its menu.
- [ 🆕 ] **View New Posts** lists the sample topics marked `"new_posts": true`. Three of them now are, and "Plot update: Chapter Two" has more replies, so its page links show.
- [ 🆕 ] Guests now see Jcink's "Board Message" log in screen on the User CP, personal messages and Mod CP.
- [ 🆕 ] Jcink's older `?act=SF`, `?act=ST` and `?act=SC` addresses open the right forum, topic or category.
- [ 🔁 ] The "Logged in as" bar now matches a current Jcink board: Switch Account (with subaccounts), Admin CP and Mod CP (as Admin), Alerts and My Friends.
- [ ⏺️ ] The total post count in the board statistics is no longer blank. **Copy `skin/templates/board_stats.html` to your board again** to get this fix.
- [ ⏺️ ] Removed a sample answer to a custom field that doesn't exist, which showed a warning on every page.
- [ ⏺️ ] The "back to top" link on posts is now `^`, as on Jcink, instead of an image.
- [ ⏺️ ] The shoutbox is now the same height and background as on Jcink.

## 1.5.0 – 2026-11-08

- [ 🆕 ] A **Members page** (`localhost:3000/__members`, or **Members** in the toolbar) showing every sample member with their ID, group, profile link and their answer to every custom profile field. Subaccounts are listed under their main account.
- [ 🆕 ] An Admin CP-style form on the Members page to **add and edit** members. New members get the next free ID automatically, and IDs can't be changed. A name is required and must be unique.
- [ 🆕 ] **Subaccounts**: once a member exists, a new one can be marked as a subaccount of any main account (`"parent_id"` in `data/members.json`, `<!-- |parent_id| -->` in templates). **+ Subaccount** on a member adds one directly.
- [ 🆕 ] The form has a box for every custom profile field (a text box, text area or dropdown, matching the field's type), pre-filled with answers already in `data/members.json`. The page updates by itself when you add a field on the Fields page.
- [ 🆕 ] **Delete** (click twice to confirm), with an error instead when the member still has subaccounts, wrote posts or shouts, or is the logged-in viewer. An **Open members.json** button too.
- [ 🔁 ] The toolbar's link to the preview's member list is now called **Member list**, and **Members** opens the new page.

## 1.4.0 – 2026-11-05

- [ 🆕 ] A **Forums page** (`localhost:3000/__forums`, or **Forums** in the toolbar) showing the whole board as a tree: categories, forums, subforums, topics and posts, with **View** links to each one in the preview.
- [ 🆕 ] Admin CP-style forms on the Forums page to **add and edit** categories, forums, subforums, topics (with their first post) and replies. It writes `data/forums.json` for you, in the same layout as the hand-written file.
- [ 🆕 ] **Redirect forums** on the Forums page: **+ Redirect** in a category and **+ Redirect subforum** in a forum, with a Redirect URL (another site or a board page) and Redirected Hits. Any forum can be switched between regular and redirect in its Edit form.
- [ 🆕 ] Opening a redirect forum's `?showforum=` address in the preview now says where Jcink would send you, instead of showing an empty forum.
- [ 🆕 ] **↑ / ↓** to reorder, and **Delete** (click twice to confirm) for every item. Forums and topics can be moved to another category or forum by editing them.
- [ 🆕 ] The Forums page suggests the next free ID and gives an error for a duplicate ID, an unknown post author, an empty post, deleting a topic's only post, a subforum inside a subforum, or turning a forum that still has topics into a redirect forum. Number boxes (IDs, views, redirected hits) only accept digits.
- [ 🆕 ] An **Open forums.json** button on the Forums page, and a new "The easy way: the Forums page" section in `documentation/adding-forum-content.md`.
- [ 🔁 ] The helper pages now share their styles and file-opening code (`dev/page-kit.js`). The Fields page looks and works the same.

## 1.3.0 – 2026-11-05

- [ 🆕 ] A **Fields page** (`localhost:3000/__fields`, or **Fields** in the toolbar) listing every custom profile field with its type, settings and a copyable template variable (`<!-- |field_76| -->`).
- [ 🆕 ] An Admin CP-style **Field Settings** form on the Fields page to add a field. It writes `data/custom-fields.json` in Jcink's export format, suggests the next free ID and display order, and previews a dropdown's options as you type them (one `key=Label` per line).
- [ 🆕 ] Adding a field on the Fields page also gives every sample member in `data/members.json` an empty answer for it (`"field_6": ""`), and changing a field's ID moves the members' answers to the new ID.
- [ 🆕 ] **Edit** and **Delete** for each field, plus **Show JSON** to copy a single field's code. Errors are shown for a duplicate ID, a missing title, a title or description that's too long, or a dropdown with no options.
- [ 🆕 ] An **Open custom-fields.json** button on the Fields page that opens the file on your computer, in your default app for `.json` files.
- [ 🆕 ] A step-by-step guide to custom profile fields (`documentation/custom-profile-fields.md`): reading and adding fields, the Fields page, field types, sample answers, using fields in your skin, putting them on Jcink, every setting, and fixing common warnings.
- [ 🔁 ] The README's custom profile fields section is now a short summary that links to the new guide.

## 1.2.0 – 2026-11-05

- [ 🆕 ] **Member groups** in `data/groups.json`: each group's `id`, `name`, hex colours (`clr1-hex`, `clr2-hex`, …) and any number of other CSS variables (for example `"radius": "6px"`), plus an optional `icon`. Each colour is also converted to RGB (`--clr1-rgb: 77, 182, 172;`). Starts with Jcink's five default groups: Validating, Guests, Members, Admin and Banned.
- [ 🆕 ] A **Group** dropdown in the toolbar to preview the board as any group. `<!-- |g_id| -->`, the group name, prefix and suffix change everywhere, including the logged-in member's posts. Guests shows the logged-out view.
- [ 🆕 ] A **Groups page** (`localhost:3000/__groups`) listing every group with its number, colours (hex and RGB) and CSS variables, plus a Preview button for each.
- [ 🆕 ] A **Generate** button on the Groups page that builds one CSS rule per group (selectors `#g-3, .g-3, #m-3, .m-3, .gr-3, .group-3, .members, #members`) with its hex colours, RGB colours and other variables. Ticking **Generate gradient?** also builds `--gradient-10` to `--gradient-00` lines to paste into `body`.
- [ 🆕 ] Warnings when two groups share an `id`, a colour isn't a 3- or 6-digit hex code, a CSS variable has an invalid name or contains HTML, or a member's `group` doesn't match any group.
- [ 🆕 ] A step-by-step guide to member groups (`documentation/member-groups.md`): adding groups, colours, previewing as a group, the Groups page and using `<!-- |g_id| -->` in your skin.
- [ 🆕 ] A "Development features" section at the end of the `README`, listing the preview-only tools and linking to their guides.
- [ 🔁 ] Every group's name prefix is now `<span class='g-ID'>` and its suffix `</span>` (for example `g-1`, `g-4`), so names are styled per group in the stylesheet. Admin's name is no longer red by default.
- [ 🔁 ] The starter Post Row's group class is now `g-<!-- |g_id| -->` instead of `group<!-- |g_id| -->-<!-- |post_class| -->`, matching the `g-ID` pattern.
- [ 🔁 ] Member groups moved out of `data/board.json`.
> ⚠️ If you changed `"groups"` in `data/board.json`, copy those groups into `data/groups.json` (`"title"` is now `"name"`). The preview warns you while the old `"groups"` is still there.

## 1.1.1 – 2026-11-03

- [ 🆕 ] A `documentation/` folder, starting with a step-by-step guide to adding categories, forums, topics and posts (`documentation/adding-forum-content.md`).
- [ 🆕 ] Clear error messages in the preview when a topic has no posts or a post's `author` doesn't match a member, plus a warning when two categories, forums or topics share an `id`.

## 1.1.0 – 2026-11-02

- [ 🆕 ] `changelog.md` (this file).
- [ 🆕 ] Custom profile field warnings: a required field left empty, an answer longer than the field's maximum length, and a dropdown answer that isn't one of its options.

### Changed
- [ 🔁 ] **`data/custom-fields.json` now uses Jcink's own export format** (`fid`, `ftitle`, `ftype`, `freq`, `fmaxinput` and so on), so a board's export can be pasted in as it is. Field types are `text`, `area` (multi-line) and `drop` (dropdown).
> ⚠️ If you made your own `custom-fields.json` in version 1.0.0, rewrite it in the new format. `README` section 6 shows how.
- [ 🔁 ] Dropdown answers in `data/members.json` can use either the option's key or its label. The page always shows the label.
- [ 🔁 ] The `README` installation steps are now clearer, and point to Node.js's pre-built installer (`.pkg` on Mac, `.msi` on Windows).
- [ 🔁 ] The starter Main Profile template also shows the pronouns and languages sample fields.

### Fixed
- [ ⏺️ ] Dropdown options exported with a stray `\r` (for example `no=no\r|yes=yes`) are read correctly.

## 1.0.0 – First Release

### 🎨 Housekeeping & Documentation
- [ 🆕 ] A beginner-friendly `README.md` with installation steps, a guide to every file, troubleshooting steps, and a glossary.
- [ 🆕 ] The **MIT license**.

### 💭 Jcink Integration & Feature Support 
- [ 🆕 ] **LIVE LOCAL PREVIEW** of a Jcink board at `localhost:3000`. Stylesheet changes appear instantly without reloading. Other changes reload the page automatically.
- [ 🆕 ] **JCINK'S DEFAULT SKIN INTEGRATION** to start from: the stylesheet, board wrapper and full macro set from Jcink's default skin export, plus Jcink's default HTML templates.
- [ 🆕 ] **JCINK SUPPORT** for wrapper tags (ie. `<% BOARD %>`), template variables (ie. `<!-- |name| -->`) and macros (ie. `<{A_REPLY}>`) all work as they do on Jcink.
- [ 🆕 ] **SUPPORTED PAGES** across the main views of a Jcink forum. See table below. The Board header, shoutbox and footer are copied directly from Jcink.
- [ 🆕 ] **COLLAPSIBLE CATEGORIES** using Jcink's own script, remembered after reloading.

| Page | Address | Templates used |
|---|---|---|
| Board index | `/` or `/index.php?act=idx` | Category List Header, Forum Row, Redirect Row, Board Statistics |
| Single category | `/index.php?c=1` | Category List Header, Forum Row, Redirect Row, Board Statistics |
| Forum (topic list) | `/index.php?showforum=1` | Subforum List Header*, Forum Row*, Topic List Header, Topic Row |
| Subforum | `/index.php?showforum=5` | Topic List Header, Topic Row |
| Topic | `/index.php?showtopic=1` | Post Row, Mini Profile |
| Profile | `/index.php?showuser=1` | Main Profile |
| Member list | `/index.php?act=Members` | Member List Header, Member List Row |
| Guest view | add `&guest=1` to any address above (`?guest=1` on the index) | Same as the page it's added to |

\* Only when the forum has subforums.

### 💻 Development & Technology
- [ 🆕 ] **SAMPLE CONTENT** in `data/`: board settings, member groups, members, forums, topics, posts, and shouts.
- [ 🆕 ] **Custom profile fields:** define fields once and use `<!-- |field_#| -->` in templates.
- [ 🆕 ] **BUILT-IN DEFAULTS** for the macros Jcink fills in when a macro set leaves them out (`dev/jcink/fallback-macros.json`).
- [ 🆕 ] **COPY & EXPORT** page at `localhost:3000/__copy`, with a Copy button for every Admin CP box.
- [ 🆕 ] **TERMINAL COPY** with `npm run copy -- <name>` copies one piece of the skin to the clipboard on Mac, Windows and Linux.
- [ 🆕 ] **IMPORTABLE SKIN FILES VIA** **`npm run build`** in `dist/`: a full skin file laid out like Jcink's own export, and a templates-only file.
- [ 🆕 ] **WARNING BADGE** in the preview's toolbar lists variables and macros that couldn't be filled.