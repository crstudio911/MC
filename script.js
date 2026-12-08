const projects = [
  {
    title: "سيستم مطعم: توصيل وحجز",
    description: "نسخة تجريبية من سيستم مطعم بسيط بأقل تكلفة.",
    image: "img/demo.PNG",
    url: "https://mahmoud11334.github.io/pro/"
  },
  {
    title: "لوحة تحكم المطعم",
    description: "لوحة التحكم الخاصة بالسيستم. كلمة المرور: 0000",
    image: "img/demo.PNG",
    url: "https://mahmoud11334.github.io/adminpro/"
  },
  {
    title: "MC_Ai",
    description: "متجر لبيع اشتراكات الذكاء الاصطناعي.",
    image: "img/mainlogo.png",
    fit: "contain",
    url: "https://mc-ai.crstudio911.workers.dev/"
  },
  {
    title: "Store_Page",
    description: "متجر بتصميم مخصوص لبيع الهواتف والجرابات.",
    image: "img/3.PNG",
    url: "https://malikat-el-iphone.7oka12345678910.workers.dev"
  },
  {
    title: "COOL_Ai",
    description: "موديل ذكاء اصطناعي يرد علي اي شئ متوفر في وضع بناء لبناء مواقع بمجرد رسالة واحده .. متوقف حاليا للإستخدام الطبيعي .. معروض بيع الكود المصدري بقيمة : 2000€.",
    image: "img/4.png",
    url: "https://coolai.crstudio911.workers.dev"
  },
  {
    title: "smart-chemistry",
    description: "منصة مستر إسلام البروف للكيمياء",
    image: "img/cs.png",
    url: "https://smart-chemistry.pages.dev/"
  },
  {
    title: "POP",
    description: "ادوات متعددة لجميع المجالات يوجد بوابات و الموقع يولد مفاتيح API للإستخدام البرمجي الخارجي .. غير متاحه للإستخدام بسبب عرض بيع الكود المصدري بقيمة : 5000€",
    image: "img/POP.png",
    url: "https://pop.crstudio911.workers.dev/"
  },
  {
    title: "SIRB_Ai",
    description: "منصه متكامله لصنع صور و فيديوهات تسويقيه واحترافيه بواسطة الذكاء الاصطناعي",
    image: "img/S.png",
    url: "https://sirb-ai.crstudio911.workers.dev/"
  }
];

const phone = "201274277202";
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function createCard(project) {
  const card = element("article", "card");

  const media = element("div", "card-media");
  const image = element("img", project.fit === "contain" ? "contain" : "");
  image.alt = "";
  image.onerror = () => media.replaceChildren(element("span", "", project.title));
  image.src = project.image;
  media.append(image);

  const link = element("a", "card-link", "زيارة الموقع");
  link.href = project.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const more = element("button", "card-more", "المزيد");
  more.type = "button";
  more.hidden = true;
  more.setAttribute("aria-expanded", "false");
  more.addEventListener("click", () => {
    const open = card.classList.toggle("open");
    more.setAttribute("aria-expanded", String(open));
    more.textContent = open ? "أقل" : "المزيد";
    I18N.apply(more);
    const row = card.closest(".row");
    row.classList.toggle("held", Boolean(row.querySelector(".card.open")));
  });

  const actions = element("div", "card-actions");
  actions.append(link, more);

  const body = element("div", "card-body");
  body.append(element("h3", "", project.title), element("p", "", project.description), actions);

  card.append(media, body);
  return card;
}

function fitCards() {
  document.querySelectorAll(".card").forEach(card => {
    const text = card.querySelector("p");
    card.querySelector(".card-more").hidden = !card.classList.contains("open") && text.scrollHeight <= text.clientHeight + 2;
  });
}

const rows = document.getElementById("rows");

function createGroup(list, repeat, duplicate) {
  const group = element("div", "group");
  if (duplicate) group.setAttribute("aria-hidden", "true");
  for (let round = 0; round < repeat; round++) {
    list.forEach(project => {
      const card = createCard(project);
      if (duplicate || round > 0) card.querySelectorAll("a, button").forEach(node => node.tabIndex = -1);
      group.append(card);
    });
  }
  return group;
}

function renderRows() {
  if (!projects.length) return;
  const cardWidth = window.matchMedia("(max-width: 720px)").matches
    ? Math.min(232, window.innerWidth * 0.64) + 14
    : Math.min(400, Math.max(260, window.innerWidth * 0.32)) + 24;
  const repeat = Math.max(1, Math.ceil(window.innerWidth / (cardWidth * projects.length)));
  const half = Math.ceil(projects.length / 2);
  const lists = [projects, [...projects.slice(half), ...projects.slice(0, half)]];

  rows.replaceChildren(...lists.map((list, index) => {
    const row = element("div", index % 2 ? "row reverse" : "row");
    const track = element("div", "track");
    track.style.setProperty("--time", (cardWidth * list.length * repeat) / (index % 2 ? 38 : 48) + "s");
    track.append(createGroup(list, repeat, false), createGroup(list, repeat, true));
    row.append(track);
    row.addEventListener("scroll", () => { if (!calm) row.scrollLeft = 0; });
    return row;
  }));
  I18N.apply(rows);
  fitCards();
}

renderRows();

let lastWidth = window.innerWidth;
let resizeTimer;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    renderRows();
    drawCircuit();
  }, 200);
});

const pause = document.getElementById("pause");
pause.addEventListener("click", () => {
  const paused = rows.classList.toggle("paused");
  pause.setAttribute("aria-pressed", String(paused));
  pause.textContent = paused ? "تشغيل الحركة" : "إيقاف الحركة";
  I18N.apply(pause);
});

const canvas = document.getElementById("circuit");
const context = canvas.getContext("2d");
let traces = [];
let frame = 0;
let visible = true;

function buildTrace(width, height, fromLeft) {
  const step = 32;
  let x = fromLeft ? 0 : width;
  let y = Math.round(Math.random() * height / step) * step;
  const direction = fromLeft ? 1 : -1;
  const points = [[x, y]];
  const turns = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < turns; i++) {
    x += direction * step * (1 + Math.floor(Math.random() * 4));
    points.push([x, y]);
    const slope = (Math.random() < 0.5 ? -1 : 1) * step;
    x += direction * step;
    y += slope;
    points.push([x, y]);
  }
  const lengths = points.slice(1).map((point, i) => Math.hypot(point[0] - points[i][0], point[1] - points[i][1]));
  return {
    points,
    lengths,
    total: lengths.reduce((sum, length) => sum + length, 0),
    offset: Math.random() * 1000,
    speed: 0.04 + Math.random() * 0.05
  };
}

function pointAt(trace, distance) {
  for (let i = 0; i < trace.lengths.length; i++) {
    if (distance <= trace.lengths[i]) {
      const ratio = distance / trace.lengths[i];
      const [ax, ay] = trace.points[i];
      const [bx, by] = trace.points[i + 1];
      return [ax + (bx - ax) * ratio, ay + (by - ay) * ratio];
    }
    distance -= trace.lengths[i];
  }
  return trace.points[trace.points.length - 1];
}

function paint(time) {
  context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  traces.forEach(trace => {
    context.beginPath();
    trace.points.forEach(([x, y], i) => i ? context.lineTo(x, y) : context.moveTo(x, y));
    context.strokeStyle = "rgba(60, 110, 230, 0.28)";
    context.lineWidth = 1.2;
    context.stroke();

    const [endX, endY] = trace.points[trace.points.length - 1];
    context.beginPath();
    context.arc(endX, endY, 3.5, 0, Math.PI * 2);
    context.stroke();

    if (calm) return;
    const head = (time * trace.speed + trace.offset) % (trace.total + 160);
    for (let i = 0; i < 14; i++) {
      const distance = head - i * 5;
      if (distance < 0 || distance > trace.total) continue;
      const [x, y] = pointAt(trace, distance);
      context.fillStyle = "rgba(47, 208, 245, " + (1 - i / 14) + ")";
      context.beginPath();
      context.arc(x, y, 2 - i * 0.09, 0, Math.PI * 2);
      context.fill();
    }
  });
}

function animate(time) {
  paint(time);
  frame = visible && !calm ? requestAnimationFrame(animate) : 0;
}

function drawCircuit() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = width < 720 ? 12 : 26;
  traces = Array.from({ length: count }, (_, i) => buildTrace(width, height, i % 2 === 0));
  paint(0);
}

drawCircuit();
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible && !frame && !calm) frame = requestAnimationFrame(animate);
}).observe(canvas);

const reveal = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("show");
    reveal.unobserve(entry.target);
  });
}, { threshold: 0.08 });
document.documentElement.classList.add("js");
document.querySelectorAll(".reveal").forEach(node => reveal.observe(node));

document.querySelectorAll(".service").forEach(card => {
  card.addEventListener("pointermove", event => {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", event.clientX - box.left + "px");
    card.style.setProperty("--y", event.clientY - box.top + "px");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

const menu = document.getElementById("menu");
const nav = document.getElementById("nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", event => {
  if (!event.target.closest("#header")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

const links = [...nav.querySelectorAll("a")];
const sections = links.map(link => document.querySelector(link.hash));

function markCurrent() {
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  const current = atBottom
    ? sections[sections.length - 1]
    : sections.filter(section => section.getBoundingClientRect().top <= 140).pop();
  links.forEach((link, index) => {
    if (sections[index] === current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

window.addEventListener("scroll", markCurrent, { passive: true });
markCurrent();

document.getElementById("brief").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.target);
  const idea = data.get("idea").trim();
  const message = [I18N.t("مرحبًا، أريد الاستفسار عن مشروع."), I18N.t("النوع") + ": " + data.get("type")];
  if (idea) message.push(I18N.t("الفكرة") + ": " + idea);
  window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(message.join("\n")), "_blank", "noopener");
});
const langButton = document.getElementById("lang");
const toast = document.getElementById("toast");
let toastTimer;

langButton.addEventListener("click", async () => {
  if (langButton.getAttribute("aria-busy") === "true") return;
  langButton.setAttribute("aria-busy", "true");
  const done = await I18N.choose(I18N.lang === "ar" ? "en" : "ar");
  langButton.removeAttribute("aria-busy");
  if (done) return;
  toast.textContent = "تعذرت الترجمة الآن، حاول مرة أخرى.";
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3500);
});

document.addEventListener("mc:lang", event => {
  const english = event.detail === "en";
  const label = english ? "العربية" : "English";
  langButton.querySelector("span").textContent = english ? "ع" : "EN";
  langButton.setAttribute("aria-label", label);
  langButton.title = label;
  toast.classList.remove("visible");
  setMenu(false);
  fitCards();
  drawCircuit();
  markCurrent();
});

document.fonts?.ready.then(fitCards);
document.fonts?.addEventListener("loadingdone", fitCards);

I18N.start([
  "تشغيل الحركة",
  "إيقاف الحركة",
  "المزيد",
  "أقل",
  "مرحبًا، أريد الاستفسار عن مشروع.",
  "النوع",
  "الفكرة"
]);
