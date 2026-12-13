(function () {
  document.documentElement.setAttribute('data-theme', 'light');
  document.addEventListener('DOMContentLoaded', () => {
    const circles = document.querySelectorAll('.venn-circle[data-pole]');
    const rows = document.querySelectorAll('.iki-clean-row[data-pole]');
    function setActive(pole) {
      circles.forEach((c) => c.classList.toggle('active', c.getAttribute('data-pole') === pole));
      rows.forEach((r) => r.classList.toggle('active', r.getAttribute('data-pole') === pole));
    }
    [...circles, ...rows].forEach((el) => {
      const pole = el.getAttribute('data-pole');
      el.addEventListener('mouseenter', () => setActive(pole));
      el.addEventListener('click', () => setActive(pole));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setActive(pole);
        }
      });
    });
  });
})();
