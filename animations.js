/**
 * Advanced Animations Engine
 * Premium micro-interactions and visual effects
 */

class AnimationsEngine {
    constructor() {
        this.particles = [];
        this.mouseX = 0;
        this.mouseY = 0;
        this.init();
    }

    init() {
        this.setupMouseTracking();
        this.setupParticleSystem();
        this.setupRippleEffects();
        this.setupMagneticButtons();
        this.setupTypewriterEffect();
        this.setupCounterAnimations();
        this.setupScrollAnimations();
        this.setupGlowTrail();
        console.log('✨ Advanced Animations Engine loaded');
    }

    // ===== MOUSE TRACKING =====
    setupMouseTracking() {
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;

            // Update CSS variables for cursor-based effects
            document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
            document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
        });
    }

    // ===== PARTICLE SYSTEM =====
    setupParticleSystem() {
        const canvas = document.createElement('canvas');
        canvas.id = 'particleCanvas';
        canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: -1;
            opacity: 0.6;
        `;
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d');

        const resize = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resize();
        window.addEventListener('resize', resize);

        // Create particles
        for (let i = 0; i < 50; i++) {
            this.particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 3 + 1,
                color: `hsla(${145 + Math.random() * 40}, 70%, 50%, ${Math.random() * 0.5 + 0.2})`
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            this.particles.forEach((p, i) => {
                // Update position
                p.x += p.vx;
                p.y += p.vy;

                // Mouse attraction
                const dx = this.mouseX - p.x;
                const dy = this.mouseY - p.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 200) {
                    p.vx += dx * 0.00005;
                    p.vy += dy * 0.00005;
                }

                // Bounce off edges
                if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

                // Draw particle
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = p.color;
                ctx.fill();

                // Draw connections
                this.particles.slice(i + 1).forEach(p2 => {
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < 100) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(45, 180, 100, ${0.2 * (1 - dist / 100)})`;
                        ctx.stroke();
                    }
                });
            });

            requestAnimationFrame(animate);
        };
        animate();
    }

    // ===== RIPPLE EFFECTS =====
    setupRippleEffects() {
        document.querySelectorAll('.model-card, .analyze-btn, .apply-optimization-btn, .suggestion-card').forEach(el => {
            el.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                ripple.className = 'ripple-effect';

                const rect = el.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;

                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: radial-gradient(circle, rgba(255,255,255,0.4) 0%, transparent 70%);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple-expand 0.6s ease-out forwards;
                    pointer-events: none;
                `;

                el.style.position = 'relative';
                el.style.overflow = 'hidden';
                el.appendChild(ripple);

                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add keyframes
        if (!document.getElementById('ripple-styles')) {
            const style = document.createElement('style');
            style.id = 'ripple-styles';
            style.textContent = `
                @keyframes ripple-expand {
                    to { transform: scale(2); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // ===== MAGNETIC BUTTONS =====
    setupMagneticButtons() {
        document.querySelectorAll('.analyze-btn, .apply-optimization-btn, .theme-toggle').forEach(btn => {
            btn.addEventListener('mousemove', (e) => {
                const rect = btn.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
            });

            btn.addEventListener('mouseleave', () => {
                btn.style.transform = '';
                btn.style.transition = 'transform 0.3s ease';
            });

            btn.addEventListener('mouseenter', () => {
                btn.style.transition = 'transform 0.1s ease';
            });
        });
    }

    // ===== TYPEWRITER EFFECT =====
    setupTypewriterEffect() {
        const agentMessage = document.getElementById('agentMessage');
        if (!agentMessage) return;

        // Store original update function
        const originalUpdateAgent = window.updateAIAgent;

        window.typewriterEffect = (element, html, speed = 10) => {
            // Parse HTML to text
            const temp = document.createElement('div');
            temp.innerHTML = html;
            const text = temp.textContent;

            element.innerHTML = '';
            const wrapper = document.createElement('p');
            wrapper.className = 'message-content typing';
            element.appendChild(wrapper);

            let i = 0;
            const type = () => {
                if (i < text.length) {
                    wrapper.textContent += text.charAt(i);
                    i++;
                    setTimeout(type, speed + Math.random() * 20);
                } else {
                    wrapper.classList.remove('typing');
                    // Re-apply HTML formatting
                    wrapper.innerHTML = html;
                }
            };
            type();
        };
    }

    // ===== COUNTER ANIMATIONS =====
    setupCounterAnimations() {
        window.animateCounter = (element, start, end, duration = 1000, suffix = '') => {
            const startTime = performance.now();

            const update = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Elastic easing
                const easeOut = 1 - Math.pow(1 - progress, 4);
                const current = start + (end - start) * easeOut;

                // Format number
                if (end < 1) {
                    element.textContent = current.toFixed(4) + suffix;
                } else if (end >= 100) {
                    element.textContent = Math.round(current) + suffix;
                } else {
                    element.textContent = current.toFixed(2) + suffix;
                }

                // Add pulse effect at certain thresholds
                if (progress > 0.5 && progress < 0.55) {
                    element.style.transform = 'scale(1.1)';
                    setTimeout(() => element.style.transform = '', 100);
                }

                if (progress < 1) {
                    requestAnimationFrame(update);
                }
            };

            requestAnimationFrame(update);
        };
    }

    // ===== SCROLL ANIMATIONS =====
    setupScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-visible');

                    // Stagger children animations
                    const children = entry.target.querySelectorAll('.animate-child');
                    children.forEach((child, i) => {
                        setTimeout(() => {
                            child.classList.add('animate-visible');
                        }, i * 100);
                    });
                }
            });
        }, { threshold: 0.1 });

        document.querySelectorAll('.metric-card, .suggestion-card, .saving-item').forEach(el => {
            el.classList.add('animate-on-scroll');
            observer.observe(el);
        });
    }

    // ===== GLOW TRAIL =====
    setupGlowTrail() {
        const trail = document.createElement('div');
        trail.id = 'glowTrail';
        trail.style.cssText = `
            position: fixed;
            width: 300px;
            height: 300px;
            background: radial-gradient(circle, rgba(45, 180, 100, 0.15) 0%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 0;
            transform: translate(-50%, -50%);
            transition: transform 0.1s ease-out, opacity 0.3s ease;
            opacity: 0;
        `;
        document.body.appendChild(trail);

        let isMoving = false;
        let moveTimeout;

        document.addEventListener('mousemove', (e) => {
            trail.style.left = e.clientX + 'px';
            trail.style.top = e.clientY + 'px';
            trail.style.opacity = '1';
            isMoving = true;

            clearTimeout(moveTimeout);
            moveTimeout = setTimeout(() => {
                trail.style.opacity = '0';
                isMoving = false;
            }, 200);
        });
    }

    // ===== CONFETTI EXPLOSION =====
    static confetti(x, y) {
        const colors = ['#2db864', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444'];
        const count = 50;

        for (let i = 0; i < count; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
                left: ${x}px;
                top: ${y}px;
                pointer-events: none;
                z-index: 9999;
            `;

            document.body.appendChild(particle);

            const angle = Math.random() * Math.PI * 2;
            const velocity = 5 + Math.random() * 10;
            const vx = Math.cos(angle) * velocity;
            const vy = Math.sin(angle) * velocity;
            const gravity = 0.3;
            const friction = 0.99;
            const rotation = Math.random() * 720 - 360;

            let px = x, py = y, pvx = vx, pvy = vy, opacity = 1;

            const animate = () => {
                pvx *= friction;
                pvy = pvy * friction + gravity;
                px += pvx;
                py += pvy;
                opacity -= 0.02;

                particle.style.left = px + 'px';
                particle.style.top = py + 'px';
                particle.style.opacity = opacity;
                particle.style.transform = `rotate(${rotation * (1 - opacity)}deg) scale(${opacity})`;

                if (opacity > 0) {
                    requestAnimationFrame(animate);
                } else {
                    particle.remove();
                }
            };

            requestAnimationFrame(animate);
        }
    }

    // ===== SUCCESS PULSE =====
    static successPulse(element) {
        element.style.animation = '';
        element.offsetHeight; // Trigger reflow
        element.style.animation = 'success-pulse 0.6s ease-out';

        setTimeout(() => {
            element.style.animation = '';
        }, 600);
    }

    // ===== SHAKE EFFECT =====
    static shake(element) {
        element.style.animation = 'shake 0.5s ease-out';
        setTimeout(() => element.style.animation = '', 500);
    }

    // ===== NUMBER MORPH =====
    static morphNumber(element, from, to, duration = 500) {
        const startTime = performance.now();

        const update = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Spring easing
            const spring = 1 - Math.cos(progress * Math.PI * 2) * Math.pow(1 - progress, 2);
            const current = from + (to - from) * spring;

            element.textContent = Math.round(current);
            element.style.transform = `scale(${1 + (1 - progress) * 0.2})`;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = to;
                element.style.transform = '';
            }
        };

        requestAnimationFrame(update);
    }
}

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', () => {
    window.animationsEngine = new AnimationsEngine();
});

// Add advanced animation styles
const advancedStyles = document.createElement('style');
advancedStyles.textContent = `
    /* Typing cursor */
    .typing::after {
        content: '|';
        animation: cursor-blink 0.7s infinite;
        color: var(--brand-green);
        font-weight: bold;
    }

    /* Success pulse */
    @keyframes success-pulse {
        0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(45, 180, 100, 0.7); }
        50% { transform: scale(1.02); box-shadow: 0 0 30px 10px rgba(45, 180, 100, 0.3); }
        100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(45, 180, 100, 0); }
    }

    /* Shake */
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-10px); }
        40% { transform: translateX(10px); }
        60% { transform: translateX(-5px); }
        80% { transform: translateX(5px); }
    }

    /* Animate on scroll */
    .animate-on-scroll {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .animate-on-scroll.animate-visible {
        opacity: 1;
        transform: translateY(0);
    }

    /* Glitch effect */
    .glitch {
        animation: glitch 0.3s ease-out;
    }

    @keyframes glitch {
        0% { transform: translate(0); filter: hue-rotate(0deg); }
        20% { transform: translate(-2px, 2px); filter: hue-rotate(90deg); }
        40% { transform: translate(2px, -2px); filter: hue-rotate(180deg); }
        60% { transform: translate(-2px, -2px); filter: hue-rotate(270deg); }
        80% { transform: translate(2px, 2px); filter: hue-rotate(360deg); }
        100% { transform: translate(0); filter: hue-rotate(0deg); }
    }

    /* 3D Card tilt */
    .tilt-card {
        transform-style: preserve-3d;
        perspective: 1000px;
    }

    .tilt-card:hover {
        transform: rotateY(5deg) rotateX(5deg);
    }

    /* Gradient border animation */
    .gradient-border {
        position: relative;
    }

    .gradient-border::before {
        content: '';
        position: absolute;
        inset: -2px;
        background: linear-gradient(45deg, #2db864, #3b82f6, #8b5cf6, #f59e0b, #2db864);
        background-size: 400% 400%;
        border-radius: inherit;
        z-index: -1;
        animation: gradient-rotate 3s linear infinite;
    }

    @keyframes gradient-rotate {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
    }

    /* Neon glow */
    .neon-glow {
        text-shadow: 
            0 0 5px currentColor,
            0 0 10px currentColor,
            0 0 20px currentColor,
            0 0 40px currentColor;
    }

    /* Liquid morph background */
    .liquid-bg {
        background: 
            radial-gradient(ellipse at 0% 0%, rgba(45, 180, 100, 0.3) 0%, transparent 50%),
            radial-gradient(ellipse at 100% 0%, rgba(59, 130, 246, 0.3) 0%, transparent 50%),
            radial-gradient(ellipse at 100% 100%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
            radial-gradient(ellipse at 0% 100%, rgba(245, 158, 11, 0.3) 0%, transparent 50%);
        animation: liquid-move 10s ease-in-out infinite;
    }

    @keyframes liquid-move {
        0%, 100% { background-position: 0% 0%, 100% 0%, 100% 100%, 0% 100%; }
        25% { background-position: 50% 0%, 100% 50%, 50% 100%, 0% 50%; }
        50% { background-position: 100% 0%, 100% 100%, 0% 100%, 0% 0%; }
        75% { background-position: 50% 50%, 50% 50%, 50% 50%, 50% 50%; }
    }

    /* Floating animation enhanced */
    .float-enhanced {
        animation: float-enhanced 6s ease-in-out infinite;
    }

    @keyframes float-enhanced {
        0%, 100% { transform: translateY(0) rotate(0deg); }
        25% { transform: translateY(-10px) rotate(2deg); }
        50% { transform: translateY(-5px) rotate(0deg); }
        75% { transform: translateY(-15px) rotate(-2deg); }
    }

    /* Blur in */
    .blur-in {
        animation: blur-in 0.5s ease-out forwards;
    }

    @keyframes blur-in {
        0% { filter: blur(10px); opacity: 0; transform: scale(1.1); }
        100% { filter: blur(0); opacity: 1; transform: scale(1); }
    }

    /* Electric border */
    .electric-border {
        position: relative;
        overflow: hidden;
    }

    .electric-border::after {
        content: '';
        position: absolute;
        inset: 0;
        background: linear-gradient(90deg, 
            transparent 0%, 
            rgba(45, 180, 100, 0.8) 50%, 
            transparent 100%);
        transform: translateX(-100%);
        animation: electric-slide 2s linear infinite;
    }

    @keyframes electric-slide {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
    }

    /* Metric value highlight */
    .metric-value {
        transition: all 0.3s ease;
    }

    .metric-value.updating {
        animation: value-update 0.5s ease-out;
    }

    @keyframes value-update {
        0% { transform: scale(1); filter: brightness(1); }
        50% { transform: scale(1.2); filter: brightness(1.5); }
        100% { transform: scale(1); filter: brightness(1); }
    }

    /* Holographic effect */
    .holographic {
        background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.1) 0%,
            rgba(255, 255, 255, 0.3) 25%,
            rgba(255, 255, 255, 0.1) 50%,
            rgba(255, 255, 255, 0.3) 75%,
            rgba(255, 255, 255, 0.1) 100%
        );
        background-size: 200% 200%;
        animation: holographic-shift 3s ease-in-out infinite;
    }

    @keyframes holographic-shift {
        0%, 100% { background-position: 0% 0%; }
        50% { background-position: 100% 100%; }
    }
`;
document.head.appendChild(advancedStyles);
