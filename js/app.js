// ===== Navbar scroll effect =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== Mobile nav toggle =====
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    navToggle.classList.toggle('active');
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        navToggle.classList.remove('active');
    });
});

// ===== Property card expand/collapse =====
function toggleProperty(id) {
    const card = document.getElementById(id);
    const wasExpanded = card.classList.contains('expanded');
    card.classList.toggle('expanded');

    // Initialize Swiper when first expanded
    if (!wasExpanded && !card.swiperInitialized) {
        initSwiper(card);
        card.swiperInitialized = true;
    }
}

// ===== Swiper initialization =====
function initSwiper(card) {
    const swiperEl = card.querySelector('.gallery-swiper');
    if (!swiperEl) return;

    new Swiper(swiperEl, {
        loop: true,
        spaceBetween: 0,
        pagination: {
            el: swiperEl.querySelector('.swiper-pagination'),
            clickable: true
        },
        navigation: {
            nextEl: swiperEl.querySelector('.swiper-button-next'),
            prevEl: swiperEl.querySelector('.swiper-button-prev')
        }
    });

    // Click to open lightbox
    swiperEl.querySelectorAll('.swiper-slide img').forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            openLightbox(img.src);
        });
    });
}

// ===== Lightbox =====
function openLightbox(src) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    lightboxImg.src = src;
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
});

// ===== Comments (localStorage) =====
const COMMENTS_KEY = 'ab_house_comments';

function getComments() {
    try {
        return JSON.parse(localStorage.getItem(COMMENTS_KEY)) || [];
    } catch {
        return [];
    }
}

function saveComments(comments) {
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
}

function renderComments() {
    const comments = getComments();
    const list = document.getElementById('commentsList');
    const empty = document.getElementById('commentsEmpty');

    if (comments.length === 0) {
        list.innerHTML = '';
        empty.style.display = 'block';
        return;
    }

    empty.style.display = 'none';
    list.innerHTML = comments.map(c => `
        <div class="comment-item">
            <div class="comment-header">
                <span class="comment-author">${escapeHtml(c.name)}</span>
                <span class="comment-time">${c.time}</span>
            </div>
            <div class="comment-text">${escapeHtml(c.text)}</div>
        </div>
    `).join('');
}

function submitComment() {
    const textInput = document.getElementById('commentText');
    const text = textInput.value.trim();

    if (!text) {
        textInput.focus();
        textInput.style.borderColor = '#e74c3c';
        setTimeout(() => textInput.style.borderColor = '', 1500);
        return;
    }

    const comments = getComments();
    comments.unshift({
        name: '匿名用户',
        text: text,
        time: formatDate(new Date())
    });
    saveComments(comments);
    renderComments();

    textInput.value = '';
}

function formatDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const h = String(date.getHours()).padStart(2, '0');
    const min = String(date.getMinutes()).padStart(2, '0');
    return `${y}-${m}-${d} ${h}:${min}`;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// ===== Contact Form =====
function submitContactForm(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.querySelector('[name="name"]').value.trim();
    const phone = form.querySelector('[name="phone"]').value.trim();
    const message = form.querySelector('[name="message"]').value.trim();

    if (!name || !phone || !message) return;

    // Store locally for now (can integrate Formspree later)
    const msgs = JSON.parse(localStorage.getItem('ab_house_messages') || '[]');
    msgs.unshift({ name, phone, message, time: formatDate(new Date()) });
    localStorage.setItem('ab_house_messages', JSON.stringify(msgs));

    // Show success feedback
    const btn = form.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = '已发送！房东会尽快联系您';
    btn.style.background = '#4CAF50';
    btn.disabled = true;

    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
        btn.disabled = false;
        form.reset();
    }, 3000);
}

// ===== Smooth scroll offset for fixed navbar =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const offset = 70;
            const top = target.getBoundingClientRect().top + window.pageYOffset - offset;
            window.scrollTo({ top, behavior: 'smooth' });
        }
    });
});

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
    renderComments();
});
