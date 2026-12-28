// Optional: paste a form service URL (e.g. Formspree) to receive messages. Empty = opens the visitor's email app.
const FORM_ENDPOINT = "";
const $ = (s) => document.querySelector(s),
  $$ = (s) => document.querySelectorAll(s);
const track = (event, data = {}) =>
  dataLayer.push({
    button_location: undefined,
    project_name: undefined,
    theme: undefined,
    skill: undefined,
    certificate_name: undefined,
    form_name: undefined,
    event,
    ...data,
  });

const revealTargets = document.querySelectorAll(
  "main > .page-heading, main > .hero, main > section, main > h1, main > .row, main > .notice, .cards > .card, .skills > div, .list > li, .split > *",
);
if (
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
  !("IntersectionObserver" in window)
) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
  );
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty(
      "--reveal-delay",
      `${Math.min(index % 5, 4) * 55}ms`,
    );
    revealObserver.observe(element);
  });
}

// Theme
const themeBtn = $("#theme"),
  root = document.documentElement;
const label = () =>
(themeBtn.textContent =
  root.dataset.theme === "light" ? "Dark mode" : "Light mode");
label();
themeBtn.onclick = () => {
  root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
  try {
    localStorage.setItem("theme", root.dataset.theme);
  } catch (e) { }
  label();
};

document.addEventListener("click", (e) => {
  if (e.target.closest("[data-close]")) e.target.closest("dialog").close();
});

// Projects
$$("[data-filter]").forEach(
  (b) =>
  (b.onclick = () => {
    if (b.getAttribute("aria-pressed") === "true") return;
    const f = b.dataset.filter;
    $$("[data-filter]").forEach((x) =>
      x.setAttribute("aria-pressed", x === b),
    );
    $$("[data-cat]").forEach(
      (c) =>
      (c.hidden =
        f !== "All" &&
        !c.dataset.cat.split(" ").includes(f.replace(" ", "-"))),
    );
  }),
);
$$("[data-details]").forEach(
  (b) =>
  (b.onclick = () => {
    const d = document.getElementById(b.dataset.details);
    d.hidden = !d.hidden;
    b.setAttribute("aria-expanded", !d.hidden);
    b.textContent = d.hidden ? "View details" : "Hide details";
  }),
);
// Put each demo URL in data-demo="" in projects.html
$$("[data-demo]").forEach(
  (b) =>
  (b.onclick = () => {
    if (!b.dataset.demo) {
      b.textContent = "Demo coming soon";
      return;
    }
    window.open(b.dataset.demo, "_blank", "noopener");
  }),
);

// Shop
if ($("#cart")) {
  let cart = [],
    current;
  try {
    cart = JSON.parse(sessionStorage.getItem("cart")) || [];
  } catch (e) { }
  const render = () => {
    try {
      sessionStorage.setItem("cart", JSON.stringify(cart));
    } catch (e) { }
    $("#lines").replaceChildren(
      ...cart.map((i, n) => {
        const li = document.createElement("li"),
          x = document.createElement("button");
        li.textContent = `${i.item_name} × ${i.quantity}: ₹${i.price * i.quantity} `;
        x.textContent = "Remove";
        x.className = "btn small";
        x.type = "button";
        x.onclick = () => {
          cart.splice(n, 1);
          $("#order").hidden = true;
          render();
        };
        li.append(x);
        return li;
      }),
    );
    $("#total").textContent = cart.length
      ? "Total: ₹" + cart.reduce((t, i) => t + i.price * i.quantity, 0)
      : "Your cart is empty. Choose a project to add it.";
    $("#checkout").hidden = !cart.length || !$("#order").hidden;
  };
  $$("[data-select]").forEach(
    (b) =>
    (b.onclick = () => {
      const c = b.closest(".item");
      current = {
        item_id: c.dataset.id,
        item_name: c.dataset.name,
        item_category: c.dataset.category || "template",
        price: +c.dataset.price,
        quantity: 1,
      };
      const box = $("#itembox");
      box.querySelector("h2").textContent = current.item_name;
      box.querySelector(".desc").textContent =
        c.querySelector("p").textContent;
      box.querySelector(".price").textContent = "₹" + current.price;
      box.showModal();
    }),
  );
  $("#add").onclick = () => {
    const found = cart.find((i) => i.item_id === current.item_id);
    found ? found.quantity++ : cart.push({ ...current });
    $("#done").textContent = "";
    $("#itembox").close();
    render();
  };
  $("#checkout").onclick = () => {
    $("#order").hidden = false;
    render();
  };
  $("#order").onsubmit = (e) => {
    e.preventDefault();
    if (!cart.length) return;
    const id = "AS-" + Date.now().toString(36).toUpperCase();
    cart = [];
    e.target.reset();
    e.target.hidden = true;
    render();
    $("#done").textContent =
      "Order placed. Your order ID is " + id + ". No payment was taken.";
  };
  render();
}

// Contact
const emailButton = $("#show-email");
if (emailButton) {
  emailButton.onclick = () => $("#emailbox").showModal();
}

const form = $("#contact");
if (form) {
  let busy = false;
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const d = new FormData(form),
      out = $("#sent");
    if (
      d.get("name").trim().length < 2 ||
      d.get("message").trim().length < 10
    ) {
      out.textContent =
        "Enter your name and a message of at least 10 characters.";
      return;
    }
    busy = true;
    try {
      if (FORM_ENDPOINT) {
        const r = await fetch(FORM_ENDPOINT, {
          method: "POST",
          body: d,
          headers: { Accept: "application/json" },
        });
        if (!r.ok) throw new Error();
        track("generate_lead", { form_name: "contact" });
        out.textContent = "Message sent. Thank you.";
      } else {
        track("generate_lead", { form_name: "contact" });
        location.href =
          "mailto:akkshat.s4@gmail.com?subject=" +
          encodeURIComponent("Portfolio enquiry from " + d.get("name")) +
          "&body=" +
          encodeURIComponent(
            d.get("message") + "\n\nReply to: " + d.get("email"),
          );
        out.textContent =
          "Your email app should open. Press send there to finish.";
      }
      form.reset();
    } catch (x) {
      out.textContent = "Message not sent. Try again or use the Email button.";
    }
    busy = false;
  };
  $("#send-sms").onclick = () => {
    if (!form.reportValidity()) return;
    const d = new FormData(form),
      message = [
        "Portfolio enquiry from " + d.get("name"),
        "Reply to: " + d.get("email"),
        "",
        d.get("message"),
      ].join("\n");
    $("#sent").textContent =
      "Your SMS app should open. Press Send there to deliver the message.";
    track("generate_lead", { form_name: "contact" });
    location.href = "sms:9594050441?body=" + encodeURIComponent(message);
  };
}

// Home: live A* search
const cv = $("#grid");
if (cv) {
  const ctx = cv.getContext("2d"),
    W = 20,
    H = 12,
    S = 30,
    goal = W * H - 1;
  let walls = new Set(),
    timer;
  const run = () => {
    clearInterval(timer);
    const open = [0],
      cost = { 0: 0 },
      from = {},
      seen = [];
    const h = (n) => W - 1 - (n % W) + H - 1 - Math.floor(n / W);
    while (open.length) {
      open.sort((a, b) => cost[a] + h(a) - cost[b] - h(b));
      const n = open.shift();
      seen.push(n);
      if (n === goal) break;
      for (const m of [
        n % W ? n - 1 : -1,
        n % W < W - 1 ? n + 1 : -1,
        n - W,
        n + W,
      ])
        if (m >= 0 && m <= goal && !walls.has(m) && !(m in cost)) {
          cost[m] = cost[n] + 1;
          from[m] = n;
          open.push(m);
        }
    }
    const path = [];
    if (goal in cost)
      for (let n = goal; n !== undefined; n = from[n]) path.push(n);
    const cell = (n, c) => {
      ctx.fillStyle = c;
      ctx.fillRect((n % W) * S + 2, Math.floor(n / W) * S + 2, S - 4, S - 4);
    };
    ctx.clearRect(0, 0, 600, 360);
    for (let n = 0; n <= goal; n++)
      cell(n, walls.has(n) ? "#7c6cf0" : "#5b7cc833");
    let i = 0;
    const step = (all) => {
      do {
        if (i < seen.length) cell(seen[i++], "#3b82f699");
      } while (all && i < seen.length);
      if (i >= seen.length) {
        clearInterval(timer);
        path.forEach((n) => cell(n, "#22d3ee"));
        $("#stat").textContent = path.length
          ? `Explored ${seen.length} cells. Shortest path: ${path.length - 1} moves.`
          : "No route. Remove a wall.";
      }
    };
    matchMedia("(prefers-reduced-motion: reduce)").matches
      ? step(true)
      : (timer = setInterval(step, 18));
  };
  const terrain = () => {
    walls = new Set();
    for (let n = 1; n < goal; n++) if (Math.random() < 0.25) walls.add(n);
    run();
  };
  cv.onclick = (e) => {
    const r = cv.getBoundingClientRect(),
      n =
        Math.floor(((e.clientY - r.top) / r.height) * H) * W +
        Math.floor(((e.clientX - r.left) / r.width) * W);
    if (n > 0 && n < goal) {
      walls.has(n) ? walls.delete(n) : walls.add(n);
      run();
    }
  };
  $("#shuffle").onclick = terrain;
  terrain();
}

// Tracking
(() => {
  const get = (selector) => document.querySelector(selector);
  const pushEcommerce = (event, items, extra = {}) => {
    window.dataLayer.push({ ecommerce: null });
    track(event, {
      button_location: "shop",
      project_name: items[0]?.item_name,
      ecommerce: {
        currency: "INR",
        value: items.reduce(
          (total, item) => total + item.price * item.quantity,
          0,
        ),
        items,
        ...extra,
      },
    });
  };
  const getCart = () => {
    try {
      const cart = JSON.parse(sessionStorage.getItem("cart")) || [];
      return Array.isArray(cart) ? cart : [];
    } catch (e) {
      return [];
    }
  };
  const pageName =
    location.pathname
      .split("/")
      .pop()
      .replace(/\.html$/, "") || "home";
  const buttonLocation = (element) => {
    if (element.closest("footer")) return "footer";
    if (element.closest(".hero")) return "home_hero";
    if (element.closest(".item")) return "shop";
    if (element.closest(".cards")) return "project_card";
    if (element.closest(".split")) return "contact";
    return pageName;
  };
  const projectName = (element) =>
    element.closest("[data-name]:not(.item)")?.dataset.name;
  let current,
    ordered = [];

  document.addEventListener(
    "click",
    (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      const hit = (selector) => target.closest(selector);
      const links = [
        ["github_click", 'a[href*="github.com"]'],
        ["resume_download", 'a[download][href$="Akkshat_Shah_Resume.pdf"]'],
        ["hire_me_click", '.hero a[href="contact.html"]'],
        ["linkedin_click", 'a[href*="linkedin.com"]'],
        ["instagram_click", 'a[href*="instagram.com"]'],
        ["email_click", "#show-email"],
        ["phone_click", 'a[href^="tel:"]'],
      ];

      links.forEach(([name, selector]) => {
        const element = hit(selector);
        if (element)
          track(name, {
            button_location: buttonLocation(element),
            project_name: projectName(element),
          });
      });

      let element;
      if ((element = hit('a[href*="certificate"]'))) {
        const name = element
          .closest("li")
          ?.querySelector("h3")
          ?.textContent.trim();
        if (name)
          track("certificate_view", {
            certificate_name: name,
            button_location: buttonLocation(element),
          });
      }
      if ((element = hit("#theme")))
        track("theme_toggle", {
          theme:
            document.documentElement.dataset.theme === "light"
              ? "dark"
              : "light",
          button_location: "header",
        });
      if (
        (element = hit("[data-filter]")) &&
        element.getAttribute("aria-pressed") !== "true"
      )
        track("skill_filter_used", {
          skill: element.dataset.filter,
          button_location: "project_filter",
        });
      if (
        (element = hit("[data-details]")) &&
        document.getElementById(element.dataset.details).hidden
      )
        track("project_view", {
          project_name: projectName(element),
          button_location: "project_card",
        });
      if ((element = hit("[data-demo]")) && element.dataset.demo)
        track("live_demo_click", {
          project_name: projectName(element),
          button_location: "project_card",
        });
      if ((element = hit("[data-select]"))) {
        const card = element.closest(".item");
        current = {
          item_id: card.dataset.id,
          item_name: card.dataset.name,
          item_category: card.dataset.category || "template",
          price: +card.dataset.price,
          quantity: 1,
        };
        pushEcommerce("select_item", [current]);
        pushEcommerce("view_item", [current]);
      }
      if (hit("#add") && current) pushEcommerce("add_to_cart", [current]);
      if (hit("#checkout")) pushEcommerce("begin_checkout", getCart());
    },
    true,
  );

  document.addEventListener(
    "submit",
    (event) => {
      if (event.target.id === "order") ordered = getCart();
    },
    true,
  );
  document.addEventListener("submit", (event) => {
    if (event.target.id !== "order" || !ordered.length) return;
    const id = get("#done").textContent.match(/AS-[0-9A-Z]+/)?.[0];
    if (id) pushEcommerce("purchase", ordered, { transaction_id: id });
    ordered = [];
  });

  const contactForm = get("#contact");
  if (contactForm)
    contactForm.addEventListener(
      "input",
      () => track("contact_form_start", { form_name: "contact" }),
      { once: true },
    );
  window.trackingReady = true;
})();
