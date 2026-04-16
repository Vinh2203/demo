(function () {
  const article = document.querySelector('.article-content');
  const summaryList = document.querySelector('#summary-list');

  if (!article || !summaryList) {
    return;
  }

  const headings = Array.from(article.querySelectorAll('h2, h3')).filter(
    (heading) => !heading.closest('.faq-section, .sources-section, .related-section')
  );
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!headings.length) {
    summaryList.innerHTML = '<li>Aucune section</li>';
    return;
  }

  const slugify = (text) =>
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  headings.forEach((heading, index) => {
    if (!heading.id) {
      heading.id = `${slugify(heading.textContent || `section-${index + 1}`)}-${index + 1}`;
    }
    heading.style.scrollMarginTop = '88px';
  });

  const sections = [];
  const headingToGroup = new Map();
  let current = null;

  headings.forEach((heading) => {
    const tag = heading.tagName.toLowerCase();

    if (tag === 'h2') {
      current = { title: heading, children: [] };
      sections.push(current);
      return;
    }

    if (tag === 'h3' && current) {
      current.children.push(heading);
    }
  });

  const createLink = (heading, className = 'summary-link') => {
    const link = document.createElement('a');
    link.className = className;
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent ? heading.textContent.trim() : 'Section';
    return link;
  };

  const groups = [];

  sections.forEach((section, index) => {
    const hasChildren = section.children.length > 0;

    const li = document.createElement('li');
    li.className = 'summary-item summary-group';

    const row = document.createElement('div');
    row.className = 'summary-row';

    const mainLink = createLink(section.title, 'summary-link summary-link-main');
    mainLink.dataset.groupIndex = String(index);
    row.appendChild(mainLink);
    li.appendChild(row);

    let subList = null;

    if (hasChildren) {
      subList = document.createElement('ul');
      subList.className = 'summary-sublist';

      section.children.forEach((child) => {
        const childLi = document.createElement('li');
        childLi.className = 'summary-item nested';
        const childLink = createLink(child);
        childLink.dataset.groupIndex = String(index);
        childLi.appendChild(childLink);
        subList.appendChild(childLi);
        headingToGroup.set(child.id, index);
      });

      subList.hidden = index !== 0;
      li.appendChild(subList);
    }

    headingToGroup.set(section.title.id, index);

    groups.push({
      index,
      mainLink,
      subList,
      hasChildren,
      titleId: section.title.id,
    });

    summaryList.appendChild(li);
  });

  const setGroupOpen = (activeIndex) => {
    groups.forEach((group) => {
      if (!group.hasChildren || !group.subList) {
        return;
      }
      group.subList.hidden = group.index !== activeIndex;
    });
  };

  const setActiveLink = (id) => {
    summaryList.querySelectorAll('.summary-link').forEach((link) => {
      const isActive = link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (!section) {
      return;
    }

    section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${id}`);
  };

  summaryList.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLAnchorElement) || !target.classList.contains('summary-link')) {
      return;
    }

    event.preventDefault();

    const groupIndex = Number(target.dataset.groupIndex);
    if (!Number.isNaN(groupIndex)) {
      setGroupOpen(groupIndex);
    }

    const targetId = target.getAttribute('href')?.replace('#', '');
    if (targetId) {
      setActiveLink(targetId);
      scrollToSection(targetId);
    }
  });

  if (typeof window.IntersectionObserver === 'function') {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (!visible[0]) {
          return;
        }

        const id = visible[0].target.id;
        setActiveLink(id);

        const groupIndex = headingToGroup.get(id);
        if (typeof groupIndex === 'number') {
          setGroupOpen(groupIndex);
        }
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: [0.2, 0.5, 0.8],
      }
    );

    headings.forEach((heading) => {
      observer.observe(heading);
    });
  }

  if (headings[0]) {
    setActiveLink(headings[0].id);
    const groupIndex = headingToGroup.get(headings[0].id);
    if (typeof groupIndex === 'number') {
      setGroupOpen(groupIndex);
    }
  }

  console.log('Sommaire dynamique accordéon initialisé.');
})();

(function () {
  const mainImage = document.getElementById('gallery-main-image');
  const toggle = document.getElementById('transcript-toggle');
  const panel = document.getElementById('transcript-panel');

  if (!mainImage || !toggle || !panel) {
    return;
  }

  const setExpanded = (expanded) => {
    toggle.setAttribute('aria-expanded', String(expanded));
    panel.hidden = !expanded;
  };

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    setExpanded(!expanded);
  });
})();

(function () {
  const toggle = document.getElementById('podcast-transcript-toggle');
  const panel = document.getElementById('podcast-transcript-panel');

  if (!toggle || !panel) {
    return;
  }

  const setExpanded = (expanded) => {
    toggle.setAttribute('aria-expanded', String(expanded));
    panel.hidden = !expanded;
  };

  toggle.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    setExpanded(!expanded);
  });
})();

(function () {
  const mainImage = document.getElementById('gallery-main-image');
  const thumbs = Array.from(document.querySelectorAll('.thumb'));
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  const expandBtn = document.getElementById('gallery-expand');
  const dialog = document.getElementById('gallery-dialog');
  const dialogImage = document.getElementById('gallery-dialog-image');
  const closeBtn = document.getElementById('gallery-close');

  if (!mainImage || !thumbs.length || !prevBtn || !nextBtn) {
    return;
  }

  let currentIndex = thumbs.findIndex((thumb) => thumb.classList.contains('is-active'));
  if (currentIndex < 0) {
    currentIndex = 0;
  }

  const updateGallery = (index) => {
    currentIndex = (index + thumbs.length) % thumbs.length;

    thumbs.forEach((thumb, i) => {
      const active = i === currentIndex;
      thumb.classList.toggle('is-active', active);
      thumb.setAttribute('aria-selected', String(active));
    });

    const activeThumb = thumbs[currentIndex];
    const imageSrc = activeThumb.dataset.image;
    if (imageSrc) {
      mainImage.src = imageSrc;
      if (dialogImage) {
        dialogImage.src = imageSrc;
      }
    }
  };

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => updateGallery(index));
  });

  prevBtn.addEventListener('click', () => updateGallery(currentIndex - 1));
  nextBtn.addEventListener('click', () => updateGallery(currentIndex + 1));

  if (expandBtn && dialog && dialogImage && closeBtn) {
    expandBtn.addEventListener('click', () => {
      dialogImage.src = mainImage.src;
      if (typeof dialog.showModal === 'function') {
        dialog.showModal();
      } else {
        window.open(mainImage.src, '_blank', 'noopener,noreferrer');
      }
    });

    closeBtn.addEventListener('click', () => {
      dialog.close();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
  }

  updateGallery(currentIndex);
})();

(function () {
  const faqItems = Array.from(document.querySelectorAll('.faq-item'));
  if (!faqItems.length) {
    return;
  }

  const setFaqState = (item, open) => {
    const toggle = item.querySelector('.faq-toggle');
    const panel = item.querySelector('.faq-panel');
    if (!toggle || !panel) {
      return;
    }

    toggle.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    item.classList.toggle('is-open', open);
  };

  faqItems.forEach((item) => {
    const toggle = item.querySelector('.faq-toggle');
    if (!toggle) {
      return;
    }

    toggle.addEventListener('click', () => {
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';

      faqItems.forEach((other) => setFaqState(other, false));
      if (!isOpen) {
        setFaqState(item, true);
      }
    });
  });
})();
