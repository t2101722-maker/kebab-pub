(function () {
  "use strict";

  document.documentElement.classList.add("js");

  var PHONE = "77007574152";

  /* Header state */
  var bar = document.getElementById("bar");
  function onScroll() {
    if (!bar) return;
    bar.classList.toggle("is-stuck", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile navigation */
  var nav = document.getElementById("nav");
  var toggle = document.querySelector(".bar__toggle");
  if (nav && toggle && bar) {
    var setNav = function (open) {
      nav.classList.toggle("is-open", open);
      bar.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    };
    toggle.addEventListener("click", function () {
      setNav(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && nav.classList.contains("is-open")) setNav(false);
    });
  }

  /* Menu tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  });

  function selectTab(tab, focus) {
    tabs.forEach(function (t, i) {
      var active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.tabIndex = active ? 0 : -1;
      if (panels[i]) panels[i].hidden = !active;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      selectTab(tab, false);
    });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        selectTab(next, true);
      }
    });
  });

  /* Scroll reveal */
  var reveals = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var pending = reveals.slice();
  var ticking = false;

  function revealCheck() {
    ticking = false;
    var limit = window.innerHeight * 0.96;
    pending = pending.filter(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < limit) {
        el.classList.add("in");
        return false;
      }
      return true;
    });
  }

  function onRevealScroll() {
    if (!ticking && pending.length) {
      ticking = true;
      window.requestAnimationFrame(revealCheck);
    }
  }

  if (pending.length) {
    revealCheck();
    window.addEventListener("scroll", onRevealScroll, { passive: true });
    window.addEventListener("resize", onRevealScroll);
  }

  /* Roulette */
  var dishes = [
    { name: "Шашлык из баранины", price: "2 890 ₸", cat: "шашлыки на углях" },
    { name: "Антрекот", price: "3 390 ₸", cat: "шашлыки на углях" },
    { name: "Бэйби-кебаб", price: "2 390 ₸", cat: "шашлыки на углях" },
    { name: "Люля-кебаб", price: "2 390 ₸", cat: "шашлыки на углях" },
    { name: "Кебаб фри", price: "2 490 ₸", cat: "блюда востока" },
    { name: "Казан-кебаб", price: "3 490 ₸", cat: "блюда востока" },
    { name: "Курица «Пенелопа»", price: "2 990 ₸", cat: "вторые блюда" },
    { name: "Хачапури по-аджарски", price: "2 690 ₸", cat: "выпечка" },
    { name: "Стейк Рибай с гарниром", price: "4 500 ₸", cat: "мангал" },
    { name: "Жареный донер с курицей", price: "1 790 ₸", cat: "донеры" },
    { name: "Фирменные чипсы", price: "590 ₸", cat: "закуски к пиву" },
    { name: "Пивной сет «Жареный»", price: "5 990 ₸", cat: "на 5–6 персон" }
  ];

  var roulette = document.getElementById("roulette");
  var spinBtn = document.getElementById("roulette-spin");
  var dishEl = document.getElementById("roulette-dish");
  var metaEl = document.getElementById("roulette-meta");
  var orderEl = document.getElementById("roulette-order");

  function orderLink(dish) {
    var text =
      "Здравствуйте! Хочу заказать в Kebab Pub: " +
      dish.name +
      " (" +
      dish.price +
      ").";
    return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text);
  }

  function showDish(dish) {
    dishEl.textContent = dish.name;
    metaEl.textContent = dish.price + " · " + dish.cat;
    orderEl.href = orderLink(dish);
    orderEl.textContent = "Заказать «" + dish.name + "» в WhatsApp";
  }

  if (roulette && spinBtn && dishEl && metaEl && orderEl) {
    orderEl.href = orderLink(dishes[0]);
    var spinning = false;
    var lastIndex = 0;

    spinBtn.addEventListener("click", function () {
      if (spinning) return;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        var pick = Math.floor(Math.random() * dishes.length);
        showDish(dishes[pick]);
        return;
      }
      spinning = true;
      spinBtn.disabled = true;
      spinBtn.textContent = "Крутим…";
      roulette.classList.add("is-spinning");

      var start = performance.now();
      var duration = 1500 + Math.random() * 600;
      var target = Math.floor(Math.random() * dishes.length);
      if (target === lastIndex) target = (target + 1) % dishes.length;

      function frame(now) {
        var t = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        var idx = Math.floor(eased * (dishes.length * 3) + target) % dishes.length;
        dishEl.textContent = dishes[idx].name;
        metaEl.textContent = dishes[idx].price + " · " + dishes[idx].cat;
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          lastIndex = target;
          showDish(dishes[target]);
          roulette.classList.remove("is-spinning");
          spinBtn.disabled = false;
          spinBtn.textContent = "Крутить ещё";
          spinning = false;
        }
      }
      requestAnimationFrame(frame);
    });
  }
})();
