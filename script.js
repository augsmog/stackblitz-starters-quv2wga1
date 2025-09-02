// The Educated Gamer - Main JavaScript
// This file handles functionality for both landing page and dashboard

// Check which page we're on
const isLandingPage =
  window.location.pathname === '/' ||
  window.location.pathname.includes('index.html');
const isDashboard = window.location.pathname.includes('dashboard.html');

// Common functionality
document.addEventListener('DOMContentLoaded', function () {
  console.log('The Educated Gamer initialized');

  if (isLandingPage) {
    initLandingPage();
  } else if (isDashboard) {
    initDashboard();
  }
});

// Landing Page Functions
function initLandingPage() {
  // Navbar scroll effect
  window.addEventListener('scroll', function () {
    const navbar = document.getElementById('navbar');
    if (navbar) {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }
  });

  // Filter tabs functionality
  const filterTabs = document.querySelectorAll('.filter-tab');
  filterTabs.forEach((tab) => {
    tab.addEventListener('click', function () {
      filterTabs.forEach((t) => t.classList.remove('active'));
      this.classList.add('active');
      filterGames(this.textContent);
    });
  });

  // Search functionality
  const searchInput = document.querySelector('.search-input');
  const searchBtn = document.querySelector('.search-btn');

  if (searchInput) {
    searchInput.addEventListener('keyup', function (e) {
      if (e.key === 'Enter') {
        searchGames(this.value);
      }
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', function () {
      const searchValue = document.querySelector('.search-input').value;
      searchGames(searchValue);
    });
  }

  // Game card interactions
  document.querySelectorAll('.game-card').forEach((card) => {
    card.addEventListener('click', function () {
      const gameTitle = this.querySelector('.game-title').textContent;
      console.log('Opening detailed review for:', gameTitle);
      // In production, navigate to detailed review page
    });
  });

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    });
  });

  // Animate stats on scroll
  animateStatsOnScroll();
}

// Dashboard Functions
function initDashboard() {
  console.log('Dashboard initialized');

  // Tab switching
  window.switchTab = function (tabName) {
    document.querySelectorAll('.tab').forEach((tab) => {
      tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-content').forEach((content) => {
      content.classList.remove('active');
    });

    event.target.classList.add('active');
    const tabContent = document.getElementById(tabName);
    if (tabContent) {
      tabContent.classList.add('active');
    }
  };

  // Modal functionality
  window.openModal = function () {
    const modal = document.getElementById('platformModal');
    if (modal) {
      modal.classList.add('active');
    }
  };

  window.closeModal = function () {
    const modal = document.getElementById('platformModal');
    if (modal) {
      modal.classList.remove('active');
    }
  };

  // Platform connection
  window.handlePlatformConnect = function (event) {
    event.preventDefault();

    const platform = document.getElementById('platformSelect').value;
    const accountId = document.getElementById('accountId').value;
    const apiKey = document.getElementById('apiKey').value;

    console.log('Connecting to platform:', {
      platform,
      accountId,
      apiKey: apiKey ? '***' : 'none',
    });

    alert(
      `Platform connection initiated for ${platform}. You'll receive a confirmation once the connection is established.`
    );
    closeModal();
    event.target.reset();
  };

  // Platform details
  window.showPlatformDetails = function (platform) {
    console.log('Showing details for:', platform);
  };

  // Initialize dashboard data
  updateDashboardData();

  // Set up periodic refresh
  setInterval(updateDashboardData, 300000); // Every 5 minutes

  // Modal close on outside click
  const modal = document.getElementById('platformModal');
  if (modal) {
    modal.addEventListener('click', function (e) {
      if (e.target === this) {
        closeModal();
      }
    });
  }
}

// Helper Functions
function filterGames(filter) {
  console.log('Filtering games by:', filter);
  // Implement filtering logic here
}

function searchGames(query) {
  console.log('Searching for:', query);
  // Implement search logic here
}

function updateDashboardData() {
  console.log('Updating dashboard data...');
  // Fetch and update dashboard data
}

function animateStatsOnScroll() {
  const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px',
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateValue(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('.stat-number').forEach((stat) => {
    observer.observe(stat);
  });
}

function animateValue(elem) {
  const endValue = elem.textContent;
  const isPercentage = endValue.includes('%');
  const numericValue = parseInt(endValue.replace(/[^0-9]/g, ''));
  let current = 0;
  const increment = numericValue / 50;
  const timer = setInterval(() => {
    current += increment;
    if (current >= numericValue) {
      current = numericValue;
      clearInterval(timer);
    }
    elem.textContent = isPercentage
      ? Math.floor(current) + '%'
      : Math.floor(current).toLocaleString();
  }, 30);
}

// Educational Score Calculation
function calculateEducationalScore(gameData) {
  const factors = {
    problemSolving: gameData.problemSolving || 0,
    creativity: gameData.creativity || 0,
    collaboration: gameData.collaboration || 0,
    criticalThinking: gameData.criticalThinking || 0,
    academicContent: gameData.academicContent || 0,
  };

  const weights = {
    problemSolving: 0.25,
    creativity: 0.2,
    collaboration: 0.15,
    criticalThinking: 0.25,
    academicContent: 0.15,
  };

  let score = 0;
  for (let factor in factors) {
    score += factors[factor] * weights[factor];
  }

  return Math.round(score);
}

// Export for use in other scripts if needed
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateEducationalScore,
    filterGames,
    searchGames,
  };
}
