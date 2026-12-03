// Scroll animations
function initScrollAnimations() {
    const elements = document.querySelectorAll('.wow');
    const prefersReducedMotion = window.matchMedia
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        elements.forEach(element => element.classList.remove('wow'));
        return;
    }

    if (!('IntersectionObserver' in window)) {
        elements.forEach(element => element.classList.add('animated'));
        return;
    }

    const observer = new IntersectionObserver((entries, animationObserver) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const delay = entry.target.getAttribute('data-wow-delay');
            if (delay) entry.target.style.animationDelay = delay;

            entry.target.classList.add('animated');
            animationObserver.unobserve(entry.target);
        });
    });

    elements.forEach(element => observer.observe(element));
}

$(function() {
    initScrollAnimations();
    $(".rotate").textrotator();
});