/**
 * Main Three.js scene: starfield + holographic earth + particles
 * + contact form API + resume download + UI helpers
 */

// ========== Modal ==========
function openModal(title, tech, desc, githubLink, liveLink) {
    document.getElementById('m-title').innerText = title;
    document.getElementById('m-tech').innerText = 'Stack: ' + tech;
    document.getElementById('m-desc').innerText = desc;

    const github = document.getElementById('m-github');
    github.href = githubLink || 'https://github.com/kumardharun607';
    github.style.display = 'inline-flex';

    const live = document.getElementById('m-link');
    live.href = liveLink || '#';
    live.style.display = liveLink ? 'inline-flex' : 'none';

    document.getElementById('projectModal').style.display = 'flex';
}
function closeModal() {
    document.getElementById('projectModal').style.display = 'none';
}
window.addEventListener('click', (e) => {
    if (e.target.id === 'projectModal') closeModal();
});

// ========== Contact form → Spring Boot API ==========
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const sendBtn = document.getElementById('sendBtn');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('cName').value.trim();
        const email = document.getElementById('cEmail').value.trim();
        const message = document.getElementById('cMessage').value.trim();

        if (!name || !email || !message) {
            formStatus.textContent = 'Please fill all fields.';
            formStatus.className = 'form-status error';
            return;
        }

        sendBtn.disabled = true;
        sendBtn.querySelector('span').textContent = 'Sending...';
        formStatus.textContent = '';
        formStatus.className = 'form-status';

        try {
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, message })
            });
            const data = await res.json();
            if (res.ok && data.success) {
                formStatus.textContent = data.message || 'Message sent successfully!';
                formStatus.className = 'form-status success';
                contactForm.reset();
                if (window.portfolioRobot) window.portfolioRobot.setMode('wave');
            } else {
                formStatus.textContent = data.message || 'Failed to send. Try again or email directly.';
                formStatus.className = 'form-status error';
            }
        } catch (err) {
            formStatus.textContent = 'Network error. Is the Spring Boot server running on port 8080?';
            formStatus.className = 'form-status error';
            console.error(err);
        } finally {
            sendBtn.disabled = false;
            sendBtn.querySelector('span').textContent = 'Send Message';
        }
    });
}

// ========== Role typing cycle ==========
const roles = ['Full Stack Developer', 'Java / Spring Engineer', 'PHP Laravel Developer', '3D Web Creator'];
let roleIdx = 0;
const roleEl = document.getElementById('roleText');
if (roleEl) {
    setInterval(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.style.animation = 'none';
        roleEl.offsetHeight; // reflow
        roleEl.textContent = roles[roleIdx];
        roleEl.style.animation = 'typing 3s steps(28, end), blink .75s step-end infinite';
    }, 4000);
}

// ========== Three.js Background ==========
(function initScene() {
    const canvas = document.getElementById('webgl-bg');
    if (!canvas || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Starfield
    const starGeo = new THREE.BufferGeometry();
    const starCount = 5000;
    const starPos = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 220;
        starPos[i * 3 + 1] = (Math.random() - 0.5) * 220;
        starPos[i * 3 + 2] = (Math.random() - 0.5) * 220;
        const c = Math.random() > 0.7 ? 0x00d2ff : 0xffffff;
        const col = new THREE.Color(c);
        starColors[i * 3] = col.r;
        starColors[i * 3 + 1] = col.g;
        starColors[i * 3 + 2] = col.b;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
        size: 0.12, transparent: true, opacity: 0.7, vertexColors: true, sizeAttenuation: true
    }));
    scene.add(stars);

    // Floating tech cubes
    const cubes = new THREE.Group();
    const cubeMat = new THREE.MeshBasicMaterial({
        color: 0x7000ff, wireframe: true, transparent: true, opacity: 0.25
    });
    for (let i = 0; i < 12; i++) {
        const size = 0.8 + Math.random() * 1.5;
        const cube = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), cubeMat.clone());
        cube.position.set(
            (Math.random() - 0.5) * 60,
            (Math.random() - 0.5) * 40,
            (Math.random() - 0.5) * 40 - 10
        );
        cube.userData = { rotSpeed: (Math.random() - 0.5) * 0.02 };
        cubes.add(cube);
    }
    scene.add(cubes);

    // Holographic Earth
    const earthGroup = new THREE.Group();
    const earthGeo = new THREE.SphereGeometry(14, 64, 64);
    const innerEarth = new THREE.Mesh(earthGeo, new THREE.MeshBasicMaterial({
        color: 0x0a0418, transparent: true, opacity: 0.92
    }));
    earthGroup.add(innerEarth);

    const wireEarth = new THREE.Mesh(earthGeo, new THREE.MeshBasicMaterial({
        color: 0x7000ff, wireframe: true, transparent: true, opacity: 0.18
    }));
    earthGroup.add(wireEarth);

    const nodes = new THREE.Points(
        new THREE.SphereGeometry(14.15, 40, 40),
        new THREE.PointsMaterial({ color: 0x00d2ff, size: 0.14, transparent: true, opacity: 0.8 })
    );
    earthGroup.add(nodes);

    // Orbit rings
    const ringGeo = new THREE.TorusGeometry(18, 0.06, 8, 100);
    const ring1 = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x00d2ff, transparent: true, opacity: 0.35 }));
    ring1.rotation.x = Math.PI / 2.5;
    earthGroup.add(ring1);
    const ring2 = new THREE.Mesh(ringGeo.clone(), new THREE.MeshBasicMaterial({ color: 0x7000ff, transparent: true, opacity: 0.25 }));
    ring2.rotation.x = Math.PI / 3;
    ring2.rotation.y = 0.4;
    earthGroup.add(ring2);

    scene.add(earthGroup);
    earthGroup.position.set(22, -2, -5);
    camera.position.z = 48;

    // Particle trails
    const trailGeo = new THREE.BufferGeometry();
    const trailCount = 200;
    const trailPos = new Float32Array(trailCount * 3);
    for (let i = 0; i < trailCount * 3; i++) trailPos[i] = (Math.random() - 0.5) * 80;
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    const trails = new THREE.Points(trailGeo, new THREE.PointsMaterial({
        color: 0x00d2ff, size: 0.25, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending
    }));
    scene.add(trails);

    // GSAP scroll
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
        const tl = gsap.timeline({
            scrollTrigger: { trigger: 'body', start: 'top top', end: 'bottom bottom', scrub: 1.5 }
        });
        tl.to(earthGroup.position, { x: -12, y: -4, duration: 1 })
          .to(camera.position, { z: 38, duration: 1 }, '<')
          .to(earthGroup.position, { x: 0, y: 0, duration: 1 })
          .to(earthGroup.rotation, { x: Math.PI / 3, duration: 1 }, '<')
          .to(camera.position, { z: 22, duration: 2 })
          .to(wireEarth.material, { opacity: 0.45, duration: 1 }, '<')
          .to(camera.position, { z: 52, duration: 1 })
          .to(earthGroup.position, { x: 28, duration: 1 }, '<');
    }

    const clock = new THREE.Clock();
    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        stars.rotation.y = time * 0.015;
        stars.rotation.x = time * 0.005;
        earthGroup.rotation.y += 0.002;
        nodes.rotation.y += 0.0035;
        ring1.rotation.z = time * 0.15;
        ring2.rotation.z = -time * 0.1;

        cubes.children.forEach((c) => {
            c.rotation.x += c.userData.rotSpeed;
            c.rotation.y += c.userData.rotSpeed * 0.7;
        });

        const tp = trails.geometry.attributes.position.array;
        for (let i = 0; i < trailCount; i++) {
            tp[i * 3 + 1] -= 0.02;
            if (tp[i * 3 + 1] < -40) tp[i * 3 + 1] = 40;
        }
        trails.geometry.attributes.position.needsUpdate = true;
        trails.rotation.y = time * 0.01;

        renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
})();

// Vanilla Tilt
if (typeof VanillaTilt !== 'undefined') {
    VanillaTilt.init(document.querySelectorAll('[data-tilt]'), {
        max: 10, speed: 400, glare: true, 'max-glare': 0.15
    });
}

// Mobile nav
const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');
if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
        navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
        navLinks.style.flexDirection = 'column';
        navLinks.style.position = 'absolute';
        navLinks.style.top = '60px';
        navLinks.style.right = '5%';
        navLinks.style.background = 'rgba(3,0,20,0.95)';
        navLinks.style.padding = '20px';
        navLinks.style.borderRadius = '12px';
        navLinks.style.gap = '15px';
    });
}
