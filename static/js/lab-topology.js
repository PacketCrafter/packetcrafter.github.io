/*
 * lab-topology.js
 *
 * Renders the /lab/ page's 3D fabric view. Reads node/edge data from
 * /data/lab-topology.json (produced by scripts/topology_to_json.py from a
 * real Containerlab topology — see that script for how to regenerate it).
 *
 * Depends on three.js being loaded first (static/js/vendor/three.min.js).
 */
(function () {
  const wrap = document.getElementById("labtopo-scene");
  if (!wrap || typeof THREE === "undefined") return;

  const tooltip = document.getElementById("labtopo-tooltip");
  const nodeCountEl = document.getElementById("labtopo-node-count");
  const generatedEl = document.getElementById("labtopo-generated");
  const statusPip = document.getElementById("labtopo-status-pip");
  const statusText = document.getElementById("labtopo-status-text");

  const STATUS_COLOR = { up: 0x34d399, down: 0xf87171, planned: 0xf0b429 };

  fetch("/data/lab-topology.json")
    .then((r) => {
      if (!r.ok) throw new Error("no topology data yet");
      return r.json();
    })
    .then(init)
    .catch((err) => {
      wrap.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#8b9bb0;font-family:monospace;font-size:0.85rem;padding:20px;text-align:center;">' +
        "Topology data not found yet &mdash; run <code>scripts/topology_to_json.py</code> against your Containerlab topology to generate <code>static/data/lab-topology.json</code>." +
        "</div>";
      // eslint-disable-next-line no-console
      console.warn("lab-topology:", err);
    });

  function init(data) {
    const nodes = data.nodes || [];
    const edges = data.edges || [];

    if (nodeCountEl) nodeCountEl.textContent = nodes.length;
    if (generatedEl && data.lab && data.lab.generated) {
      try {
        generatedEl.textContent = new Date(data.lab.generated).toLocaleString();
      } catch (e) {
        generatedEl.textContent = data.lab.generated;
      }
    }
    const anyDown = nodes.some((n) => n.status === "down");
    if (statusPip && statusText) {
      statusPip.style.background = anyDown ? "#f87171" : "#34d399";
      statusPip.style.boxShadow = "0 0 6px " + (anyDown ? "#f87171" : "#34d399");
      statusText.textContent = anyDown ? "degraded" : "underlay up";
      statusText.style.color = anyDown ? "#f87171" : "#34d399";
    }

    let W = wrap.clientWidth,
      H = wrap.clientHeight;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 100);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(W, H);
    wrap.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0x8899aa, 0.9));
    const key = new THREE.PointLight(0x22d3ee, 1.1, 30);
    key.position.set(4, 6, 6);
    scene.add(key);
    const rim = new THREE.PointLight(0xffffff, 0.3, 30);
    rim.position.set(-6, -3, 4);
    scene.add(rim);

    const grid = new THREE.GridHelper(18, 18, 0x15202b, 0x0f1721);
    grid.position.y = -4.6;
    scene.add(grid);

    function makeLabel(text, color) {
      const c = document.createElement("canvas");
      const scale = 4;
      c.width = 256 * scale;
      c.height = 64 * scale;
      const ctx = c.getContext("2d");
      ctx.scale(scale, scale);
      ctx.font = "600 22px JetBrains Mono, monospace";
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = color;
      ctx.shadowBlur = 10;
      ctx.fillText(text, 128, 32);
      const tex = new THREE.CanvasTexture(c);
      tex.minFilter = THREE.LinearFilter;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(1.9, 0.48, 1);
      return sprite;
    }

    const nodeMeshes = [];
    const nodeById = {};

    nodes.forEach((n) => {
      const color = parseInt((n.color || "#8b9bb0").replace("#", "0x"));
      const size = n.group === "spine" ? 0.26 : n.status === "planned" ? 0.2 : 0.19;
      const geo = new THREE.IcosahedronGeometry(size, 1);
      const mat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: n.status === "down" ? 0.15 : 0.55,
        metalness: 0.3,
        roughness: 0.35,
        transparent: n.status === "planned",
        opacity: n.status === "planned" ? 0.75 : 1,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(n.pos[0], n.pos[1], n.pos[2]);
      mesh.userData = n;
      scene.add(mesh);
      nodeMeshes.push(mesh);
      nodeById[n.id] = mesh;

      const label = makeLabel(n.label, "#e6edf5");
      label.position.set(n.pos[0], n.pos[1] - size - 0.42, n.pos[2]);
      scene.add(label);

      const haloGeo = new THREE.SphereGeometry(size * 2.1, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.07 });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.copy(mesh.position);
      scene.add(halo);

      if (n.status === "down") {
        const ringGeo = new THREE.RingGeometry(size * 1.5, size * 1.7, 24);
        const ringMat = new THREE.MeshBasicMaterial({
          color: STATUS_COLOR.down,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.8,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.copy(mesh.position);
        ring.userData.pulse = true;
        scene.add(ring);
      }
    });

    function edgeLine(a, b, dashed, color) {
      const pa = new THREE.Vector3(...a),
        pb = new THREE.Vector3(...b);
      const geo = new THREE.BufferGeometry().setFromPoints([pa, pb]);
      const mat = dashed
        ? new THREE.LineDashedMaterial({ color, dashSize: 0.14, gapSize: 0.1, transparent: true, opacity: 0.85 })
        : new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.35 });
      const line = new THREE.Line(geo, mat);
      if (dashed) line.computeLineDistances();
      scene.add(line);
    }

    const activeEdges = [];
    edges.forEach((e) => {
      const a = nodeById[e.from],
        b = nodeById[e.to];
      if (!a || !b) return;
      const dashed = e.status === "planned";
      const color = dashed ? STATUS_COLOR.planned : 0x22d3ee;
      edgeLine(a.position.toArray(), b.position.toArray(), dashed, color);
      if (!dashed) activeEdges.push([a.position, b.position]);
    });

    const particles = activeEdges.map(([a, b]) => {
      const geo = new THREE.SphereGeometry(0.045, 8, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0xa5f3fc });
      const p = new THREE.Mesh(geo, mat);
      p.userData = { a, b, t: Math.random(), speed: 0.15 + Math.random() * 0.25 };
      scene.add(p);
      return p;
    });

    // ---- camera framing: fit all nodes, then orbit around the centroid ----
    const box = new THREE.Box3();
    nodeMeshes.forEach((m) => box.expandByPoint(m.position));
    const center = box.getCenter(new THREE.Vector3());
    const sizeVec = box.getSize(new THREE.Vector3());
    const radius = Math.max(sizeVec.x, sizeVec.y, sizeVec.z, 4);

    let rotX = 0.18,
      rotY = 0.0,
      dist = radius * 1.35 + 3;
    let dragging = false,
      lastX = 0,
      lastY = 0,
      autoRotate = true;

    function applyCamera() {
      const x = center.x + dist * Math.sin(rotY) * Math.cos(rotX);
      const y = center.y + dist * Math.sin(rotX) + 1.0;
      const z = center.z + dist * Math.cos(rotY) * Math.cos(rotX);
      camera.position.set(x, y, z);
      camera.lookAt(center);
    }

    const canvas = renderer.domElement;
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      autoRotate = false;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener("pointerup", () => (dragging = false));
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX,
        dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rotY += dx * 0.006;
      rotX = Math.max(-0.9, Math.min(0.9, rotX + dy * 0.006));
    });
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        dist = Math.max(radius * 0.6, Math.min(radius * 3, dist + e.deltaY * 0.01 * radius * 0.3));
      },
      { passive: false }
    );

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hovered = null;

    canvas.addEventListener("pointermove", (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(nodeMeshes);

      if (hits.length) {
        const n = hits[0].object.userData;
        if (hovered !== n.id && tooltip) {
          hovered = n.id;
          const statusColor = "#" + new THREE.Color(STATUS_COLOR[n.status] || STATUS_COLOR.up).getHexString();
          tooltip.querySelector("[data-name]").textContent = n.label;
          tooltip.querySelector("[data-role]").textContent = n.role;
          tooltip.querySelector("[data-meta]").textContent = n.meta;
          tooltip.querySelector("[data-status]").textContent = n.status;
          tooltip.querySelector("[data-status]").style.color = statusColor;
          tooltip.querySelector(".labtopo-dot").style.background = n.color;
          tooltip.querySelector(".labtopo-dot").style.boxShadow = "0 0 6px " + n.color;
          tooltip.classList.add("show");
        }
        if (tooltip) {
          tooltip.style.left = e.clientX - rect.left + 16 + "px";
          tooltip.style.top = e.clientY - rect.top - 10 + "px";
        }
        canvas.style.cursor = "pointer";
      } else {
        hovered = null;
        if (tooltip) tooltip.classList.remove("show");
        canvas.style.cursor = dragging ? "grabbing" : "grab";
      }
    });

    window.addEventListener("resize", () => {
      W = wrap.clientWidth;
      H = wrap.clientHeight;
      camera.aspect = W / H;
      camera.updateProjectionMatrix();
      renderer.setSize(W, H);
    });

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const dt = clock.getDelta();
      if (autoRotate && !dragging) rotY += dt * 0.08;
      applyCamera();

      nodeMeshes.forEach((m) => {
        m.rotation.y += dt * 0.3;
        m.rotation.x += dt * 0.15;
      });
      particles.forEach((p) => {
        p.userData.t += dt * p.userData.speed;
        if (p.userData.t > 1) p.userData.t = 0;
        p.position.lerpVectors(p.userData.a, p.userData.b, p.userData.t);
      });

      renderer.render(scene, camera);
    }
    applyCamera();
    animate();
  }
})();
