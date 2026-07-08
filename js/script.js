/* 
 * 7 Mistakes I Made While Traveling (So You Don't Have To)
 * Core Interactivity JS - Checklist state, Lightbox gallery, FAQ search, and Budget Calculator
 */

document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileMenu();
  initInteractiveChecklists();
  initBudgetCalculator();
  initFAQAccordion();
  initLightboxGallery();
  initNewsletterForm();
});

/* ==========================================================================
   Sticky Header
   ========================================================================== */
function initStickyHeader() {
  const header = document.querySelector('.site-header');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });
}

/* ==========================================================================
   Mobile Burger Menu
   ========================================================================== */
function initMobileMenu() {
  const burger = document.querySelector('.burger-menu');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  burger.addEventListener('click', () => {
    burger.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });
}

/* ==========================================================================
   Interactive Checklists (LocalStorage Persistence & Progress Tracking)
   ========================================================================== */
function initInteractiveChecklists() {
  const checklists = [
    { id: 'packing', progressId: 'packing-progress', storageKey: 'mistakes_packing_checklist' },
    { id: 'pretrip', progressId: 'pretrip-progress', storageKey: 'mistakes_pretrip_checklist' }
  ];

  checklists.forEach(list => {
    const listContainer = document.getElementById(list.id);
    if (!listContainer) return;

    const checkboxes = listContainer.querySelectorAll('input[type="checkbox"]');
    const progressBar = document.getElementById(list.progressId);
    
    // Load saved states from LocalStorage
    const savedStates = JSON.parse(localStorage.getItem(list.storageKey)) || {};

    checkboxes.forEach((cb, idx) => {
      // Restore state
      if (savedStates[idx] !== undefined) {
        cb.checked = savedStates[idx];
      }

      // Add click listeners to container items to trigger checkboxes
      const itemRow = cb.closest('.checklist-item');
      itemRow.addEventListener('click', (e) => {
        if (e.target.tagName !== 'INPUT') {
          cb.checked = !cb.checked;
          cb.dispatchEvent(new Event('change'));
        }
      });

      // Change listener
      cb.addEventListener('change', () => {
        savedStates[idx] = cb.checked;
        localStorage.setItem(list.storageKey, JSON.stringify(savedStates));
        updateProgress(checkboxes, progressBar);
      });
    });

    // Initial progress bar render
    updateProgress(checkboxes, progressBar);
  });
}

function updateProgress(checkboxes, progressBar) {
  if (!progressBar) return;
  const total = checkboxes.length;
  if (total === 0) return;
  const checked = Array.from(checkboxes).filter(cb => cb.checked).length;
  const percentage = Math.round((checked / total) * 100);
  progressBar.style.width = `${percentage}%`;
  
  const textContainer = progressBar.closest('.checklist-header')?.querySelector('.checklist-progress-text');
  if (textContainer) {
    textContainer.textContent = `${percentage}% Done (${checked}/${total})`;
  }
}

/* ==========================================================================
   Interactive Travel Budget Calculator
   ========================================================================== */
function initBudgetCalculator() {
  const inputs = ['calc-accom', 'calc-transit', 'calc-activities', 'calc-meals', 'calc-buffer'];
  const calcButton = document.getElementById('calc-trigger');
  const resultDisplay = document.getElementById('calc-total-display');

  if (!resultDisplay) return;

  function calculateFirstDay() {
    const accom = parseFloat(document.getElementById('calc-accom').value) || 0;
    const transit = parseFloat(document.getElementById('calc-transit').value) || 0;
    const activities = parseFloat(document.getElementById('calc-activities').value) || 0;
    
    // Meal costs tier calculations
    const mealTier = document.getElementById('calc-meals').value;
    let meals = 500; // Default budget
    if (mealTier === 'mid') meals = 1200;
    if (mealTier === 'high') meals = 3500;

    const subtotal = accom + transit + activities + meals;

    // Buffer percentage calculation
    const bufferPercent = parseFloat(document.getElementById('calc-buffer').value) || 0.10;
    const total = Math.round(subtotal * (1 + bufferPercent));

    // Animate the text display count-up
    animateValue(resultDisplay, parseInt(resultDisplay.textContent.replace(/[^\d]/g, '')) || 0, total, 400);
  }

  // Bind change/input listeners to perform dynamic calculation
  inputs.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', calculateFirstDay);
      el.addEventListener('change', calculateFirstDay);
    }
  });

  // Also bind trigger button if clicked
  if (calcButton) {
    calcButton.addEventListener('click', (e) => {
      e.preventDefault();
      calculateFirstDay();
    });
  }

  // Run calculation initially
  calculateFirstDay();
}

// Simple counter animation
function animateValue(obj, start, end, duration) {
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    const value = Math.floor(progress * (end - start) + start);
    obj.innerHTML = `₹${value.toLocaleString('en-IN')}`;
    if (progress < 1) {
      window.requestAnimationFrame(step);
    }
  };
  window.requestAnimationFrame(step);
}

/* ==========================================================================
   Collapsible FAQ Accordion with Search Filter
   ========================================================================== */
function initFAQAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  const searchInput = document.getElementById('faq-search-input');
  const noResults = document.getElementById('faq-no-results-msg');

  // Toggle Accordion Click Handling
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answerPanel = item.querySelector('.faq-answer');

    questionBtn.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all open panels
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        otherItem.querySelector('.faq-answer').style.maxHeight = null;
      });

      // Toggle clicked panel
      if (!isActive) {
        item.classList.add('active');
        answerPanel.style.maxHeight = answerPanel.scrollHeight + 'px';
      }
    });
  });

  // Instant Search Filter logic
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      let visibleCount = 0;

      faqItems.forEach(item => {
        const questionText = item.querySelector('.faq-question').textContent.toLowerCase();
        const answerText = item.querySelector('.faq-answer-inner').textContent.toLowerCase();

        if (questionText.includes(query) || answerText.includes(query)) {
          item.style.display = 'block';
          visibleCount++;
        } else {
          item.style.display = 'none';
          // Close if it was open while search hid it
          item.classList.remove('active');
          item.querySelector('.faq-answer').style.maxHeight = null;
        }
      });

      if (visibleCount === 0) {
        noResults.style.display = 'block';
      } else {
        noResults.style.display = 'none';
      }
    });
  }
}

/* ==========================================================================
   Lightbox Gallery with Navigation Controls
   ========================================================================== */
function initLightboxGallery() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('gallery-lightbox');
  
  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector('.lightbox-img');
  const lightboxTitle = lightbox.querySelector('.lightbox-title');
  const lightboxDesc = lightbox.querySelector('.lightbox-desc');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');

  let currentIndex = 0;
  const imagesData = [];

  // Parse details from image DOM nodes
  galleryItems.forEach((item, index) => {
    const img = item.querySelector('img');
    const title = item.querySelector('.gallery-title')?.textContent || '';
    const desc = item.querySelector('.gallery-desc')?.textContent || '';
    
    imagesData.push({
      src: img.dataset.src || img.src,
      title: title,
      desc: desc
    });

    item.addEventListener('click', () => {
      openLightbox(index);
    });
  });

  function openLightbox(index) {
    currentIndex = index;
    updateLightboxContent();
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden'; // Lock background scroll
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = ''; // Restore background scroll
  }

  function navigateLightbox(dir) {
    currentIndex = (currentIndex + dir + imagesData.length) % imagesData.length;
    updateLightboxContent();
  }

  function updateLightboxContent() {
    const data = imagesData[currentIndex];
    lightboxImg.src = data.src;
    lightboxTitle.textContent = data.title;
    lightboxDesc.textContent = data.desc;
  }

  // Event Listeners
  closeBtn.addEventListener('click', closeLightbox);
  prevBtn.addEventListener('click', () => navigateLightbox(-1));
  nextBtn.addEventListener('click', () => navigateLightbox(1));

  // Close lightbox on clicking backdrop
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
      closeLightbox();
    }
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      navigateLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      navigateLightbox(1);
    }
  });
}

/* ==========================================================================
   Newsletter Subscription Handling
   ========================================================================== */
function initNewsletterForm() {
  const form = document.getElementById('newsletter-sub-form');
  const input = document.getElementById('newsletter-email');
  const msg = document.getElementById('newsletter-message');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = input.value.trim();

    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!emailRegex.test(email)) {
      msg.textContent = 'Please enter a valid email address.';
      msg.className = 'newsletter-msg error';
      return;
    }

    // Simulate network submission
    msg.textContent = 'Submitting your subscription...';
    msg.className = 'newsletter-msg';
    
    setTimeout(() => {
      msg.textContent = 'Success! Thank you for subscribing to our travel letters.';
      msg.className = 'newsletter-msg success';
      input.value = '';
    }, 1200);
  });
}
