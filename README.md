# Jcink Base Skin

Clone, build, and test Jcink forum skins **on your own computer**. You can see every change instantly, without touching your live forum. When you're happy, export the XML or copy the finished code and send it to your Jcink Admin CP with a few clicks.

The project starts out looking exactly like Jcink's default skin. Everything you write here uses the same code as Jcink, including board wrappers (`<% BOARD %>`), template variables (`<!-- |name| -->`), and macros (`<{A_REPLY}>`). 

![The local preview of the Jcink default skin](docs/preview.jpg)

> ### This project has used AI to generate parts of its code.
>
> I know many people in the Jcink coding community are against the use of AI in their projects, and I completely understand why. I want to be upfront about the use of it in this project, so you can decide for yourself whether to use this project.
>
> My workplace pays for an AI coding tool and enforces the use of it, with a minimum threshold being required. Since that money is already spent, I've chosen to put as much of it as I can toward personal projects like this one, which I'm sharing for free.
>
> - 🤖 The code and guides were written with an AI assistant (Claude). The code has then been thoroughly tested and reviewed manually, by me. I've been a QA since 2021 and I hold a strict quality standard. Every bug fix is checked and retested by me before it's released.
> - 📋 The default stylesheet, wrapper, macros, and templates are **Jcink's own defaults**, not AI-generated. They can be found [here](https://jcink.com/wiki/jfh-skinning-default-templates).
> - 💭 The documentation was drafted with AI, then edited and reviewed by me, a human being. I will do my best to make this project as accessible as possible, to ensure people can code more easily and then ship their skins to Jcink seamlessly.
> - ✍️ **No AI is used when you run the project.** It works entirely on your computer, doesn't connect to any AI service, and nothing you write here is sent anywhere. Your code will not be scraped, fed into an algorithm, or used to further build LLMs against your will.
>
> If you, at any point, feel uncomfortable using this project because it uses AI, I recommend you stop using it. 😊 Maintaining your values and moral standard is extremely important for humans and humanity as a whole, and I believe that there is nothing more important than standing by what you believe in.
> 
> In my personal life, I do not support the use of generative AI. Even more so, I do not believe it should be used to support coding for Jcink. This hobby for me has always been about creating and learning, an online DIY community that I have enjoyed partaking in for most of my life.
>
> At the moment, for me, using my company's resources in this manner is my _personal_ act of rebellion.

---

## Contents

1. [What is this project?](#1-what-is-this-project)
2. [What do you need?](#2-what-do-you-need)
3. [How do I install this?](#3-how-do-i-install-this)
4. [Your first edit](#4-your-first-edit)
5. [What every folder and file is for](#5-what-every-folder-and-file-is-for)
6. [Custom profile fields](#6-custom-profile-fields)
7. [Changing the sample forum content](#7-changing-the-sample-forum-content)
8. [Putting your skin on Jcink](#8-putting-your-skin-on-jcink)
9. [Which Jcink pages are covered](#9-which-jcink-pages-are-covered)
10. [Troubleshooting](#10-troubleshooting)
11. [Glossary](#11-glossary)
12. [Development features](#12-development-features)

---

## 1. What is this project?
This project started out of a personal frustration: whenever I started working on a Jcink skin, I would have to create a new skin set, paste in all of my "defaults" (variables, scripts, and so on), and then begin editing in the ACP, save, switch tab, refresh, rinse-and-repeat. On top of this, a browser's cookies or delays between the server sometimes would require multiple refreshes.

This project allows you to **clone a default Jcink forum** to your computer and make changes quicker and simpler. You can work locally, create data samples in JSON files that don't require you to have registered members (for new sites), is compatible with major Jcink features (macros, custom profile fields, etc.), and can be quickly exported to add to your site.

Here is a more detailed breakdown of the currently supported features, as of November 2026:

- 🔁 **Update as you save.** Make any change, save the file, and the page in your browser changes immediately. No server lag, no cookies, no restarts, no _frustration_.
- 🧩 **Jcink compatible.** Your wrapper, stylesheet, macros and HTML templates work exactly like they do on Jcink, including variables like `<!-- |name| -->`.
- 🗂️ **Sample content.** The project provides categories, forums, topics, posts, and members by default. You can always edit them in `data/`, and information on how to edit and add more is provided in `documentation/`.
- 🏷️ **Profile-field support.** You can export your site's custom profile fields from the Admin CP and paste them straight into `data/custom-fields.json`. Alternatively, you can create them using the provided pattern and import them straight into the Admin CP.
- 🛠️ **Development features.** Tools that only exist in the preview, like switching which member group you're viewing the board as. See [section 12](#12-development-features).
- 📋 **Export to Jcink.** The "Copy to Jcink" (`localhost:3000/__copy`) page gives you a Copy button for every box in the Admin CP, plus importable skin files.
- 🐛 **Easier troubleshooting.** Because you will work with an IDE, mistakes are not only minimised by the program itself, but troubleshooting through errors is inherently easier. For experienced developers who work with JavaScript, swapping this project's `dev/` core into TypeScript should not take a long time.

---

## 2. What do you need?

In short, this project is _entirely_ free. The resources you need you already have (a computer, no matter how low-end) and a couple of free programs to support your work.

> 💭 If you are concerned about running a server on an old laptop, don't be! This project runs a preview website on your computer, which does not require a lot of computing power, it's about 50 MB of your memory. 

| What | Why                                                                                       | Cost |
|---|-------------------------------------------------------------------------------------------|---|
| A computer (Mac, Windows or Linux) | To run the server                                                                         | – |
| **Node.js** version 20 or newer | It runs the preview                                                                       | Free |
| A **code editor** | To edit the files. [Visual Studio Code](https://code.visualstudio.com/) is a popular choice. | Free |
| A web browser | To look at the preview                                                                    | Free |

For the installation of this project, you **do not** need to know any advanced coding. You only type two short commands in your terminal. This guide shows you exactly what to type, with explanations on what each command does and means.

---

## 3. How do I install this?

### Step 1: Install Node.js

Node.js is a free, open-source, cross-platform JavaScript runtime environment that lets developers create servers, web apps, command line tools. For this project, use Node.js's **pre-built installer**. It's a normal installer you double-click, with no commands to type.

1. Go to **[the download page](https://nodejs.org/en/download)**.
2. Make sure the version at the top is one marked **LTS** ("Long-Term Support", the stable one). It usually is pre-selected already.
3. **Skip the box of commands** at the top of the page. That's for a different install method.
4. Scroll down to **"Or get a prebuilt Node.js®"** and click the installer for your computer:
   - **Mac:** **macOS Installer (`.pkg`)**
   - **Windows:** **Windows Installer (`.msi`)**
5. Open the downloaded `.pkg` or `.msi` file and click through the installer, keeping all the default options. It installs **npm** too, which this project also needs.

> ✅ The page normally detects your computer automatically. If it picks the wrong system, change it in the dropdowns next to "Or get a prebuilt Node.js® for…".

> 💡Node Package Manager (`npm`) is the default package manager for Node.js and the world's largest software registry for JavaScript. It lets developers share, install, and manage reusable code packages or libraries in their projects

**To check it worked**, open a terminal (see the box below) and type the line below, then press **Enter**. You should see a version number like `v24.22.2`. If the first number is **20 or higher**, you're set.

```bash
node -v
```

> 💡 Boxes like the one above (marked `bash`) are commands you type into your terminal. Bash is the terminal program on Mac and Linux. On Windows you'll use PowerShell instead, but these commands are typed exactly the same way.

> #### 💡 How do I open a terminal?
> A terminal is a window where you type commands instead of clicking.
> - **Mac:** press `Cmd + Space`, type **Terminal**, press Enter.
> - **Windows:** press the Windows key, type **PowerShell**, press Enter.
> - **In VS Code:** use the menu **Terminal → New Terminal**. This is the easiest option, because it opens in the right folder automatically.

### Step 2: Download this project

**Option A, no tools needed:**

1. On this project's GitHub page, click the green **Code** button.
2. Click **Download ZIP**.
3. Unzip it somewhere easy to find, like your Documents folder.

**Option B, if you use Git:**

```bash
git clone https://github.com/baebushka/jcink-base-skin.git
```

### Step 3: Open the project folder in your code editor

In VS Code, choose **File → Open Folder…** and pick the project folder (the one containing `README.md`). Then open a terminal inside it: **Terminal → New Terminal**.

> If you use a separate terminal window instead, move into the project folder first. Type `cd` and a space, drag the folder onto the terminal window, then press Enter.

### Step 4: Start the preview

In the code editor (or IDE) terminal, type:

```bash
npm run dev
```

You should see:

```
Jcink preview: http://localhost:3000
Copy to Jcink: http://localhost:3000/__copy
```

`http://localhost:3000` is your copy of the Jcink site. 

`http://localhost:3000/__copy` is where you can see all your codes and export them (instead of navigating between pages).

### Step 5: Open it in your browser

Go to **http://localhost:3000**. You'll see a forum in Jcink's default style. 🎉

A small dark toolbar in the bottom-right corner lets you jump between pages, preview the board as a different member group, open the **Sample data forms** (Groups, Fields, Members and Forums) and the **Copy code** page, and see any errors. The [dev toolbar guide](documentation/dev-toolbar.md) explains each part.

> **Leave the terminal open in your IDE** while you work. That's the preview running. To stop it, click into the terminal and press `Ctrl + C`. To start it again later, repeat Step 4.

There's nothing else to install. This project doesn't download any extra packages.

---

## 4. Your first edit

Let's change the forum's main color to make sure everything works.

1. With the preview running, open **`skin/stylesheet.css`** in your editor.
2. Find this block (around line 421; `Cmd + F` / `Ctrl + F` and search for `.maintitle {`):
   ```css
   .maintitle {
   	background-color: #800000;
   ```
3. Change `#800000` to `#2b6cb0`.
4. Save the file (`Cmd + S` on Mac, `Ctrl + S` on Windows).
5. Look at your browser. The category title bars are now blue, and you didn't refresh. ✨

Every file in the `skin` folder works this way.

---

## 5. What every folder and file is for

```
jcink-base-skin/
├── skin/          ← YOUR SKIN. This is what goes into Jcink.
├── data/          ← Sample forum content and custom fields. Stays on your computer.
├── dev/           ← The engine that runs the preview. You usually don't touch this.
├── dist/          ← Created by "npm run build": importable skin files.
├── docs/          ← Pictures used in this guide.
├── documentation/ ← Step-by-step guides (for example, adding forums and posts).
├── package.json   ← Tells Node.js which commands exist (dev, build, copy).
├── .gitignore     ← Tells Git which files not to upload.
├── LICENSE        ← The MIT license: what others may do with this project.
├── changelog.md   ← A list of what changed in each version.
└── README.md      ← This guide.
```

### 🎨 `skin/`: your skin (this goes into Jcink)

Each file here matches **one box in your Jcink Admin CP**, under *Skins & Templates*. Edit these files, then copy them into those boxes.

| File | What it is | Where it goes in Jcink |
|---|---|---|
| `wrapper.html` | The **board wrapper**: the page layout around everything (logo, search bar, where the forum content sits). Uses tags like `<% BOARD %>` and `<% NAVIGATION %>`. | Board Wrappers |
| `stylesheet.css` | The **stylesheet** (CSS): all colors, fonts, sizes and spacing. | Style Sheets |
| `macros.json` | Your **macros**: little replacements Jcink swaps in, like buttons and icons. `<{A_REPLY}>` in your code becomes the "Add Reply" button. Starts as Jcink's default macro set. | Macros |
| `skin.json` | Your skin's **name** and your webpages' settings. The name is shared by the skin files and everything Jcink imports from them. Letters, numbers and spaces only, up to 24 characters. | – (just a setting) |
| `templates/` | Your **HTML templates**: one file per template (see below). | HTML Templates |
| `pages/` | Your own **webpages**, if you have any: one file per page (see below). | Webpage Maker |
| `files/images/` | A place for your own images while developing. They show at `/files/images/your-file.png` in the preview. Before going live, upload them somewhere public and use that link instead. | – |
| `files/fonts/` | The same for your own **fonts** (`.ttf`, `.otf`, `.woff` or `.woff2`), at `/files/fonts/your-font.ttf` (see below). | – |

> 💡**Using your own font:** put the file in `skin/files/fonts/`, then add this to `stylesheet.css` and use the name you gave it:
>
> ```css
> @font-face { font-family: "My Font"; src: url("/files/fonts/my-font.ttf"); }
>
> h1 { font-family: "My Font", sans-serif; }
> ```
>
> These addresses only exist in the preview. Before going live, upload the font to your board's File Manager and put its full link in `url("...")`.

> 💡**How to read `macros.json`:** each line is `"NAME": "what it turns into"`. For example:
> 
> ```json
> "A_REPLY": "<div class='button-large'>Add Reply</div>",
> ```
> 
> means "wherever `<{A_REPLY}>` appears, show an Add Reply button." Keep the quotes and the comma at the end of each line, except the last one.

#### 🧩 `skin/templates/`: one file per HTML template

| File | Jcink template name | What it controls |
|---|---|---|
| `cat_head.html` | Category List Header | The box around each category on the index (title bar and column headings). `<% FORUM_ROWS %>` is where the forums go. |
| `forum_row.html` | Forum Row | One forum in a category: its icon, name, description, counts and last post. |
| `redirect_row.html` | Redirect Row | A forum that links to another website. |
| `subf_head.html` | Subforum List Header | The box listing subforums at the top of a forum. |
| `topic_list_head.html` | Topic List Header | The box around a forum's topic list. `<% TOPIC_ROWS %>` is where topics go. |
| `topic_row.html` | Topic Row | One topic in a forum: title, starter, replies, views and last post. |
| `post_row.html` | Post Row | One post in a topic: the author, date, buttons and the post itself. |
| `mini_profile.html` | Mini Profile | The member info beside each post: avatar, group, post count and custom fields. |
| `board_stats.html` | Board Statistics | The "who's online" and statistics box at the bottom of the index. |
| `profile.html` | Main Profile | A member's full profile page. *(Jcink doesn't publish a default for this one, so this is a starter you can change freely.)* |
| `member_list_head.html` | Member List Header | The box around the member list. |
| `member_list_row.html` | Member List Row | One member in the member list. |

Inside templates you'll see **variables** like `<!-- |posts| -->`. Jcink replaces these with real information, such as the member's post count. The [Jcink HTML Templates Documentation](https://jcink.com/wiki/jfh-html-templates) lists every variable each template can use, and they all work here too.

Some variables only show in certain cases, as on Jcink. For example, `<!-- |quick_login| -->` only appears when you're logged out, so choose **Guests** in the toolbar's group dropdown to see it.

> **Tip:** If you add a variable or macro the preview doesn't know, a **⚠ number** appears in the bottom-right toolbar. Click it to see what's missing.

#### 📄 `skin/pages/`: your own webpages

Jcink's **Webpage Maker** lets you create extra pages, for example a guidebook, or a block of CSS you want to keep out of your stylesheet. To add one to your project, save it as an `.html` file in `skin/pages/`. The folder comes with an example, `webpage-test.html`, which you can edit or delete.

**The file's name is the page's include key**, which is how Jcink finds it. A file called `RULES.html` works in two ways:

| Use it as | How |
|---|---|
| **A page of its own** | Open or link to `index.php?act=Pages&kid=RULES` (or just `?act=Pages&kid=RULES`), the same link as on Jcink. It shows inside your wrapper, where `<% BOARD %>` is. |
| **A part of your wrapper** | Write `<% RULES %>` in `wrapper.html` where you want its code to go. |

- Include keys can be **up to 12 characters**. Stick to letters, numbers, `-` and `_`, and match capitals exactly: `act=Pages&kid=rules` won't open `RULES.html`. The preview tells you when only the capitals are wrong.
- Don't use the name of one of Jcink's own tags, like `BOARD` or `CSS`.
- Webpages can use the same variables as your wrapper, like `<!-- |name| -->`, and your macros.
- For CSS, put it inside `<style>` and `</style>`. For JavaScript, use `<script>` and `</script>`.

**Manage webpages**, near the top of the Copy page, lists them all and asks two things about each one. Both start as Yes:

| Question | If you turn it off |
|---|---|
| **Include in copy?** | Its code isn't listed on the Copy page. The page still works in the preview. |
| **Include in board wrappers?** | `<% NAME %>` doesn't work in your wrapper, and the toolbar warns you if your wrapper uses it. The page still opens at its own address. |

Your choices are saved in `skin/skin.json`.

To put them on your board, see [Adding your webpages](#adding-your-webpages).

### 🗂️ `data/`: sample content (stays on your computer)

This is the **pretend forum** the preview shows. None of it goes to Jcink. Change it to whatever helps you design. For example, add a long topic to test your post layout, or a member with no avatar.

| File | What's in it |
|---|---|
| `custom-fields.json` | Your board's **custom profile fields** (see [section 6](#6-custom-profile-fields)). |
| `members.json` | The sample **members**: names, groups, avatars, post counts and their custom field answers. |
| `groups.json` | The **member groups**: each group's number (`g_id`), name and your colours for it (see [the member groups guide](documentation/member-groups.md)). |
| `forums.json` | The **categories**, **forums**, **subforums**, **topics** and **posts**. |
| `messages.json` | The **personal messages** in each member's inbox. `to` and `from` are members' `id`s, and `body` is the message itself. |
| `store.json` | The **store's** welcome message, its **shop categories** and the **items** in them. |
| `board.json` | General **board info**: the board name, which member you're "logged in" as, the statistics numbers and sample **shoutbox** messages. |
| `images/` | Sample avatars used by the sample members. |

### ⚙️ `dev/`: the preview engine (you usually don't need to open this)

| File | What it does |
|---|---|
| `server.js` | Runs the preview website at `localhost:3000`, watches your files and refreshes the browser when you save. Also creates the **Copy to Jcink** page. |
| `dev-toolbar/` | The toolbar in the bottom-right corner of the preview: its HTML, CSS and JavaScript (see the [dev toolbar guide](documentation/dev-toolbar.md#8-changing-the-toolbar)). |
| `render.js` | Builds each page the way Jcink does: takes the sample data, fills in your templates, places the result in your wrapper, then swaps in your macros. |
| `skin.js` | Reads all the files in `skin/` and `data/`, and holds the list of template files. |
| `pieces.js` | Lists everything you paste into Jcink, and builds the importable XML skin files. |
| `build.js` | Runs when you type `npm run build`. Saves the XML files into `dist/`. |
| `copy.js` | Runs when you type `npm run copy`. Copies one piece of your skin to the clipboard. |
| `jcink/board-header.html` | What Jcink outputs for `<% BOARD HEADER %>` (the menu bar and "Logged in as" bar). Copied from a real Jcink board. |
| `jcink/shoutbox.html` | What Jcink outputs for `<% DSHOUTBOX %>` (the shoutbox). |
| `jcink/copyright.html` | What Jcink outputs for `<% COPYRIGHT %>` (the footer). |
| `jcink/fallback-macros.json` | Values Jcink uses for macros that a macro set doesn't include (for example the "Important Topics" heading). To change one, add the same name to `skin/macros.json` instead. |

> If you edit anything in `dev/` other than the `jcink` folder, stop the preview (`Ctrl + C`) and start it again (`npm run dev`) for the change to take effect.

---

## 6. Custom profile fields

Jcink lets members fill in extra profile fields, such as a face claim or an age. Each field has a number, and templates show it with a **template variable** like `<!-- |field_76| -->`.

> 📘 **The full guide:** [Custom profile fields](documentation/custom-profile-fields.md) covers every field type and setting, the Fields page, sample answers, and putting your fields on Jcink.

In short:

1. **Add your fields to `data/custom-fields.json`.** Paste your board's export from the Admin CP (it uses the same format), or use the **Fields page** (`localhost:3000/__fields`, or **Sample data forms → Fields** in the toolbar), which has a form like the Admin CP's and writes the file for you.
2. **Give your sample members answers** in `data/members.json`, under `"fields"`, for example `"field_76": "English\nSpanish"`.
3. **Use the field in your templates**, for example `<div class="postbit">Languages: <!-- |field_76| --></div>`. Every post in the preview shows each member's answer.

> ⚠️ **On Jcink itself**, you also have to switch on *"Enable use of Custom Profile Field variables in templates?"* in your Admin CP, or fields won't appear in templates.

---

## 7. Changing the sample forum content

> 📘 **New to this?** [Adding categories, forums, topics and posts](documentation/adding-forum-content.md) walks through it step by step, with blocks you can copy.

> 🗂️ **Prefer a form?** The **Forums page** (`localhost:3000/__forums`, or **Sample data forms → Forums** in the toolbar) lets you add, edit, reorder and delete categories, forums, topics and replies without touching the JSON. It writes `data/forums.json` for you.

All of these files use a format called **JSON**. A few rules to keep in mind:

- Text goes in **double quotes**: `"name": "Jane Doe"`.
- Numbers don't need quotes: `"posts": 12`.
- Items in a list are separated by **commas**, but there's **no comma after the last one**.
- Lists use `[ ]`, groups of settings use `{ }`.

If you make a mistake, the preview shows a red error message naming the file and position, and nothing breaks for good. Fix the typo, save, and it comes back.

**Examples:**

- **Rename the board:** in `data/board.json`, change `"board_name"`.
- **Preview as a different member:** in `data/board.json`, change `"viewer"` to that member's `id`.
- **Optional sample settings:** add any of these to fill in more variables. Leave them out if you don't need them.

  | File | Setting | Example | Fills in |
  |---|---|---|---|
  | `members.json` | `photo` | `"/data-images/avatar-1.svg"` | `photo`, `photo_url`, `photo_macro` |
  | `members.json` | `awards`, `inventory` | `[1, 3]` (item ids from `store.json`) | `awards`, `awards_total`, `member_inventory` |
  | `members.json` | `reputation` | `5` | `reputation`, `rep` |
  | `members.json` | `warn` | `2` (0 to 5) | `warn_text`, `warn_img` |
  | `members.json` | `banked` | `300` | The store totals in Board Statistics |
  | `members.json` | `name_prefix`, `name_suffix` | `"★ "` | The store-bought name prefix and suffix in the Mini Profile |
  | `members.json` | `email` | `"me@example.com"` | `email` in the wrapper |
  | `forums.json` (forum) | `moderators` | `[1]` (member ids) | `moderators`, and `is_mod` in the wrapper |
  | `forums.json` (forum) | `viewing` | `2` | `viewing`, `forum_active` |
  | `forums.json` (topic or post) | `icon` | `3` | `posticon` |
  | `forums.json` (post) | `attachment` | `"<img src='…'>"` | `attachments` |
  | `board.json` (`stats`) | `events`, `events_limit` | `"Winter Festival"`, `7` | `events`, `events_limit` |
  | `groups.json` | Any permission from the wrapper guide | `"g_use_pm": 0` | The variable with the same name |
- **Add a member:** in `data/members.json`, copy a whole `{ … }` member block, paste it after the last one (add a comma between them), and give it a new `id`.
- **Add a topic:** in `data/forums.json`, copy a topic block inside a forum's `"topics"` list and change its `id`, title and posts. Each post's `"author"` is a member's `id`.
- **Add a forum that links to another site:** give the forum a `"redirect_url"` (see the "Discord" forum in the sample).
- **Pin a topic:** set `"type": "pinned"`. **Mark one as hot:** add `"hot": true`.

> Topics in a forum should be listed **most recently active first**. The preview uses the first one as the forum's "last post".

---

## 8. Putting your skin on Jcink

There are three ways. Pick whichever is easiest for you.

### Option 1: The Copy page (easiest)

1. With the preview running, click **Copy code** in the toolbar, or go to **http://localhost:3000/__copy**.
2. Each box is labelled with where it goes in your Admin CP, for example *Skins & Templates → HTML Templates → Post Row*.
3. Click **Copy**, open that spot in your Admin CP, select everything in the box, paste, and save.

[Your webpages](#adding-your-webpages) and macros are listed at the bottom, each with its own Copy button.

### Option 2: Import a skin file

First, **name your skin**: type a name at the top of the Copy page and click **Save name**, or change `"name"` in `skin/skin.json`. The XML files and everything Jcink imports from them share this one name. It can only use letters (capitals are kept), the numbers 0-9 and spaces, up to 24 characters (spaces count).

In the terminal (open a second one if the preview is running in the first), type:

```bash
npm run build
```

This creates two files in the `dist/` folder:

| File | What's in it | Where to import it |
|---|---|---|
| `YourName-skin.xml` | Your **whole skin**: stylesheet, wrapper, macros and HTML templates, in the same layout as Jcink's own skin export. | *Admin CP → Skins & Templates → Manage Skin Sets* → upload box at the bottom |
| `YourName-templates.xml` | Only your **HTML templates**, including Main Profile and Member List. | *Admin CP → Skins & Templates → HTML Templates* → upload box |

> **Tip:** the first time, import as a new skin set marked *Hide from Members* so you can check it before switching your board over.

### Option 3: Copy from the terminal

```bash
npm run copy -- post_row
```

This puts the Post Row template on your clipboard, ready to paste. Type `npm run copy` on its own to see every name you can use (`wrapper`, `stylesheet`, `mini_profile`). Your webpages start with `page-`, like `page-RULES`.

### Adding your webpages

Jcink's skin files don't include webpages, so add each one by hand:

1. In your Admin CP, go to *Skins & Templates → Webpage Maker*. The first time, set **Turn webpages online?** to Yes. If your wrapper uses any of them, set **Enable Include Keys for Board Wrappers?** to Yes too. Save the settings.
2. Create a new webpage. Give it a title, and type the **include key** shown on the Copy page.
3. Set **Allow key use in Board Wrappers?** to the answer shown on the Copy page.
4. On the Copy page, scroll down to **Webpages**, click **Copy**, paste the code into **Content**, and save.

---

## 9. Which Jcink pages are covered

### Pages the preview builds

Use the toolbar, or type these addresses into your browser. They're the same addresses Jcink uses, so links inside your templates work in the preview too.

| Page | Address | Built from these templates |
|---|---|---|
| **Board index** | `localhost:3000` | Category List Header, Forum Row, Redirect Row, Board Statistics |
| **Single category** | `localhost:3000/index.php?c=1` | Same as the board index |
| **Forum** (its topic list) | `localhost:3000/index.php?showforum=1` | Subforum List Header and Forum Row (when it has subforums), Topic List Header, Topic Row, plus the New Topic / New Poll buttons |
| **Subforum** | `localhost:3000/index.php?showforum=5` | Same as a forum |
| **Topic** | `localhost:3000/index.php?showtopic=1` | Post Row and Mini Profile, plus the Add Reply / New Poll / New Topic buttons* |
| **Profile** | `localhost:3000/index.php?showuser=1` | Main Profile |
| **Member list** | `localhost:3000/index.php?act=Members` | Member List Header, Member List Row |
| **Your own webpages** | `localhost:3000/index.php?act=Pages&kid=NAME` | `skin/pages/NAME.html` |
| **Guest view** of any page above | add `&guest=1` (or `?guest=1` on the index) | Shows "Welcome Guest ( Log In \| Register )" instead of the logged-in links |

Change the number in an address to see a different forum, topic or member.

\* The "Track this topic / Email / Print" bar and the "users reading this topic" strip on topic pages aren't templates. They're a close copy of what Jcink adds itself.

### Parts on every page

| Part | Wrapper tag | Where it comes from |
|---|---|---|
| Logo bar, menu and "Logged in as" bar | `<% BOARD HEADER %>` | Copied from a real Jcink board (`dev/jcink/board-header.html`) |
| Breadcrumbs ("Board → Forum → Topic") | `<% NAVIGATION %>` | Built for each page, using your `F_NAV` and `F_NAV_SEP` macros |
| Shoutbox | `<% DSHOUTBOX %>` | Copied from a real Jcink board, with the sample shouts from `data/board.json` |
| Your forum content | `<% BOARD %>` | The pages in the table above |
| Skin selector | `<% SKIN_SELECTOR %>` | A dropdown with your skin's name |
| Footer | `<% COPYRIGHT %>` | Copied from a real Jcink board (`dev/jcink/copyright.html`) |
| Page title | `<% TITLE %>` | The board name, plus the forum, topic or member name |
| Inline PMs and affiliates | `<% PM %>`, `<% AFFS %>` | Show nothing, like a board without those features turned on |

### Pages Jcink builds itself

Jcink has no HTML Template for these, so the preview uses the HTML a real board outputs, kept in `dev/jcink/pages/`. Your wrapper, stylesheet and macros style them, exactly like on Jcink. Names, forums, topics and custom profile fields come from your sample data.

**`localhost:3000/__pages`** (**All pages** in the toolbar) links to every one:

| Area | Pages |
|---|---|
| **Posting** | New topic, new poll, reply, edit post |
| **Topic tools** | Report a post, email this topic, printable version |
| **Search** | Search form, "Please stand by" screen, results, View New Posts, active topics |
| **Calendar** | Any month, add an event |
| **User CP** | My Controls, alerts, and every settings page |
| **Personal messages** | Inbox, reading and replying to a message, sent, compose, saved, tracker, folders, archive, empty folders |
| **Board pages** | Who's online, moderating team, top posters, Shoutbox and its rules, help, board rules, privacy policy |
| **Guests** | Log in, register, lost password and its new password form, resend validation email, board message, board offline |
| **Mod CP** | Home, queue, reported posts, logs, prune, members, warnings, IP tools, validation |
| **Store** | Store home, bank, inventory, shop, and the other store pages |
| **Pop-ups** | Who posted, My friends, smilies and BB Code help |

Forms on these pages don't save anything. Most lists (sent items, moderator logs) are shown empty, because they were empty on the board they were copied from. The inbox lists the messages in `data/messages.json`. Alerts are filled in from your sample topics: the newest post by someone else in each one, unread if its date starts with "Today". View New Posts lists the topics marked `"new_posts": true` in `data/forums.json`.

### Pages the preview doesn't build (yet)

- **Lists** with sent items, events or search results of more than one kind
- **The registration form** after agreeing to the terms
- **Awards**
- **Mobile version**

Any other `?act=` address shows a "This page isn't simulated locally" box. **Want one added?** Open that page on a Jcink board, choose *View Page Source* in your browser, and share the source in an issue on this project's GitHub page. Remove your email address, IP addresses and any `auth_key` values first.

**For coders:** wrapper input variables work too. Visiting `?display=contest` sets `<!-- |input_display| -->` to `contest`.

---

## 10. Troubleshooting

**"command not found: npm" or "npm is not recognized"**
Node.js isn't installed, or the terminal was open during installation. Close the terminal, open a new one, and try again. If it still fails, reinstall Node.js (Step 1).

**"address already in use :::3000" / EADDRINUSE**
The preview is already running in another terminal window. Use that one, or close it first. To run a second copy, use a different number: on Mac/Linux type `PORT=3001 npm run dev`, then open `localhost:3001`.

**"Cannot find module" or "ENOENT … package.json"**
The terminal isn't in the project folder. See Step 3.

**A red error page about a `.json` file**
There's a typo in that file, usually a missing or extra comma, or a missing quote. The message gives the line and column. See [section 7](#7-changing-the-sample-forum-content) for the rules.

**My change doesn't show up**
- Make sure you **saved** the file.
- If you edited a file in `dev/` (other than `dev/jcink/`), restart the preview.
- Make sure you're editing the files in *this* folder, not a copy somewhere else.

**Something shows as red `<{SOMETHING}>`**
That macro isn't in `skin/macros.json`. Add it, or check the spelling.

**`npm run copy` says it couldn't reach the clipboard (Linux)**
Install `xclip`, or just use the Copy page instead.

**It looks a little different on my real board**
The preview copies Jcink as closely as possible, but forms don't save and a few pages aren't simulated (see section 9). The Jcink-generated parts in `dev/jcink/` came from one particular board, so check the final result on a hidden skin.

---

## 11. Glossary

| Word | Meaning |
|---|---|
| **Admin CP / ACP** | Your Jcink forum's Admin Control Panel. |
| **Skin** | The complete look of a forum: wrapper, stylesheet, macros and templates together. |
| **Board wrapper** | The HTML layout that surrounds every page. |
| **Stylesheet / CSS** | The rules for colors, fonts, sizes and spacing. |
| **HTML template** | A piece of HTML Jcink repeats for each forum, topic, post and so on. |
| **Variable** | A placeholder like `<!-- \|name\| -->` that Jcink fills in with real information. |
| **Core tag** | A placeholder like `<% BOARD %>` that marks where a big chunk of Jcink's content goes. |
| **Macro** | A shortcut like `<{A_REPLY}>` that Jcink replaces with a button, icon or bit of text. |
| **Custom profile field** | An extra field members fill in on their profile, shown with `<!-- \|field_1\| -->`. |
| **JSON** | The simple text format the `data/` files and `macros.json` use. |
| **Terminal** | A window where you type commands. |
| **localhost** | An address meaning "this computer". Only you can see `localhost:3000`. |
| **Member group** | A group members belong to, such as Members or Admin. Its number is shown with `<!-- \|g_id\| -->`. |

---

## 12. Development features

Extra tools that make designing easier. They only exist in the preview and are never copied to Jcink. Each one has a full guide in the `documentation/` folder.

| Feature | What it does | Guide |
|---|---|---|
| 🧰 **Dev toolbar** | The bar in the bottom-right corner of the preview: jump between pages, preview a member group, open the sample data forms and the Copy page, and see errors. The guide has a quick-access table of every form. | [Dev toolbar](documentation/dev-toolbar.md) |
| 👥 **Member groups** | Keep your board's groups and their colours in `data/groups.json`, see them all on the Groups page (`localhost:3000/__groups`), and preview the board as any group from the toolbar's **Group** dropdown. | [Member groups](documentation/member-groups.md) |
| 🗂️ **Forums page** | Add, edit, reorder and delete categories, forums, subforums, topics and replies at `localhost:3000/__forums`. It writes `data/forums.json` for you and checks IDs and authors as you go. | [Adding forum content](documentation/adding-forum-content.md#0-the-easy-way-the-forums-page) |
| 🏷️ **Fields page** | Add, edit and delete custom profile fields with an Admin CP-style form at `localhost:3000/__fields`. It writes `data/custom-fields.json` for you. | [Custom profile fields](documentation/custom-profile-fields.md#4-what-is-the-fields-page) |
| 🧑‍🤝‍🧑 **Members page** | Add, edit and delete sample members and their subaccounts at `localhost:3000/__members`, with an answer box for every custom profile field. It writes `data/members.json` for you. | [Custom profile fields](documentation/custom-profile-fields.md#6-how-do-i-give-sample-members-answers) |

---

## Useful links

- [Jcink skinning documentation](https://jcink.com/wiki/jfb-skinning)
- [Board wrapper variables (including custom fields)](https://jcink.com/wiki/jfb-skinning-board-wrappers-advanced)
- [HTML template variables](https://jcink.com/wiki/jfh-html-templates)
- [Macros list](https://jcink.com/wiki/jfb-skinning-macros)

## License

[MIT](LICENSE): you're free to use, change and share this project, including in your own skins. Just keep the license file.

*This project isn't affiliated with Jcink. The default stylesheet, wrapper, macros and templates are Jcink's own defaults, included so the preview matches a fresh board.*
