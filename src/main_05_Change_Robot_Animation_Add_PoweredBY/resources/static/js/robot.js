/**
 * 3D anime-style developer scene (inspired by reference)
 * Side view: man with cap + glasses faces RIGHT, typing at desk
 * Soft blue lighting, dual monitors, desk lamp, small cat
 * Compact + semi-transparent so page content stays readable
 */
(function () {
    const container = document.getElementById('robot-container');
    if (!container || typeof THREE === 'undefined') return;

    container.innerHTML = '';
    container.style.cssText = [
        'position:fixed',
        'bottom:10px',
        'right:10px',
        'width:200px',
        'height:150px',
        'z-index:40',
        'pointer-events:auto',
        'opacity:0.72',
        'cursor:pointer',
        'border-radius:12px',
        'overflow:hidden'
    ].join(';');

    const scene = new THREE.Scene();
    // Cool blue fog / backdrop feel
    scene.fog = new THREE.FogExp2(0x0a1a3a, 0.045);

    const camera = new THREE.PerspectiveCamera(42, 200 / 150, 0.1, 50);
    // Side-angle camera: see left profile, man facing right
    camera.position.set(-1.8, 1.55, 3.4);
    camera.lookAt(0.4, 1.15, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(200, 150);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Lighting — blue night office + warm screen glow
    scene.add(new THREE.AmbientLight(0x6a90c0, 0.55));
    const key = new THREE.DirectionalLight(0xb8d4ff, 0.7);
    key.position.set(-2, 4, 3);
    scene.add(key);
    const warm = new THREE.PointLight(0xffaa66, 0.85, 5);
    warm.position.set(1.2, 1.6, 0.3);
    scene.add(warm);
    const screenGlow = new THREE.PointLight(0x66ccff, 1.1, 4);
    screenGlow.position.set(1.4, 1.4, -0.2);
    scene.add(screenGlow);
    const rim = new THREE.DirectionalLight(0x4488ff, 0.4);
    rim.position.set(2, 1, -2);
    scene.add(rim);

    // Materials
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xe8b090, roughness: 0.5, metalness: 0.05 });
    const matHair = new THREE.MeshStandardMaterial({ color: 0x2a2035, roughness: 0.8 });
    const matCap = new THREE.MeshStandardMaterial({ color: 0x4a5a70, roughness: 0.55, metalness: 0.1 });
    const matCapBill = new THREE.MeshStandardMaterial({ color: 0x3a4a5a, roughness: 0.5 });
    const matShirt = new THREE.MeshStandardMaterial({ color: 0x3a5a7a, roughness: 0.6 });
    const matPants = new THREE.MeshStandardMaterial({ color: 0x1e2838, roughness: 0.65 });
    const matDesk = new THREE.MeshStandardMaterial({ color: 0x2a3a50, roughness: 0.5, metalness: 0.15 });
    const matScreen = new THREE.MeshStandardMaterial({
        color: 0x88ddff, emissive: 0x44aacc, emissiveIntensity: 0.7, roughness: 0.3
    });
    const matScreenFrame = new THREE.MeshStandardMaterial({ color: 0x1a2030, roughness: 0.4, metalness: 0.4 });
    const matChair = new THREE.MeshStandardMaterial({ color: 0x252d3a, roughness: 0.55 });
    const matCat = new THREE.MeshStandardMaterial({ color: 0x7eb8d8, roughness: 0.45 });
    const matLamp = new THREE.MeshStandardMaterial({ color: 0x2a3040, roughness: 0.4, metalness: 0.3 });
    const matBulb = new THREE.MeshStandardMaterial({
        color: 0xffe0a0, emissive: 0xffaa55, emissiveIntensity: 1.2, roughness: 0.3
    });
    const matGlass = new THREE.MeshStandardMaterial({
        color: 0x223344, transparent: true, opacity: 0.35, metalness: 0.8, roughness: 0.15
    });

    const root = new THREE.Group();
    scene.add(root);

    // ===== Desk =====
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.9), matDesk);
    deskTop.position.set(0.5, 0.72, 0);
    root.add(deskTop);
    // Desk leg hint
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), matDesk);
    leg.position.set(1.3, 0.35, 0.3);
    root.add(leg);

    // ===== Chair (behind man) =====
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.5), matChair);
    chairSeat.position.set(-0.55, 0.75, 0.05);
    root.add(chairSeat);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.7, 0.08), matChair);
    chairBack.position.set(-0.75, 1.15, 0.05);
    chairBack.rotation.y = 0.15;
    root.add(chairBack);

    // ===== Man group (facing +X / right) =====
    const man = new THREE.Group();
    man.position.set(-0.45, 0.75, 0.05);
    root.add(man);

    // Hips / seated
    const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.16, 12), matPants);
    hips.position.y = 0.12;
    man.add(hips);

    // Thighs forward
    const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.38, 10), matPants);
    thighL.rotation.z = Math.PI / 2;
    thighL.position.set(0.2, 0.08, 0.08);
    man.add(thighL);
    const thighR = thighL.clone();
    thighR.position.z = -0.08;
    man.add(thighR);

    // Lower legs down
    const shinL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.35, 10), matPants);
    shinL.position.set(0.38, -0.18, 0.08);
    man.add(shinL);
    const shinR = shinL.clone();
    shinR.position.z = -0.08;
    man.add(shinR);

    // Torso leaning forward slightly
    const torso = new THREE.Group();
    torso.position.set(0.05, 0.42, 0);
    torso.rotation.z = -0.25; // lean toward desk (right)
    man.add(torso);

    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.45, 12), matShirt);
    chest.scale.set(1.05, 1, 0.75);
    torso.add(chest);

    // Arms reaching to keyboard
    function makeArm(zOff, side) {
        const arm = new THREE.Group();
        arm.position.set(0.05, 0.12, zOff);
        const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.28, 10), matShirt);
        upper.position.set(0.12, -0.05, 0);
        upper.rotation.z = -1.1;
        arm.add(upper);
        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.26, 10), matSkin);
        lower.position.set(0.32, -0.18, 0);
        lower.rotation.z = -0.5;
        arm.add(lower);
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 10), matSkin);
        hand.scale.set(1.2, 0.7, 0.9);
        hand.position.set(0.48, -0.28, 0);
        arm.add(hand);
        torso.add(arm);
        return { arm: arm, hand: hand, lower: lower };
    }
    const armL = makeArm(0.14, -1);
    const armR = makeArm(-0.12, 1);

    // Neck + Head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.1, 10), matSkin);
    neck.position.set(0.02, 0.28, 0);
    torso.add(neck);

    const head = new THREE.Group();
    head.position.set(0.06, 0.42, 0);
    head.rotation.z = -0.15; // looking down at screen
    head.rotation.y = 0.35; // face toward right / monitors
    torso.add(head);

    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.18, 20, 16), matSkin);
    skull.scale.set(0.95, 1.05, 0.95);
    head.add(skull);

    // Hair under cap
    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.175, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        matHair
    );
    hair.position.set(0, 0.04, 0);
    head.add(hair);
    // Messy side hair
    const hairSide = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), matHair);
    hairSide.position.set(-0.12, 0.0, 0.08);
    hairSide.scale.set(0.7, 1.2, 0.8);
    head.add(hairSide);

    // Cap
    const capDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
        matCap
    );
    capDome.position.set(0, 0.08, 0);
    head.add(capDome);
    const capBill = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.16), matCapBill);
    capBill.position.set(0.14, 0.05, 0);
    capBill.rotation.z = -0.15;
    head.add(capBill);

    // Glasses
    const glassL = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 16), matGlass);
    glassL.position.set(0.1, 0.02, 0.08);
    glassL.rotation.y = 0.5;
    head.add(glassL);
    const glassR = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 16), matGlass);
    glassR.position.set(0.1, 0.02, -0.08);
    glassR.rotation.y = 0.5;
    head.add(glassR);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.06), matGlass);
    bridge.position.set(0.12, 0.02, 0);
    head.add(bridge);

    // Nose
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.05, 8), matSkin);
    nose.rotation.z = -Math.PI / 2;
    nose.position.set(0.17, -0.01, 0);
    head.add(nose);

    // Eye dots
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a2030 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
    eyeL.position.set(0.14, 0.02, 0.07);
    head.add(eyeL);
    const eyeR = eyeL.clone();
    eyeR.position.z = -0.07;
    head.add(eyeR);

    // Smile
    const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.04, 0.006, 6, 12, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0xc07070 })
    );
    smile.position.set(0.15, -0.07, 0);
    smile.rotation.y = Math.PI / 2;
    smile.rotation.z = Math.PI;
    head.add(smile);

    // ===== Keyboard =====
    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.03, 0.22), new THREE.MeshStandardMaterial({
        color: 0x1a1e28, roughness: 0.5, metalness: 0.3
    }));
    keyboard.position.set(0.35, 0.78, 0.05);
    root.add(keyboard);

    // ===== Monitors (facing man, on the right) =====
    function makeMonitor(x, y, z, w, h, rotY) {
        const g = new THREE.Group();
        g.position.set(x, y, z);
        g.rotation.y = rotY;
        const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.04), matScreenFrame);
        g.add(frame);
        const scr = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, h * 0.88, 0.02), matScreen);
        scr.position.z = 0.025;
        g.add(scr);
        root.add(g);
        return scr;
    }
    const mon1 = makeMonitor(1.15, 1.35, -0.15, 0.55, 0.7, -0.4);
    const mon2 = makeMonitor(1.45, 1.4, 0.35, 0.5, 0.75, -0.9);

    // Small laptop / secondary screen
    const laptop = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.28, 0.02), matScreen);
    laptop.position.set(0.7, 1.05, -0.15);
    laptop.rotation.x = -0.3;
    laptop.rotation.y = -0.3;
    root.add(laptop);

    // ===== Desk lamp =====
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.04, 12), matLamp);
    lampBase.position.set(0.9, 0.78, -0.3);
    root.add(lampBase);
    const lampArm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 8), matLamp);
    lampArm.position.set(0.95, 1.0, -0.25);
    lampArm.rotation.z = 0.4;
    root.add(lampArm);
    const lampHead = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), matLamp);
    lampHead.position.set(1.05, 1.22, -0.15);
    root.add(lampHead);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), matBulb);
    bulb.position.set(1.02, 1.18, -0.08);
    root.add(bulb);

    // ===== Cat (simplified) =====
    const cat = new THREE.Group();
    cat.position.set(1.0, 0.9, 0.35);
    root.add(cat);
    const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), matCat);
    catBody.scale.set(1.3, 0.9, 0.8);
    cat.add(catBody);
    const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), matCat);
    catHead.position.set(0.12, 0.08, 0);
    cat.add(catHead);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 6), matCat);
    earL.position.set(0.1, 0.16, 0.04);
    cat.add(earL);
    const earR = earL.clone();
    earR.position.z = -0.04;
    cat.add(earR);
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.015, 0.2, 8), matCat);
    tail.position.set(-0.12, 0.05, 0.08);
    tail.rotation.z = 0.8;
    cat.add(tail);

    // Soft floor disc
    const floor = new THREE.Mesh(
        new THREE.CircleGeometry(1.8, 32),
        new THREE.MeshBasicMaterial({ color: 0x0a1528, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.02;
    root.add(floor);

    // ===== Notification bar =====
    const notif = document.createElement('div');
    notif.id = 'code-notif';
    notif.innerHTML = [
        '<div class="notif-header">',
        '<span class="notif-dot"></span>',
        '<span class="notif-title">Code</span>',
        '<span class="notif-tag" id="codeTag">Java</span>',
        '</div>',
        '<pre class="notif-code" id="codeBody"></pre>'
    ].join('');
    container.appendChild(notif);

    if (!document.getElementById('code-notif-style')) {
        const st = document.createElement('style');
        st.id = 'code-notif-style';
        st.textContent = [
            '#robot-container:hover{opacity:0.92 !important;}',
            '#robot-container canvas{display:block;width:100%!important;height:100%!important;}',
            '#code-notif{position:absolute;top:4px;left:4px;right:4px;',
            'background:rgba(8,12,28,0.75);backdrop-filter:blur(6px);',
            'border:1px solid rgba(0,210,255,0.28);border-radius:7px;',
            'padding:3px 5px;z-index:5;pointer-events:none;',
            'font-family:Consolas,Monaco,monospace;transition:opacity 0.3s;}',
            '#code-notif .notif-header{display:flex;align-items:center;gap:4px;}',
            '#code-notif .notif-dot{width:5px;height:5px;border-radius:50%;background:#00d2ff;',
            'animation:notifPulse 1.4s ease infinite;}',
            '@keyframes notifPulse{0%,100%{opacity:1}50%{opacity:0.3}}',
            '#code-notif .notif-title{font-size:8px;color:#a395c9;font-weight:600;}',
            '#code-notif .notif-tag{margin-left:auto;font-size:7px;font-weight:700;',
            'padding:1px 5px;border-radius:5px;background:rgba(112,0,255,0.4);color:#c9b3ff;}',
            '#code-notif .notif-tag.laravel{background:rgba(255,45,85,0.35);color:#ff8aa0;}',
            '#code-notif .notif-code{margin:2px 0 0;font-size:7px;line-height:1.3;color:#7ee0ff;',
            'white-space:pre-wrap;max-height:28px;overflow:hidden;}',
            '@media(max-width:768px){#robot-container{width:140px!important;height:105px!important;opacity:0.6!important;}}'
        ].join('');
        document.head.appendChild(st);
    }

    const snippets = [
        { tag: 'Java', cls: '', code: '@RestController\nString api(){ return \"OK\"; }' },
        { tag: 'Laravel', cls: 'laravel', code: 'Route::post(\'/contact\', ...)' },
        { tag: 'Java', cls: '', code: '@Service\nvoid sendMail(String to)' },
        { tag: 'Laravel', cls: 'laravel', code: 'Mail::to($user)->send(...)' }
    ];
    let si = 0;
    const codeTag = notif.querySelector('#codeTag');
    const codeBody = notif.querySelector('#codeBody');
    function showSnip(i) {
        const s = snippets[i % snippets.length];
        notif.style.opacity = '0';
        setTimeout(function () {
            codeTag.textContent = s.tag;
            codeTag.className = 'notif-tag ' + s.cls;
            codeBody.textContent = s.code;
            notif.style.opacity = '1';
        }, 200);
    }
    showSnip(0);
    setInterval(function () { si++; showSnip(si); }, 4000);

    // ===== Animate =====
    let t = 0;
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        t += clock.getDelta();

        // Typing hands
        const tp = Math.sin(t * 14);
        armL.hand.position.y = -0.28 + Math.max(0, tp) * 0.025;
        armR.hand.position.y = -0.28 + Math.max(0, -tp) * 0.025;
        armL.lower.rotation.z = -0.5 + tp * 0.04;
        armR.lower.rotation.z = -0.5 - tp * 0.04;

        // Soft breath / lean
        torso.rotation.z = -0.25 + Math.sin(t * 1.3) * 0.02;
        head.rotation.x = Math.sin(t * 0.7) * 0.03;

        // Screen pulse
        matScreen.emissiveIntensity = 0.55 + Math.sin(t * 2.5) * 0.2;
        screenGlow.intensity = 0.9 + Math.sin(t * 2.5) * 0.25;
        matBulb.emissiveIntensity = 1.0 + Math.sin(t * 3) * 0.2;

        // Cat tail sway
        tail.rotation.z = 0.8 + Math.sin(t * 2) * 0.25;

        // Gentle whole-scene hover
        root.position.y = Math.sin(t * 1.1) * 0.02;

        renderer.render(scene, camera);
    }
    animate();

    // Resize
    function onResize() {
        const w = container.clientWidth || 200;
        const h = container.clientHeight || 150;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

    function speakGreeting() {
        if (!('speechSynthesis' in window)) return;
        if (sessionStorage.getItem('manGreeted') === '1') return;
        sessionStorage.setItem('manGreeted', '1');
        const u = new SpeechSynthesisUtterance("Hello! Welcome to Dharun Kumar's portfolio.");
        u.rate = 0.95;
        const go = function () {
            const vs = speechSynthesis.getVoices();
            const v = vs.find(function (x) { return /en/i.test(x.lang); });
            if (v) u.voice = v;
            speechSynthesis.speak(u);
        };
        if (speechSynthesis.getVoices().length) go();
        else speechSynthesis.onvoiceschanged = go;
    }
    setTimeout(speakGreeting, 1500);
    container.title = 'Click for greeting';
    container.addEventListener('click', function () {
        sessionStorage.removeItem('manGreeted');
        if ('speechSynthesis' in window) speechSynthesis.cancel();
        speakGreeting();
    });

    window.portfolioRobot = { setMode: function () {}, speak: speakGreeting };
})();
