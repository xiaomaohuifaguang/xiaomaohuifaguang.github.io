const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// 1. 拉取 GitHub 静态统计数据并同步渲染叙事句与概览面板
async function showGithubStats() {
  try {
    const res = await fetch('./data/github.json');
    if (!res.ok) return;
    const { repos, languages } = await res.json();
    if (typeof repos !== 'number' || !Array.isArray(languages)) return;

    const statRepos = document.getElementById('statRepos');
    const statLangs = document.getElementById('statLangs');
    const statsLine = document.getElementById('statsLine');
    if (statRepos) statRepos.textContent = repos;
    if (statLangs) statLangs.textContent = languages.join('、');
    if (statsLine) statsLine.hidden = false;

    const statReposBig = document.getElementById('statReposBig');
    const statLangPills = document.getElementById('statLangPills');
    const statsBoard = document.getElementById('statsBoard');
    if (statReposBig) statReposBig.textContent = repos;
    if (statLangPills) {
      statLangPills.replaceChildren(
        ...languages.map((lang) => {
          const item = document.createElement('li');
          item.textContent = lang;
          return item;
        }),
      );
    }
    if (statsBoard) statsBoard.hidden = false;
  } catch (err) {
    // 数据不可用时，只保留指向 GitHub 的链接
  }
}
showGithubStats();

// 2. 顶栏磨砂与昼夜色调自适应 + 当前区块高亮
const header = document.getElementById('siteHeader');
const duskBand = document.querySelector('.dusk');
const nightZone = document.getElementById('nightZone');

function syncHeader() {
  if (!header) return;
  const scrolled = window.scrollY > 36;
  header.classList.toggle('is-scrolled', scrolled);
  const headerHeight = header.offsetHeight || 64;
  if (duskBand) {
    const rect = duskBand.getBoundingClientRect();
    const inNight = rect.top + rect.height * 0.45 <= headerHeight;
    header.classList.toggle('is-night', inNight);
  } else if (nightZone) {
    const inNight = nightZone.getBoundingClientRect().top <= headerHeight;
    header.classList.toggle('is-night', inNight);
  }
}

syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });
window.addEventListener('resize', syncHeader, { passive: true });

const navLinks = [...document.querySelectorAll('.top nav a[href^="#"]')];
if (navLinks.length && 'IntersectionObserver' in window) {
  const linkById = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...linkById.keys()].map((id) => document.getElementById(id)).filter(Boolean);

  const navObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const activeLink = linkById.get(entry.target.id);
        navLinks.forEach((link) => {
          if (link === activeLink) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      }
    },
    { rootMargin: '-32% 0px -55% 0px' },
  );

  sections.forEach((sec) => navObserver.observe(sec));
}

// 3. 深夜发光小猫：进入视口点亮，点击可手动切换开关
const nightCat = document.getElementById('nightCat');
if (nightCat) {
  const setLit = (lit) => {
    nightCat.classList.toggle('lit', lit);
    nightCat.setAttribute('aria-pressed', String(lit));
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    setLit(true);
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setLit(true);
          observer.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    observer.observe(nightCat);
  }

  nightCat.addEventListener('click', () => {
    const next = !nightCat.classList.contains('lit');
    setLit(next);
  });
}

// 4. 一键复制（Developer.java 代码 & 邮箱地址）
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  textarea.remove();
}

document.querySelectorAll('[data-copy-target], [data-copy-text]').forEach((btn) => {
  const defaultLabel = btn.textContent;
  let timer = 0;

  btn.addEventListener('click', async () => {
    const targetSelector = btn.getAttribute('data-copy-target');
    const text = targetSelector
      ? document.querySelector(targetSelector)?.textContent?.trim()
      : btn.getAttribute('data-copy-text');
    if (!text) return;

    try {
      await copyText(text);
      btn.textContent = '已复制';
      btn.classList.add('is-copied');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        btn.textContent = defaultLabel;
        btn.classList.remove('is-copied');
      }, 2000);
    } catch (err) {
      // 剪贴板不可用时保持原状
    }
  });
});
