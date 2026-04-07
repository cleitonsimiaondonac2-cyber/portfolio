// Navigation
const navLinks = document.querySelectorAll('.nav-link, .nav-logo');
const sections = document.querySelectorAll('.section');
const navToggle = document.querySelector('.nav-toggle');
const navLinksContainer = document.querySelector('.nav-links');

function showSection(page) {
  sections.forEach(function (s) {
    s.classList.remove('active');
  });
  navLinks.forEach(function (l) {
    l.classList.remove('active');
  });

  var target = document.getElementById(page);
  if (target) target.classList.add('active');

  var activeLink = document.querySelector('.nav-link[data-page="' + page + '"]');
  if (activeLink) activeLink.classList.add('active');

  window.scrollTo(0, 0);

  // Close mobile menu
  navLinksContainer.classList.remove('open');

  return false;
}

// Make function global for onclick attributes
window.showSection = showSection;

navLinks.forEach(function (link) {
  link.addEventListener('click', function (e) {
    e.preventDefault();
    var page = this.getAttribute('data-page');
    if (page) showSection(page);
  });
});

// Mobile toggle
if (navToggle) {
  navToggle.addEventListener('click', function () {
    navLinksContainer.classList.toggle('open');
  });
}

// Close mobile menu on outside click
document.addEventListener('click', function (e) {
  if (!e.target.closest('.navbar') && navLinksContainer.classList.contains('open')) {
    navLinksContainer.classList.remove('open');
  }
});

// Filter bar on projects page
var filterBtns = document.querySelectorAll('.filter-btn');
var filteredCards = document.querySelectorAll('#all-projects-grid .card');

filterBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    var filter = this.getAttribute('data-filter');

    filterBtns.forEach(function (b) { b.classList.remove('active'); });
    this.classList.add('active');

    filteredCards.forEach(function (card) {
      var cat = card.getAttribute('data-category');
      if (filter === 'all' || cat === filter) {
        card.style.display = '';
      } else {
        card.style.display = 'none';
      }
    });
  });
});

// Contact form -> WhatsApp
function sendForm(event) {
  event.preventDefault();
  var form = event.target;
  var name = form.name.value.trim();
  var email = form.email.value.trim();
  var message = form.message.value.trim();

  var body = 'Nome: ' + name + '\nEmail: ' + email + '\n\n' + message;
  var url = 'https://wa.me/258875157669?text=' + encodeURIComponent(body);
  window.open(url, '_blank');
  form.reset();
}
