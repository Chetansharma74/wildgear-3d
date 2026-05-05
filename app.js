/* app.js — Main Application */
(function () {
  const canvas = document.getElementById('scene3d');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.8;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0a0f0d, 0.025);
  scene.background = new THREE.Color(0x0a0f1a);

  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 12, 18);
  camera.lookAt(0, 0, 0);

  // Build scene
  const { objects, fireLight, fireParticles } = buildScene(THREE, scene);
  const interactiveObjects = [objects.tent, objects.backpack, objects.table];
  const objectKeys = ['tent', 'backpack', 'table'];

  // State
  let cart = [];
  let soundOn = false;
  let entered = false;
  let scrollProgress = 0;
  let targetScroll = 0;
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();
  let hoveredObj = null;

  // Camera positions for scroll animation
  const camPositions = [
    { pos: [0, 8, 14], look: [0, 0, 0] },
    { pos: [-5, 5, 8], look: [-3, 1, 2] },
    { pos: [5, 4, 6], look: [3, 0.8, 1] },
    { pos: [3, 4, -1], look: [1.5, 1, -3] }
  ];

  // Object label
  const label = document.createElement('div');
  label.id = 'objectLabel';
  document.body.appendChild(label);

  // Audio context for ambient sound
  let audioCtx, fireNoise;
  function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufSize = audioCtx.sampleRate * 2;
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * 0.15;
    fireNoise = audioCtx.createBufferSource();
    fireNoise.buffer = buf;
    fireNoise.loop = true;
    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 400;
    const gain = audioCtx.createGain();
    gain.gain.value = 0.08;
    fireNoise.connect(filter).connect(gain).connect(audioCtx.destination);
    fireNoise.start();
  }

  // Loader
  const loaderFill = document.getElementById('loaderBarFill');
  let loadProg = 0;
  const loadInterval = setInterval(() => {
    loadProg += Math.random() * 15 + 5;
    if (loadProg >= 100) {
      loadProg = 100;
      clearInterval(loadInterval);
      setTimeout(() => document.getElementById('loader').classList.add('fade-out'), 300);
    }
    loaderFill.style.width = loadProg + '%';
  }, 200);

  // Enter button
  document.getElementById('enterBtn').addEventListener('click', () => {
    entered = true;
    document.getElementById('heroOverlay').classList.add('fade-out');
    document.getElementById('navbar').classList.remove('hidden');
    document.getElementById('navbar').classList.add('visible');
    document.getElementById('hintUI').classList.remove('hidden');
    document.getElementById('hintUI').style.opacity = '1';
    document.getElementById('scrollIndicator').classList.remove('hidden');
    document.getElementById('scrollIndicator').style.opacity = '1';
    document.body.style.overflow = 'auto';
    setTimeout(() => {
      document.getElementById('hintUI').style.opacity = '0';
      setTimeout(() => document.getElementById('hintUI').style.display = 'none', 600);
    }, 5000);
  });

  // Scroll
  window.addEventListener('wheel', (e) => {
    if (!entered) return;
    targetScroll += e.deltaY * 0.0005;
    targetScroll = Math.max(0, Math.min(1, targetScroll));
  }, { passive: true });

  // Touch scroll
  let touchY = 0;
  window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!entered) return;
    const dy = touchY - e.touches[0].clientY;
    touchY = e.touches[0].clientY;
    targetScroll += dy * 0.002;
    targetScroll = Math.max(0, Math.min(1, targetScroll));
  }, { passive: true });

  // Mouse move for raycasting
  window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    if (hoveredObj) {
      label.style.left = (e.clientX + 16) + 'px';
      label.style.top = (e.clientY - 10) + 'px';
    }
  });

  // Click for product selection
  window.addEventListener('click', (e) => {
    if (!entered) return;
    raycaster.setFromCamera(mouse, camera);
    for (let i = 0; i < interactiveObjects.length; i++) {
      const hits = raycaster.intersectObject(interactiveObjects[i], true);
      if (hits.length > 0) {
        showProduct(objectKeys[i]);
        return;
      }
    }
  });

  // Show product panel
  function showProduct(key) {
    const p = PRODUCTS[key];
    document.getElementById('panelImage').src = p.img;
    document.getElementById('panelCategory').textContent = p.category;
    document.getElementById('panelName').textContent = p.name;
    document.getElementById('panelPrice').textContent = p.price;
    document.getElementById('panelRating').textContent = p.rating;
    document.getElementById('panelDesc').textContent = p.desc;
    const featEl = document.getElementById('panelFeatures');
    featEl.innerHTML = '';
    p.features.forEach(f => {
      const tag = document.createElement('span');
      tag.className = 'feature-tag';
      tag.textContent = f;
      featEl.appendChild(tag);
    });
    document.getElementById('productPanel').classList.add('panel-visible');

    // Zoom camera toward object
    const obj = objects[key];
    const tp = obj.position;
    zoomTarget = { x: tp.x * 0.5, y: 3, z: tp.z * 0.5 + 5 };
    zoomLook = { x: tp.x, y: 1, z: tp.z };
    zooming = true;

    // Store current product key
    document.getElementById('addToCartBtn').onclick = () => addToCart(key);
  }

  let zooming = false, zoomTarget = null, zoomLook = null;

  // Close panel
  document.getElementById('panelClose').addEventListener('click', () => {
    document.getElementById('productPanel').classList.remove('panel-visible');
    zooming = false;
  });

  // Cart
  function addToCart(key) {
    const p = PRODUCTS[key];
    cart.push({ key, name: p.name, price: p.priceNum, img: p.img });
    updateCartUI();
    showToast('Added ' + p.name + ' to cart!');
    document.getElementById('productPanel').classList.remove('panel-visible');
    zooming = false;
  }

  function updateCartUI() {
    const countEl = document.getElementById('cartCount');
    countEl.textContent = cart.length;
    countEl.classList.toggle('show', cart.length > 0);
    const itemsEl = document.getElementById('cartItems');
    const totalEl = document.getElementById('cartTotal');
    if (cart.length === 0) {
      itemsEl.innerHTML = '<div class="cart-empty"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg><p>Your cart is empty</p></div>';
      totalEl.textContent = '$0.00';
      return;
    }
    itemsEl.innerHTML = '';
    let total = 0;
    cart.forEach((item, idx) => {
      total += item.price;
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `<img class="cart-item-img" src="${item.img}" alt="${item.name}"/><div class="cart-item-info"><div class="cart-item-name">${item.name}</div><div class="cart-item-price">$${item.price.toFixed(2)}</div><button class="cart-item-remove" data-idx="${idx}">Remove</button></div>`;
      itemsEl.appendChild(div);
    });
    totalEl.textContent = '$' + total.toFixed(2);
    itemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        cart.splice(parseInt(btn.dataset.idx), 1);
        updateCartUI();
      });
    });
  }

  document.getElementById('cartBtn').addEventListener('click', () => {
    document.getElementById('cartSidebar').classList.toggle('cart-visible');
    document.getElementById('productPanel').classList.remove('panel-visible');
  });
  document.getElementById('cartClose').addEventListener('click', () => {
    document.getElementById('cartSidebar').classList.remove('cart-visible');
  });

  // Toast
  function showToast(msg) {
    const t = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    t.classList.add('toast-visible');
    setTimeout(() => t.classList.remove('toast-visible'), 2500);
  }

  // Sound toggle
  document.getElementById('soundToggle').addEventListener('click', () => {
    soundOn = !soundOn;
    document.getElementById('soundOn').style.display = soundOn ? 'block' : 'none';
    document.getElementById('soundOff').style.display = soundOn ? 'none' : 'block';
    if (soundOn) {
      initAudio();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } else if (audioCtx) {
      audioCtx.suspend();
    }
  });

  // Nav category links (visual only)
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      const cat = link.dataset.category;
      if (cat === 'camping') { targetScroll = 0.33; }
      else if (cat === 'travel') { targetScroll = 0.55; }
      else if (cat === 'tech') { targetScroll = 0.85; }
      else { targetScroll = 0; }
    });
  });

  // Resize
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Lerp helper
  function lerp(a, b, t) { return a + (b - a) * t; }

  // Animation loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const dt = Math.min(clock.getDelta(), 0.05);

    // Smooth scroll interpolation
    scrollProgress = lerp(scrollProgress, targetScroll, 0.03);

    // Camera animation based on scroll
    if (entered && !zooming) {
      const total = camPositions.length - 1;
      const raw = scrollProgress * total;
      const idx = Math.min(Math.floor(raw), total - 1);
      const frac = raw - idx;
      const a = camPositions[idx], b = camPositions[idx + 1];
      camera.position.set(
        lerp(a.pos[0], b.pos[0], frac),
        lerp(a.pos[1], b.pos[1], frac),
        lerp(a.pos[2], b.pos[2], frac)
      );
      const lx = lerp(a.look[0], b.look[0], frac);
      const ly = lerp(a.look[1], b.look[1], frac);
      const lz = lerp(a.look[2], b.look[2], frac);
      camera.lookAt(lx, ly, lz);
    }

    // Zoom animation
    if (zooming && zoomTarget) {
      camera.position.x = lerp(camera.position.x, zoomTarget.x, 0.04);
      camera.position.y = lerp(camera.position.y, zoomTarget.y, 0.04);
      camera.position.z = lerp(camera.position.z, zoomTarget.z, 0.04);
      camera.lookAt(zoomLook.x, zoomLook.y, zoomLook.z);
    }

    // Fire animation
    fireLight.intensity = 1.5 + Math.sin(t * 3) * 0.5 + Math.sin(t * 7) * 0.3;
    fireLight.color.setHSL(0.06 + Math.sin(t * 2) * 0.02, 0.9, 0.5);
    fireParticles.forEach(p => {
      const u = p.userData;
      p.position.y = 0.3 + ((t * u.speed + u.offset) % 1.2);
      p.position.x = Math.sin(t * 2 + u.offset) * 0.15;
      p.position.z = Math.cos(t * 2 + u.offset) * 0.15;
      p.material.opacity = 0.9 - (p.position.y - 0.3) / 1.2 * 0.8;
      const s = 1 - (p.position.y - 0.3) / 1.5;
      p.scale.setScalar(Math.max(s, 0.1));
    });

    // Glow ring pulse
    objectKeys.forEach(key => {
      const ring = objects[key].userData.glowRing;
      if (ring) {
        ring.material.opacity = 0.1 + Math.sin(t * 2) * 0.06;
      }
    });

    // Hover detection
    if (entered) {
      raycaster.setFromCamera(mouse, camera);
      let found = null;
      for (let i = 0; i < interactiveObjects.length; i++) {
        const hits = raycaster.intersectObject(interactiveObjects[i], true);
        if (hits.length > 0) {
          found = objectKeys[i];
          break;
        }
      }
      if (found !== hoveredObj) {
        hoveredObj = found;
        if (found) {
          document.body.classList.add('pointer-cursor');
          label.textContent = PRODUCTS[found].category;
          label.classList.add('visible');
          // Scale up hovered object
          objects[found].scale.set(1.08, 1.08, 1.08);
        } else {
          document.body.classList.remove('pointer-cursor');
          label.classList.remove('visible');
        }
        // Reset scale on others
        objectKeys.forEach(k => {
          if (k !== found) objects[k].scale.set(1, 1, 1);
        });
      }
    }

    // Gentle bob on interactive objects
    objectKeys.forEach((key, i) => {
      objects[key].position.y = Math.sin(t * 1.5 + i * 2) * 0.05;
    });

    // Hide scroll indicator after scrolling
    if (scrollProgress > 0.05) {
      const si = document.getElementById('scrollIndicator');
      si.style.opacity = '0';
    }

    renderer.render(scene, camera);
  }
  animate();
  updateCartUI();
})();
