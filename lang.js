const I18N = (() => {
  const root = document.documentElement;
  const arabCountries = new Set("DZ BH KM DJ EG IQ JO KW LB LY MR MA OM PS QA SA SO SD SY TN AE YE EH".split(" "));
  const arabZones = new Set([
    "Africa/Algiers", "Africa/Cairo", "Africa/Casablanca", "Africa/Djibouti", "Africa/El_Aaiun", "Africa/Khartoum",
    "Africa/Mogadishu", "Africa/Nouakchott", "Africa/Tripoli", "Africa/Tunis", "Asia/Aden", "Asia/Amman",
    "Asia/Baghdad", "Asia/Bahrain", "Asia/Beirut", "Asia/Damascus", "Asia/Dubai", "Asia/Gaza", "Asia/Hebron",
    "Asia/Kuwait", "Asia/Muscat", "Asia/Qatar", "Asia/Riyadh", "Indian/Comoro"
  ]);
  const hasArabic = /[؀-ۿ]/;
  const attributes = ["aria-label", "alt", "placeholder", "title", "content", "value"];
  const textSources = new WeakMap();
  const attributeSources = new WeakMap();
  const linkSources = new WeakMap();

  function read(key, area) {
    try { return window[area || "localStorage"].getItem(key); } catch { return null; }
  }

  function write(key, value, area) {
    try { window[area || "localStorage"].setItem(key, value); } catch {}
  }

  let cache = {};
  try { cache = JSON.parse(read("mc-translations") || "{}"); } catch {}

  const temporary = {};
  let current = "ar";
  let ticket = 0;
  let extras = [];

  const clean = value => value.replace(/\s+/g, " ").trim();
  const lookup = key => cache[key] || temporary[key];

  function guess() {
    let zone = "";
    try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
    if (arabZones.has(zone)) return "ar";
    if (zone.includes("/") && !zone.startsWith("Etc/")) return "en";
    return (navigator.language || "ar").toLowerCase().startsWith("ar") ? "ar" : "en";
  }

  async function request(url, timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { signal: controller.signal, referrerPolicy: "strict-origin-when-cross-origin" });
      if (!response.ok) throw new Error(response.status);
      return await response.text();
    } finally {
      clearTimeout(timer);
    }
  }

  async function findCountry() {
    const sources = [
      async () => (await request("/cdn-cgi/trace", 1500)).match(/^loc=([A-Z]{2})\s*$/m)?.[1],
      async () => JSON.parse(await request("https://api.country.is/", 2500)).country,
      async () => JSON.parse(await request("https://ipwho.is/?fields=success,country_code", 2500)).country_code
    ];
    for (const source of sources) {
      try {
        const code = await source();
        if (/^[A-Z]{2}$/.test(code) && code !== "XX") return code;
      } catch {}
    }
    return null;
  }

  async function google(text) {
    const url = "https://translate.googleapis.com/translate_a/single?client=gtx&sl=ar&tl=en&dt=t&q=" + encodeURIComponent(text);
    const data = JSON.parse(await request(url, 6000));
    return data[0].map(part => part[0]).join("");
  }

  async function myMemory(text) {
    const url = "https://api.mymemory.translated.net/get?langpair=ar|en&q=" + encodeURIComponent(text);
    const data = JSON.parse(await request(url, 6000));
    if (Number(data.responseStatus) !== 200) throw new Error(data.responseStatus);
    return data.responseData.translatedText;
  }

  function remember(target, key, value) {
    const result = clean(value || "");
    if (!result) throw new Error("empty");
    target[key] = result.charAt(0).toUpperCase() + result.slice(1);
  }

  async function translateOne(key) {
    try {
      remember(cache, key, await google(key));
    } catch {
      remember(temporary, key, await myMemory(key));
    }
  }

  async function translateBatch(keys) {
    try {
      const lines = (await google(keys.join("\n"))).split("\n").map(clean).filter(Boolean);
      if (lines.length === keys.length) {
        keys.forEach((key, index) => remember(cache, key, lines[index]));
        return;
      }
    } catch {}
    for (let i = 0; i < keys.length; i += 4) {
      await Promise.all(keys.slice(i, i + 4).map(translateOne));
    }
  }

  async function load(keys) {
    const batches = [[]];
    let size = 0;
    keys.forEach(key => {
      if (size + key.length > 500 && batches[batches.length - 1].length) {
        batches.push([]);
        size = 0;
      }
      batches[batches.length - 1].push(key);
      size += key.length;
    });
    await Promise.all(batches.filter(batch => batch.length).map(translateBatch));
    write("mc-translations", JSON.stringify(cache));
  }

  function visit(node, onText, onElement) {
    if (node.nodeType === Node.TEXT_NODE) {
      onText(node);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    if (/^(SCRIPT|STYLE|NOSCRIPT)$/.test(node.tagName) || node.hasAttribute("data-keep")) return;
    onElement(node);
    node.childNodes.forEach(child => visit(child, onText, onElement));
  }

  function textSource(node) {
    if (!textSources.has(node)) textSources.set(node, node.nodeValue);
    return textSources.get(node);
  }

  function attributeSource(node) {
    if (!attributeSources.has(node)) {
      const found = {};
      attributes.forEach(name => {
        const value = node.getAttribute(name);
        if (value && hasArabic.test(value)) found[name] = value;
      });
      attributeSources.set(node, found);
    }
    return attributeSources.get(node);
  }

  function linkSource(node) {
    if (!linkSources.has(node)) {
      const href = node.getAttribute("href") || "";
      let source = null;
      if (href.startsWith("https://wa.me/") && href.includes("?text=")) {
        const url = new URL(href);
        source = { base: url.origin + url.pathname, message: url.searchParams.get("text") };
      }
      linkSources.set(node, source);
    }
    return linkSources.get(node);
  }

  function collect() {
    const keys = new Set();
    const add = value => {
      if (value && hasArabic.test(value)) keys.add(clean(value));
    };
    visit(root, node => add(textSource(node)), node => {
      Object.values(attributeSource(node)).forEach(add);
      add(linkSource(node)?.message);
    });
    extras.forEach(add);
    return [...keys];
  }

  function t(value) {
    return current === "en" ? lookup(clean(value)) || value : value;
  }

  function apply(target) {
    visit(target, node => {
      const source = textSource(node);
      if (!hasArabic.test(source)) return;
      const translated = t(source);
      node.nodeValue = translated === source ? source : source.match(/^\s*/)[0] + translated + source.match(/\s*$/)[0];
    }, node => {
      Object.entries(attributeSource(node)).forEach(([name, value]) => node.setAttribute(name, t(value)));
      const link = linkSource(node);
      if (link) node.href = link.base + "?text=" + encodeURIComponent(t(link.message));
    });
  }

  function show(lang) {
    current = lang;
    root.lang = lang;
    root.dir = lang === "ar" ? "rtl" : "ltr";
    apply(root);
    root.classList.remove("translating");
    document.dispatchEvent(new CustomEvent("mc:lang", { detail: lang }));
  }

  async function set(lang) {
    const mine = ++ticket;
    if (lang === "en") {
      const missing = collect().filter(key => !lookup(key));
      if (missing.length) {
        try {
          await load(missing);
        } catch {
          if (mine !== ticket) return true;
          root.classList.remove("translating");
          return false;
        }
      }
    }
    if (mine === ticket) show(lang);
    return true;
  }

  async function start(strings) {
    extras = strings;
    const chosen = read("mc-lang");
    if (chosen) {
      set(chosen);
      return;
    }
    const initial = read("mc-detected") || guess();
    set(initial);
    let code = read("mc-country", "sessionStorage");
    if (!code) {
      code = await findCountry();
      if (!code) return;
      write("mc-country", code, "sessionStorage");
    }
    const detected = arabCountries.has(code) ? "ar" : "en";
    write("mc-detected", detected);
    if (detected !== initial && !read("mc-lang")) set(detected);
  }

  async function choose(lang) {
    const done = await set(lang);
    if (done) write("mc-lang", lang);
    return done;
  }

  if ((read("mc-lang") || read("mc-detected") || guess()) === "en") {
    root.classList.add("translating");
    setTimeout(() => root.classList.remove("translating"), 3500);
  }

  return { t, apply, start, choose, get lang() { return current; } };
})();
