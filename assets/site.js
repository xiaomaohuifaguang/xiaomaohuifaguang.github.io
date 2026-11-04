const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

async function showGithubStats() {
  try {
    const res = await fetch('./data/github.json');
    if (!res.ok) return;
    const { repos, languages } = await res.json();
    document.getElementById('statRepos').textContent = repos;
    document.getElementById('statLangs').textContent = languages.join('、');
    document.getElementById('statsLine').hidden = false;
  } catch (err) {
    // 数据不可用时，只保留指向 GitHub 的链接
  }
}
showGithubStats();

const nightCat = document.getElementById('nightCat');
if (nightCat) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    nightCat.classList.add('lit');
  } else {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        nightCat.classList.add('lit');
        observer.disconnect();
      }
    }, { threshold: 0.55 });
    observer.observe(nightCat);
  }
}
