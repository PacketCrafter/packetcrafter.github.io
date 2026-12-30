/*
 * Animated packet-flow mesh background for the homepage hero section.
 * Lightweight 2D canvas: a loose mesh of drifting nodes, thin connecting
 * lines, and the occasional glowing "packet" traveling along an edge.
 * Ties visually into the lab-topology card's cyan/teal palette.
 *
 * Respects prefers-reduced-motion (renders one static frame, no animation
 * loop, no traveling particles) and re-colors for light/dark mode.
 */
(function () {
  "use strict";

  var canvas = document.getElementById("hero-mesh-bg");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var dpr = Math.min(window.devicePixelRatio || 1, 2);

  var width = 0, height = 0;
  var nodes = [];
  var particles = [];
  var rafId = null;

  function isDark() {
    return document.documentElement.classList.contains("dark");
  }

  function lineRGB() {
    return isDark() ? "45, 212, 191" : "13, 148, 136"; // teal-400 / teal-600
  }

  function dotRGB() {
    return isDark() ? "34, 211, 238" : "8, 145, 178"; // cyan-400 / cyan-600
  }

  function initNodes() {
    nodes = [];
    var density = reduceMotion ? 36000 : 26000;
    var count = Math.max(10, Math.min(46, Math.round((width * height) / density)));
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1
      });
    }
  }

  function resize() {
    var parent = canvas.parentElement;
    if (!parent) return;
    var rect = parent.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function linkDistance() {
    return Math.max(90, Math.min(width, height) * 0.3);
  }

  function spawnParticle(edges) {
    if (reduceMotion || !edges.length) return;
    if (Math.random() < 0.018) {
      var e = edges[(Math.random() * edges.length) | 0];
      particles.push({
        a: e.a,
        b: e.b,
        t: Math.random() < 0.5 ? 0 : 1,
        dir: Math.random() < 0.5 ? 1 : -1,
        speed: 0.003 + Math.random() * 0.006
      });
    }
  }

  function step() {
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      if (n.x <= 0 || n.x >= width) n.vx *= -1;
      if (n.y <= 0 || n.y >= height) n.vy *= -1;
      n.x = Math.max(0, Math.min(width, n.x));
      n.y = Math.max(0, Math.min(height, n.y));
    }
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    var maxDist = linkDistance();
    var line = lineRGB();
    var dot = dotRGB();
    var edges = [];

    for (var i = 0; i < nodes.length; i++) {
      for (var j = i + 1; j < nodes.length; j++) {
        var a = nodes[i], b = nodes[j];
        var dx = a.x - b.x, dy = a.y - b.y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) {
          var alpha = (1 - dist / maxDist) * 0.32;
          ctx.strokeStyle = "rgba(" + line + ", " + alpha.toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          edges.push({ a: a, b: b });
        }
      }
    }

    ctx.fillStyle = "rgba(" + line + ", 0.45)";
    for (var k = 0; k < nodes.length; k++) {
      ctx.beginPath();
      ctx.arc(nodes[k].x, nodes[k].y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }

    spawnParticle(edges);

    particles = particles.filter(function (p) { return p.t >= -0.02 && p.t <= 1.02; });
    for (var p = 0; p < particles.length; p++) {
      var particle = particles[p];
      particle.t += particle.speed * particle.dir;
      var tt = Math.max(0, Math.min(1, particle.t));
      var x = particle.a.x + (particle.b.x - particle.a.x) * tt;
      var y = particle.a.y + (particle.b.y - particle.a.y) * tt;
      var fade = Math.sin(Math.max(0, Math.min(1, particle.t)) * Math.PI);
      ctx.beginPath();
      ctx.fillStyle = "rgba(" + dot + ", " + (0.85 * fade).toFixed(3) + ")";
      ctx.shadowColor = "rgba(" + dot + ", 0.9)";
      ctx.shadowBlur = 6;
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    if (!reduceMotion) {
      step();
      rafId = window.requestAnimationFrame(draw);
    }
  }

  function start() {
    resize();
    draw();
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (rafId) window.cancelAnimationFrame(rafId);
      start();
    }, 150);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
