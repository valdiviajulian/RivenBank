import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import {
  getServerTheme,
  getTheme,
  isTheme,
  setTheme,
  subscribeToTheme,
  THEME_STORAGE_KEY,
  themeInitScript,
} from "../utils/theme";

test("aplica la preferencia guardada antes de hidratar y descarta valores inválidos", () => {
  for (const saved of [
    "light",
    "dark",
    null,
    "system",
    "<script>invalid</script>",
  ]) {
    const document = { documentElement: { dataset: { theme: "light" } } };
    runInNewContext(themeInitScript, {
      document,
      localStorage: {
        getItem: (key: string) => {
          assert.equal(key, THEME_STORAGE_KEY);
          return saved;
        },
      },
    });
    assert.equal(
      document.documentElement.dataset.theme,
      saved === "dark" ? "dark" : "light",
    );
  }
  const document = { documentElement: { dataset: { theme: "light" } } };
  runInNewContext(themeInitScript, {
    document,
    localStorage: {
      getItem: () => {
        throw new Error("Storage blocked");
      },
    },
  });
  assert.equal(document.documentElement.dataset.theme, "light");
  assert.equal(getServerTheme(), "light");
  assert.equal(isTheme("dark"), true);
  assert.equal(isTheme("invalid"), false);
});

test("cambia el tema, lo conserva y sincroniza otras pestañas incluso si se bloquea el almacenamiento", () => {
  const names = ["document", "window", "localStorage"] as const;
  const originals = names.map((name) =>
    Object.getOwnPropertyDescriptor(globalThis, name),
  );
  const dataset = { theme: "light" };
  const storage = new Map<string, string>();
  const events = new EventTarget();
  let blocked = false;
  const values = [
    { documentElement: { dataset } },
    events,
    {
      setItem: (key: string, value: string) => {
        if (blocked) throw new Error("Storage blocked");
        storage.set(key, value);
      },
    },
  ];
  names.forEach((name, index) =>
    Object.defineProperty(globalThis, name, {
      configurable: true,
      value: values[index],
    }),
  );
  let notifications = 0;
  const unsubscribe = subscribeToTheme(() => notifications++);
  const externalChange = (key: string | null, newValue: string | null) => {
    const event = new Event("storage");
    Object.defineProperties(event, {
      key: { value: key },
      newValue: { value: newValue },
    });
    events.dispatchEvent(event);
  };
  try {
    setTheme("dark");
    assert.equal(getTheme(), "dark");
    assert.equal(storage.get(THEME_STORAGE_KEY), "dark");
    assert.equal(notifications, 1);
    externalChange("unrelated", "light");
    assert.equal(getTheme(), "dark");
    externalChange(THEME_STORAGE_KEY, "light");
    assert.equal(getTheme(), "light");
    externalChange(THEME_STORAGE_KEY, "dark");
    assert.equal(getTheme(), "dark");
    externalChange(null, null);
    assert.equal(getTheme(), "light");
    blocked = true;
    setTheme("dark");
    assert.equal(getTheme(), "dark");
    unsubscribe();
    externalChange(THEME_STORAGE_KEY, "light");
    assert.equal(getTheme(), "dark");
  } finally {
    unsubscribe();
    names.forEach((name, index) => {
      const original = originals[index];
      if (original) Object.defineProperty(globalThis, name, original);
      else Reflect.deleteProperty(globalThis, name);
    });
  }
});

test("los textos y estados de ambos temas conservan contraste AA", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const variables = (selector: string) => {
    const start = css.indexOf(`${selector} {`);
    const block = css.slice(start, css.indexOf("}", start));
    return Object.fromEntries(
      [...block.matchAll(/--([\w-]+):\s*(#[\da-f]{3,8});/gi)].map((match) => [
        match[1],
        match[2],
      ]),
    );
  };
  const light = variables(":root");
  const dark = { ...light, ...variables(':root[data-theme="dark"]') };
  const luminance = (value: string) => {
    const hex =
      value.length === 4
        ? value
            .slice(1)
            .split("")
            .map((c) => c + c)
            .join("")
        : value.slice(1);
    return [0, 2, 4]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  };
  const pairs = [
    ["foreground", "background"],
    ["foreground", "surface"],
    ["muted", "surface"],
    ["muted", "surface-raised"],
    ["muted", "accent-soft"],
    ["accent", "surface"],
    ["accent-contrast", "accent"],
    ["accent-contrast", "accent-hover"],
    ["danger", "surface"],
    ["danger-text", "danger-soft"],
    ["warning-text", "warning-soft"],
    ["info-text", "info-soft"],
    ["success-text", "accent-soft"],
    ["notice-text", "notice-bg"],
    ["notice-text", "preview-bg"],
    ["feature-title", "feature-bg"],
    ["feature-muted", "feature-bg"],
    ["hero-ink", "hero-bg"],
  ];
  for (const [themeName, theme] of [
    ["light", light],
    ["dark", dark],
  ] as const) {
    for (const [fg, bg] of pairs) {
      const a = luminance(theme[fg]),
        b = luminance(theme[bg]);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      assert.ok(
        ratio >= 4.5,
        `${themeName}: ${fg} sobre ${bg}: ${ratio.toFixed(2)}:1`,
      );
    }
  }
});
