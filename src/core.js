const fs = require("fs");
const os = require("os");
const path = require("path");

const PATCH_VERSION = "codex-rtl-hebrew@0.7.0";
const KNOWN_NATIVE_GOOD_EXTENSIONS = new Set([
  "openai.chatgpt-26.5422.30944-darwin-x64",
]);
const CSS_START = `/* ${PATCH_VERSION} css start */`;
const CSS_END = `/* ${PATCH_VERSION} css end */`;
const JS_START = `/* ${PATCH_VERSION} js start */`;
const JS_END = `/* ${PATCH_VERSION} js end */`;
const LEGACY_PATCH_VERSIONS = [
  "codex-rtl-hebrew@0.5.0",
  "codex-rtl-hebrew@0.4.0",
  "codex-rtl-hebrew@0.3.0",
  "codex-rtl-hebrew@0.2.0",
  "codex-rtl-hebrew@0.1.0",
];

function applyPatch() {
  const target = findCodexTarget();
  patchIndexHtml(target.indexHtml);
  patchMainScript(target.mainScript);
  return target;
}

function restorePatch() {
  const target = findCodexTarget();
  restoreFile(target.indexHtml);
  restoreFile(target.mainScript);
  return target;
}

function getPatchStatus() {
  const target = findCodexTarget();
  const html = fs.readFileSync(target.indexHtml, "utf8");
  const js = fs.readFileSync(target.mainScript, "utf8");
  const extensionName = path.basename(target.extensionDir);
  return {
    target,
    patched: html.includes(CSS_START) && js.includes(JS_START),
    preferredMode: KNOWN_NATIVE_GOOD_EXTENSIONS.has(extensionName) ? "native" : "patch",
  };
}

function findCodexTarget() {
  const extensionsDir = path.join(os.homedir(), ".vscode", "extensions");
  if (!fs.existsSync(extensionsDir)) {
    throw new Error(`VS Code extensions directory was not found: ${extensionsDir}`);
  }

  const candidates = fs
    .readdirSync(extensionsDir, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        /^(openai\.chatgpt-|openai\.codex-)/.test(entry.name),
    )
    .map((entry) => path.join(extensionsDir, entry.name))
    .filter((dir) => fs.existsSync(path.join(dir, "webview", "index.html")))
    .sort(compareCodexExtensionDirs)
    .reverse();

  if (candidates.length === 0) {
    throw new Error("OpenAI Codex extension was not found. Install 'Codex - OpenAI's coding agent' first.");
  }

  const extensionDir = candidates[0];
  const indexHtml = path.join(extensionDir, "webview", "index.html");
  const mainScript = findMainScript(indexHtml, extensionDir);

  return { extensionDir, indexHtml, mainScript };
}

function compareCodexExtensionDirs(a, b) {
  return getVersionParts(path.basename(a)).localeCompare(
    getVersionParts(path.basename(b)),
    undefined,
    { numeric: true, sensitivity: "base" },
  );
}

function getVersionParts(name) {
  return name
    .replace(/^openai\.(chatgpt|codex)-/, "")
    .replace(/-[^-]+-[^-]+$/, "");
}

function findMainScript(indexHtml, extensionDir) {
  const html = fs.readFileSync(indexHtml, "utf8");
  const match = html.match(/<script\s+type="module"[^>]+src="\.\/([^"]*assets\/index-[^"]+\.js)"/);
  if (!match) {
    throw new Error("Could not find Codex webview main script in index.html.");
  }

  const mainScript = path.join(extensionDir, "webview", match[1]);
  if (!fs.existsSync(mainScript)) {
    throw new Error(`Codex webview main script was not found: ${mainScript}`);
  }

  return mainScript;
}

function patchIndexHtml(indexHtml) {
  let html = fs.readFileSync(indexHtml, "utf8");
  html = removeAllMarkedBlocks(html, "css");
  backupFile(indexHtml);

  const css = `
    ${CSS_START}
    <style>
      [data-codex-rtl-hebrew="true"] {
        direction: rtl !important;
        text-align: right !important;
        unicode-bidi: isolate !important;
      }

      [data-codex-rtl-hebrew-container="true"] {
        direction: rtl !important;
        text-align: right !important;
        unicode-bidi: isolate !important;
      }

      [data-codex-rtl-hebrew="true"] p,
      [data-codex-rtl-hebrew="true"] li,
      [data-codex-rtl-hebrew="true"] ol,
      [data-codex-rtl-hebrew="true"] ul,
      [data-codex-rtl-hebrew="true"] blockquote,
      [data-codex-rtl-hebrew="true"] h1,
      [data-codex-rtl-hebrew="true"] h2,
      [data-codex-rtl-hebrew="true"] h3,
      [data-codex-rtl-hebrew="true"] h4,
      [data-codex-rtl-hebrew="true"] h5,
      [data-codex-rtl-hebrew="true"] h6,
      [data-codex-rtl-hebrew="true"] td,
      [data-codex-rtl-hebrew="true"] th,
      [data-codex-rtl-hebrew="true"] div,
      [data-codex-rtl-hebrew="true"] span,
      [data-codex-rtl-hebrew-container="true"] p,
      [data-codex-rtl-hebrew-container="true"] li,
      [data-codex-rtl-hebrew-container="true"] ol,
      [data-codex-rtl-hebrew-container="true"] ul,
      [data-codex-rtl-hebrew-container="true"] blockquote,
      [data-codex-rtl-hebrew-container="true"] h1,
      [data-codex-rtl-hebrew-container="true"] h2,
      [data-codex-rtl-hebrew-container="true"] h3,
      [data-codex-rtl-hebrew-container="true"] h4,
      [data-codex-rtl-hebrew-container="true"] h5,
      [data-codex-rtl-hebrew-container="true"] h6,
      [data-codex-rtl-hebrew-container="true"] td,
      [data-codex-rtl-hebrew-container="true"] th,
      [data-codex-rtl-hebrew-container="true"] div,
      [data-codex-rtl-hebrew-container="true"] span {
        text-align: right !important;
      }

      [data-codex-rtl-hebrew-container="true"] > [class*="content"],
      [data-codex-rtl-hebrew-container="true"] > [class*="Content"],
      [data-codex-rtl-hebrew-container="true"] > [class*="markdown"],
      [data-codex-rtl-hebrew-container="true"] > [class*="Markdown"],
      [data-codex-rtl-hebrew-container="true"] > [class*="prose"],
      [data-codex-rtl-hebrew-container="true"] > [class*="Prose"],
      [data-codex-rtl-hebrew-container="true"] [data-codex-rtl-hebrew="true"] {
        margin-left: auto !important;
        margin-right: 0 !important;
      }

      [data-codex-rtl-hebrew="true"] li,
      [data-codex-rtl-hebrew-container="true"] li {
        list-style-position: inside !important;
      }

      [data-codex-rtl-hebrew="true"] :not(pre):not(code):not(kbd):not(samp),
      [data-codex-rtl-hebrew-container="true"] :not(pre):not(code):not(kbd):not(samp) {
        unicode-bidi: plaintext !important;
      }

      [data-codex-rtl-hebrew="true"] code,
      [data-codex-rtl-hebrew="true"] pre,
      [data-codex-rtl-hebrew="true"] kbd,
      [data-codex-rtl-hebrew="true"] samp,
      [data-codex-rtl-hebrew-container="true"] code,
      [data-codex-rtl-hebrew-container="true"] pre,
      [data-codex-rtl-hebrew-container="true"] kbd,
      [data-codex-rtl-hebrew-container="true"] samp {
        direction: ltr !important;
        text-align: left !important;
      }

      [data-codex-rtl-hebrew-code="true"],
      pre,
      code,
      kbd,
      samp,
      .monaco-editor,
      .cm-editor,
      [class*="code"],
      [class*="Code"],
      [class*="diff"],
      [class*="Diff"] {
        direction: ltr !important;
        text-align: left !important;
        unicode-bidi: isolate !important;
      }

      textarea[data-codex-rtl-hebrew="true"],
      input[data-codex-rtl-hebrew="true"],
      [contenteditable="true"][data-codex-rtl-hebrew="true"] {
        direction: rtl !important;
        text-align: right !important;
        unicode-bidi: plaintext !important;
      }
    </style>
    ${CSS_END}
`;

  if (!html.includes("</head>")) {
    throw new Error("Could not patch Codex index.html because </head> was not found.");
  }

  html = html.replace("</head>", `${css}</head>`);
  fs.writeFileSync(indexHtml, html, "utf8");
}

function patchMainScript(mainScript) {
  let js = fs.readFileSync(mainScript, "utf8");
  js = removeAllMarkedBlocks(js, "js");
  backupFile(mainScript);
  fs.writeFileSync(mainScript, `${js}\n${runtimePatch()}\n`, "utf8");
}

function runtimePatch() {
  return `${JS_START}
(() => {
  const rtlPattern = /[\\u0590-\\u05ff\\u0600-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff\\ufb1d-\\ufdff\\ufe70-\\ufeff]/;
  const hebrewPattern = /[\\u0590-\\u05ff\\ufb1d-\\ufb4f]/;
  const arabicPattern = /[\\u0600-\\u06ff\\u0750-\\u077f\\u08a0-\\u08ff\\ufd50-\\ufdff\\ufe70-\\ufeff]/;
  const unicodeLetterPattern = /\p{L}/u;
  const rlm = "\u200F";
  const codeSelector = [
    "pre",
    "code",
    "kbd",
    "samp",
    ".monaco-editor",
    ".cm-editor",
    "[class*='code']",
    "[class*='Code']",
    "[class*='diff']",
    "[class*='Diff']"
  ].join(",");
  const textSelector = [
    "p",
    "li",
    "ol",
    "ul",
    "blockquote",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "span",
    "div",
    "button",
    "article",
    "section",
    "main",
    "td",
    "th",
    "input",
    "textarea",
    "[role='textbox']",
    "[contenteditable='true']",
    ".text-size-chat",
    "[data-testid*='message']",
    "[data-testid*='conversation']",
    "[data-testid*='turn']",
    "[data-message-author-role]",
    "[data-content-search-unit-key]"
  ].join(",");
  const blockTargetSelector = [
    "p",
    "li",
    "ol",
    "ul",
    "blockquote",
    "div",
    "span",
    "article",
    "section",
    "main",
    "td",
    "th",
    "button",
    "[role='textbox']",
    "[contenteditable='true']",
    "[data-testid*='message']",
    "[data-testid*='conversation']",
    "[data-testid*='turn']",
    "[data-message-author-role]"
  ].join(",");
  const rtlContainerSelector = [
    "[data-message-author-role]",
    "[data-content-search-unit-key]",
    "[data-testid*='conversation']",
    "[data-testid*='message']",
    "[data-testid*='turn']",
    "[role='article']",
    "[role='listitem']",
    "[class*='message']",
    "[class*='Message']",
    "[class*='bubble']",
    "[class*='Bubble']",
    "[class*='turn']",
    "[class*='Turn']",
    "[class*='conversation']",
    "[class*='Conversation']",
    "[class*='markdown']",
    "[class*='Markdown']",
    "[class*='prose']",
    "[class*='Prose']",
    "[class*='response']",
    "[class*='Response']"
  ].join(",");

  const getText = (element) => {
    if (element instanceof HTMLTextAreaElement || element instanceof HTMLInputElement) {
      return element.value || "";
    }
    return element.innerText || element.textContent || "";
  };

  const firstStrongIsRtl = (text) => {
    for (const char of text.trim()) {
      if (rtlPattern.test(char)) return true;
      if (unicodeLetterPattern.test(char)) return false;
    }
    return false;
  };

  const mostlyRtl = (text) => {
    let rtlCount = 0;
    let ltrCount = 0;
    for (const char of text) {
      if (rtlPattern.test(char)) {
        rtlCount += 1;
      } else if (unicodeLetterPattern.test(char)) {
        ltrCount += 1;
      }
    }

    const totalLetters = rtlCount + ltrCount;
    return totalLetters > 0 && rtlCount / totalLetters >= 0.3;
  };

  const detectLang = (text) => {
    if (hebrewPattern.test(text)) return "he";
    if (arabicPattern.test(text)) return "ar";
    return "";
  };

  const shouldAlignRtl = (text) => {
    if (!rtlPattern.test(text)) return false;
    return firstStrongIsRtl(text) || mostlyRtl(text);
  };

  const injectRlm = (element) => {
    if (!(element instanceof HTMLElement)) return;
    if (!["P", "LI", "BLOCKQUOTE", "H1", "H2", "H3", "H4", "H5", "H6", "DIV", "SPAN"].includes(element.tagName)) {
      return;
    }

    const first = element.firstChild;
    if (first && first.nodeType === Node.TEXT_NODE && first.textContent.startsWith(rlm)) {
      return;
    }

    element.insertBefore(document.createTextNode(rlm), first);
  };

  const shouldSkip = (element) => {
    if (!(element instanceof HTMLElement)) return true;
    if (element.matches(codeSelector) || element.closest(codeSelector)) return true;
    return false;
  };

  const clearManagedElement = (element, container = false) => {
    if (!(element instanceof HTMLElement)) return;
    if (element.firstChild && element.firstChild.nodeType === Node.TEXT_NODE && element.firstChild.textContent.startsWith(rlm)) {
      element.firstChild.textContent = element.firstChild.textContent.slice(1);
      if (element.firstChild.textContent.length === 0) {
        element.removeChild(element.firstChild);
      }
    }
    element.removeAttribute("dir");
    element.removeAttribute("lang");
    element.style.textAlign = "";
    element.style.unicodeBidi = "";
    if (container) {
      delete element.dataset.codexRtlHebrewContainer;
      return;
    }
    delete element.dataset.codexRtlHebrew;
  };

  const findTargetElement = (node) => {
    let current = node instanceof HTMLElement ? node : node.parentElement;
    while (current instanceof HTMLElement) {
      if (shouldSkip(current)) return null;
      if (current.matches(blockTargetSelector)) return current;
      current = current.parentElement;
    }
    return null;
  };

  const markContainer = (element, text) => {
    const container = element.closest(rtlContainerSelector);
    if (!(container instanceof HTMLElement) || shouldSkip(container)) return;
    container.setAttribute("dir", "rtl");
    container.style.textAlign = "right";
    container.style.unicodeBidi = "isolate";
    const lang = detectLang(text);
    if (lang) {
      container.setAttribute("lang", lang);
    }
    container.dataset.codexRtlHebrewContainer = "true";
  };

  const markElement = (element) => {
    if (shouldSkip(element)) return;
    const text = getText(element).trim();
    if (!text || !rtlPattern.test(text)) {
      clearManagedElement(element);
      return;
    }

    if (shouldAlignRtl(text)) {
      const lang = detectLang(text);
      element.setAttribute("dir", "rtl");
      if (lang) {
        element.setAttribute("lang", lang);
      }
      element.style.textAlign = "right";
      element.style.unicodeBidi = "isolate";
      element.dataset.codexRtlHebrew = "true";
      injectRlm(element);
      markContainer(element, text);
    } else {
      element.setAttribute("dir", "auto");
      element.style.textAlign = "";
      element.style.unicodeBidi = "plaintext";
    }
  };

  let scheduled = false;
  const scan = () => {
    scheduled = false;
    document.querySelectorAll("[data-codex-rtl-hebrew='true']").forEach((element) => {
      clearManagedElement(element);
    });
    document.querySelectorAll("[data-codex-rtl-hebrew-container='true']").forEach((element) => {
      clearManagedElement(element, true);
    });
    document.querySelectorAll(codeSelector).forEach((element) => {
      if (element instanceof HTMLElement) {
        element.dataset.codexRtlHebrewCode = "true";
      }
    });

    const candidates = new Set();
    document.querySelectorAll(textSelector).forEach((element) => {
      if (element instanceof HTMLElement) {
        candidates.add(element);
      }
    });

    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const text = node.textContent || "";
      if (rtlPattern.test(text)) {
        const target = findTargetElement(node);
        if (target) {
          candidates.add(target);
        }
      }
      node = walker.nextNode();
    }

    candidates.forEach(markElement);
  };

  const scheduleScan = () => {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(scan);
  };

  new MutationObserver(scheduleScan).observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["value", "aria-label"],
  });

  document.addEventListener("input", scheduleScan, true);
  window.addEventListener("load", scheduleScan, { once: true });
  scheduleScan();
})();
${JS_END}`;
}

function removeMarkedBlock(text, start, end) {
  const startIndex = text.indexOf(start);
  if (startIndex === -1) return text;

  const endIndex = text.indexOf(end, startIndex);
  if (endIndex === -1) {
    throw new Error(`Found ${start} without ${end}. Restore the file or remove the partial patch manually.`);
  }

  return text.slice(0, startIndex) + text.slice(endIndex + end.length);
}

function removeAllMarkedBlocks(text, kind) {
  const versions = [PATCH_VERSION, ...LEGACY_PATCH_VERSIONS];
  return versions.reduce((current, version) => {
    return removeMarkedBlock(
      current,
      `/* ${version} ${kind} start */`,
      `/* ${version} ${kind} end */`,
    );
  }, text);
}

function backupFile(filePath) {
  const backupPath = `${filePath}.codex-rtl-hebrew.bak`;
  if (!fs.existsSync(backupPath)) {
    fs.copyFileSync(filePath, backupPath);
  }
}

function restoreFile(filePath) {
  const backupPath = `${filePath}.codex-rtl-hebrew.bak`;
  if (fs.existsSync(backupPath)) {
    fs.copyFileSync(backupPath, filePath);
    fs.unlinkSync(backupPath);
    return;
  }

  let text = fs.readFileSync(filePath, "utf8");
  text = removeAllMarkedBlocks(text, "css");
  text = removeAllMarkedBlocks(text, "js");
  fs.writeFileSync(filePath, text, "utf8");
}

module.exports = {
  applyPatch,
  restorePatch,
  getPatchStatus,
};
