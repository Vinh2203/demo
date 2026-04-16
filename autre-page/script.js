const tabs = document.querySelectorAll(".tab");
const chips = document.querySelectorAll("#chips button");
const featuredGrid = document.getElementById("featuredGrid");
const recentGrid = document.getElementById("recentGrid");
const recentPagination = document.getElementById("recentPagination");

const state = {
  activeType: "all",
  selectedTags: new Set(),
  currentPage: 1,
};

const FEATURED_COUNT = 2;
const RECENT_PAGE_SIZE = 12;
const ARTICLE_IMAGE = "../image1.jpg";

const baseArticles = [
  {
    title: "Mediaville Media lance l'evenement de l'annee du digital",
    excerpt: "Une initiative phare pour la filiere et les talents.",
    date: "02/04/2026",
    image: ARTICLE_IMAGE,
    type: "spotlight",
    tags: ["events", "support"],
  },
  {
    title: "Maitena Biraben et Alexandra Crucq changent le regard",
    excerpt: "Un article sur la visibilite des femmes de plus de 45 ans.",
    date: "02/04/2026",
    image: ARTICLE_IMAGE,
    type: "audiens",
    tags: ["support", "events"],
  },
  {
    title: "Etudes RH : les nouvelles attentes des equipes",
    excerpt: "Panorama des pratiques RH et leviers d'engagement.",
    date: "01/04/2026",
    image: ARTICLE_IMAGE,
    type: "protection",
    tags: ["studies", "regulation"],
  },
  {
    title: "Accompagnement client : methode et impact",
    excerpt: "Retour d'experience terrain des conseillers Audiens.",
    date: "31/03/2026",
    image: ARTICLE_IMAGE,
    type: "audiens",
    tags: ["support", "offers"],
  },
  {
    title: "Prevention sante : actions cles en entreprise",
    excerpt: "Des actions concretes pour le bien-etre des salaries.",
    date: "30/03/2026",
    image: ARTICLE_IMAGE,
    type: "wellbeing",
    tags: ["wellbeing", "support"],
  },
  {
    title: "Reglementation : ce qui change cette annee",
    excerpt: "Le point sur les evolutions a anticiper.",
    date: "28/03/2026",
    image: ARTICLE_IMAGE,
    type: "protection",
    tags: ["regulation", "offers"],
  },
  {
    title: "Innovation IA : opportunites pour les DRH",
    excerpt: "Cas d'usage operationnels et points de vigilance.",
    date: "27/03/2026",
    image: ARTICLE_IMAGE,
    type: "spotlight",
    tags: ["innovation", "studies"],
  },
  {
    title: "Podcast RH : attirer et fideliser les talents",
    excerpt: "Un format court pour les enjeux de recrutement.",
    date: "25/03/2026",
    image: ARTICLE_IMAGE,
    type: "audiens",
    tags: ["events", "support"],
  },
  {
    title: "Evenement Audiens : retour d'experience",
    excerpt: "Synthese des moments forts et enseignements.",
    date: "24/03/2026",
    image: ARTICLE_IMAGE,
    type: "audiens",
    tags: ["events", "rse"],
  },
  {
    title: "RSE et protection sociale : enjeux actuels",
    excerpt: "Integrer les impacts sociaux dans les politiques RH.",
    date: "22/03/2026",
    image: ARTICLE_IMAGE,
    type: "protection",
    tags: ["rse", "regulation"],
  },
  {
    title: "Webinaire RH : replay et ressources",
    excerpt: "Supports telechargeables et conseils d'application.",
    date: "21/03/2026",
    image: ARTICLE_IMAGE,
    type: "wellbeing",
    tags: ["events", "wellbeing"],
  },
  {
    title: "Offres et services : panorama 2026",
    excerpt: "Une vue d'ensemble des dispositifs disponibles.",
    date: "20/03/2026",
    image: ARTICLE_IMAGE,
    type: "protection",
    tags: ["offers", "studies"],
  },
];

// 3x more content to make pagination meaningful while keeping category/tag balance.
const articles = Array.from({ length: 3 }, (_, batchIndex) =>
  baseArticles.map((article) => ({
    ...article,
    title: batchIndex === 0 ? article.title : `${article.title} (Edition ${batchIndex + 1})`,
  }))
).flat();

function buildCard(item, large = false) {
  return `
    <article class="card ${large ? "card-lg" : ""}">
      <img src="${item.image}" alt="">
      <div class="card-body">
        <p class="meta">${large ? "Par Audiens" : "Publie le"} â€¢ ${item.date}</p>
        <h4>${item.title}</h4>
        <p>${item.excerpt}</p>
      </div>
    </article>
  `;
}

function renderFeatured(list) {
  const featured = list.slice(0, 2);
  if (!featured.length) {
    featuredGrid.innerHTML = '<p class="meta">Aucun contenu pour ce filtre.</p>';
    return;
  }
  featuredGrid.innerHTML = featured.map((item) => buildCard(item, true)).join("");
}

function renderRecent(list) {
  const start = FEATURED_COUNT + (state.currentPage - 1) * RECENT_PAGE_SIZE;
  const end = start + RECENT_PAGE_SIZE;
  const recent = list.slice(start, end);
  if (!recent.length) {
    recentGrid.innerHTML = '<p class="meta">Aucun contenu recent pour ce filtre.</p>';
    return;
  }
  recentGrid.innerHTML = recent.map((item) => buildCard(item, false)).join("");
}

function buildPaginationItems(totalPages) {
  if (totalPages <= 1) {
    return ['<button type="button" class="page-btn active" aria-current="page">1</button>'];
  }

  const pages = [];
  const current = state.currentPage;
  const maxVisible = 4;
  const start = Math.max(1, current - 1);
  const end = Math.min(totalPages, start + maxVisible - 1);

  for (let page = start; page <= end; page += 1) {
    pages.push(
      `<button type="button" class="page-btn ${page === current ? "active" : ""}" ${page === current ? 'aria-current="page"' : ""} data-page="${page}">${page}</button>`
    );
  }

  if (end < totalPages) {
    pages.push('<span class="page-ellipsis" aria-hidden="true">â€¦</span>');
    pages.push(`<button type="button" class="page-btn" data-page="${totalPages}">${totalPages}</button>`);
  }

  return pages;
}

function renderPagination(list) {
  if (!recentPagination) return;

  const recentTotal = Math.max(list.length - FEATURED_COUNT, 0);
  const totalPages = Math.max(1, Math.ceil(recentTotal / RECENT_PAGE_SIZE));
  if (state.currentPage > totalPages) state.currentPage = totalPages;

  const prevDisabled = state.currentPage <= 1;
  const nextDisabled = state.currentPage >= totalPages;
  const items = buildPaginationItems(totalPages).join("");

  recentPagination.innerHTML = `
    <button type="button" class="pager-nav" aria-label="Page precedente" data-nav="prev" ${prevDisabled ? "disabled" : ""}>â€¹</button>
    ${items}
    <button type="button" class="pager-nav" aria-label="Page suivante" data-nav="next" ${nextDisabled ? "disabled" : ""}>â€º</button>
  `;
}

function getFilteredArticles() {
  let result = articles;

  if (state.activeType !== "all") {
    result = result.filter((item) => item.type === state.activeType);
  }

  if (state.selectedTags.size) {
    const activeTags = [...state.selectedTags];
    result = result.filter((item) => activeTags.every((tag) => item.tags.includes(tag)));
  }

  return result;
}

function refreshView() {
  const filtered = getFilteredArticles();
  renderPagination(filtered);
  renderFeatured(filtered);
  renderRecent(filtered);
}

function setTopFilter(typeKey) {
  state.activeType = typeKey;
  state.currentPage = 1;
  tabs.forEach((tab) => {
    const isActive = tab.dataset.filter === typeKey;
    tab.classList.toggle("active", isActive);
    tab.setAttribute("aria-selected", String(isActive));
  });
  refreshView();
}

function toggleTagFilter(tagKey) {
  if (state.selectedTags.has(tagKey)) {
    state.selectedTags.delete(tagKey);
  } else {
    state.selectedTags.add(tagKey);
  }

  state.currentPage = 1;
  chips.forEach((chip) => {
    const isActive = state.selectedTags.has(chip.dataset.filter || "");
    chip.classList.toggle("active", isActive);
    chip.setAttribute("aria-pressed", String(isActive));
  });

  refreshView();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    setTopFilter(tab.dataset.filter || "all");
  });
});

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    toggleTagFilter(chip.dataset.filter || "");
  });
});

setTopFilter("all");

if (recentPagination) {
  recentPagination.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const nav = target.getAttribute("data-nav");
    if (nav === "prev") {
      state.currentPage = Math.max(1, state.currentPage - 1);
      refreshView();
      return;
    }
    if (nav === "next") {
      state.currentPage += 1;
      refreshView();
      return;
    }

    const pageAttr = target.getAttribute("data-page");
    if (pageAttr) {
      const nextPage = Number(pageAttr);
      if (!Number.isNaN(nextPage) && nextPage > 0) {
        state.currentPage = nextPage;
        refreshView();
      }
    }
  });
}

if (window.jQuery && typeof window.jQuery.fn.slick === "function") {
  const $themesSlider = window.jQuery("#themesSlider");
  if ($themesSlider.length && !$themesSlider.hasClass("slick-initialized")) {
    const $themesArrows = window.jQuery("#themesArrows");
    const $themesDots = window.jQuery("#themesDots");
    $themesSlider.slick({
      slidesToShow: 4,
      slidesToScroll: 1,
      infinite: false,
      arrows: true,
      dots: true,
      adaptiveHeight: false,
      appendArrows: $themesArrows,
      appendDots: $themesDots,
      prevArrow: '<button type="button" class="slick-prev" aria-label="Precedent">â€¹</button>',
      nextArrow: '<button type="button" class="slick-next" aria-label="Suivant">â€º</button>',
      responsive: [
        { breakpoint: 1280, settings: { slidesToShow: 3 } },
        { breakpoint: 980, settings: { slidesToShow: 2 } },
        { breakpoint: 640, settings: { slidesToShow: 1 } },
      ],
    });
  }
}

