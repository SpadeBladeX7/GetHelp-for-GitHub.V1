# Get Help for GitHub

A Chrome extension that turns a GitHub project page into a simple download menu.

Press **Show downloads** on a project page. Then pick your system, the kind of computer, and the version. Each file says what it is, what to do after downloading it, its size and how many people downloaded it.

It never guesses your system. You pick it every time. It's dark purple, with a light version one press away.

## What's new

**0.1.3:** A Plain English switch at the top, so you can flip it on and off without removing your key.

**0.1.2:** White and light gray writing on a darker purple, because the old writing looked cream.

**0.1.1:** The version list stays open after one press, because it kept snapping shut.

[See every version, what changed and why](WHATS-NEW.md)

## Install it

1. On this page, press the green **Code** button, then **Download ZIP**.
2. Find the ZIP on your computer, right-click it and choose **Extract Here** (Linux), or **Extract All** (Windows). On a Mac, double-click it.
3. In Chrome, open `chrome://extensions` and turn on **Developer mode** (top right).
4. Press **Load unpacked**. Open the folder you extracted, called `GetHelp-main`, and choose the folder inside it called **INSTALL-THIS-FOLDER**.
5. Open any project on github.com and press **Show downloads**.

If Chrome says the manifest file is missing, you picked the wrong folder. Choose the one called **INSTALL-THIS-FOLDER**, not the one around it.

Keep the folder after installing. Chrome runs Get Help from it, so Get Help stops working if you delete it.

**To get a newer version:** press **Remove** on the Get Help card at `chrome://extensions`, delete the old folder, then do these steps again. If you saved a Groq key, you'll need to paste it in again.

It needs Chrome 116 or newer on a computer or Chromebook. A school or work Chromebook may block Developer mode. Chrome on iPhone can't use extensions.

Each file also lists what it's made for, what it should work on, what it may work on and what it won't. For Linux there is a list of well-known systems, with a search link when the author has no file for one. These lists come from the file's type and name, so they are good guesses, not promises. They live in `INSTALL-THIS-FOLDER/works.js`, and need a new line when a new Ubuntu or Mint comes out.

## Plain-English mode (optional, free)

The panel has a box for a free Groq key, with steps for getting one. With a key saved, Groq's AI rewrites the summary, the changes and the known problems in simple words. Every project opens in the author's own words. Flip the **Plain English** switch at the top to see the simple version. Your key stays saved. The key stays in that browser and is only sent to Groq. Groq is sent the project's public text.

Without a key you see the author's own words, tidied up. File types and download links never come from the AI.

If Groq retires a model, change the `MODELS` line in `INSTALL-THIS-FOLDER/ai.js`.

## Use it from a script or an AI assistant (optional)

`tool/get-help.js` gives the same answers as a few short lines of text, so another program doesn't have to read whole GitHub pages. It needs Node 18 or newer.

```
node tool/get-help.js obsproject/obs-studio                 # what it is, and which systems it has files for
node tool/get-help.js obsproject/obs-studio --for linux     # the best files, links and what changed
```

Add `--chip`, `--version` or `--json` to narrow it down. It only prints links and never downloads anything.

## Limits

- GitHub allows 60 free lookups an hour. Opening a new project uses 3, and answers are kept for an hour.
- It shows the newest 30 versions.
- Files are sorted by their names, so an oddly named file can land in the wrong place.
- It only works on public projects.

## Test it

- `node test/check.js` loads the real extension in Chromium and goes through every menu choice on fifteen saved projects. It needs Playwright. GitHub and Groq are replaced by saved answers.
- `node test/live.js` does the same on the real GitHub. It runs three rounds of 21 projects: the same 6 messy ones each time, plus 15 different ones. `test/answers.js` holds the right first files for most of them, written by hand. The "Live test" workflow runs it on GitHub's computers: open the Actions tab, pick "Live test" and press "Run workflow".
- `node test/sorting.js` checks which file each project's menus put first. It needs only Node.
- `test/index.html` is the try-it page. Publish it beside `test/pages.js`, `panel.css`, `works.js`, `sort.js`, `ai.js` and `panel.js`.
- `test/make-pages.js` rebuilds the saved projects.
