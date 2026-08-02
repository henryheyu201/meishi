/**
 * 文案点选编辑：?edit=1 时启用
 * - 点击带 data-copy 的文字即可改
 * - 自动保存到 localStorage（仅本机预览）
 * - 导出 JSON，方便回写进 HTML
 */

const STORAGE_KEY = "meishi_copy_edits_v1";

function loadEdits() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveEdits(edits) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(edits));
}

export function applySavedCopy(root = document) {
  const edits = loadEdits();
  root.querySelectorAll("[data-copy]").forEach((el) => {
    const key = el.getAttribute("data-copy");
    if (key && typeof edits[key] === "string") {
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        el.placeholder = edits[key];
      } else {
        el.textContent = edits[key];
      }
    }
  });
}

export function enableCopyEditMode() {
  applySavedCopy();
  document.documentElement.classList.add("copy-edit-mode");

  const bar = document.createElement("div");
  bar.className = "copy-edit-bar";
  bar.innerHTML = `
    <span>文案编辑中：点击高亮文字直接改 · 自动保存到本机</span>
    <button type="button" data-action="export">导出 JSON</button>
    <button type="button" data-action="clear">清空改动</button>
    <button type="button" data-action="exit">退出编辑</button>
  `;
  document.body.appendChild(bar);

  document.querySelectorAll("[data-copy]").forEach((el) => {
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      el.title = "编辑模式下可改占位提示文案（失焦保存）";
      el.addEventListener("blur", () => {
        const key = el.getAttribute("data-copy");
        if (!key) return;
        const edits = loadEdits();
        edits[key] = el.placeholder;
        saveEdits(edits);
      });
      return;
    }

    el.contentEditable = "true";
    el.spellcheck = false;
    el.addEventListener("blur", () => {
      const key = el.getAttribute("data-copy");
      if (!key) return;
      const edits = loadEdits();
      edits[key] = el.textContent.trim();
      saveEdits(edits);
    });
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        el.blur();
      }
    });
  });

  bar.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "export") {
      const blob = new Blob([JSON.stringify(loadEdits(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "meishi-copy-edits.json";
      link.click();
      URL.revokeObjectURL(url);
      return;
    }
    if (action === "clear") {
      localStorage.removeItem(STORAGE_KEY);
      window.location.reload();
      return;
    }
    if (action === "exit") {
      const url = new URL(window.location.href);
      url.searchParams.delete("edit");
      window.location.href = url.toString();
    }
  });
}
