// Lightweight pastel cursor wisps inspired by the supplied reference.
(function () {
  'use strict';
  var motion = matchMedia('(prefers-reduced-motion: reduce)');
  var fine = matchMedia('(pointer: fine)');
  var canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true'); canvas.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9000;opacity:.45';
  var ctx = canvas.getContext('2d'); if (!ctx) return;
  var particles = [], frame = 0, last = null, hue = 170;
  function size() { var scale = Math.min(devicePixelRatio || 1, 1.5); canvas.width = innerWidth * scale; canvas.height = innerHeight * scale; canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px'; ctx.setTransform(scale,0,0,scale,0,0); }
  function stop() { cancelAnimationFrame(frame); frame = 0; particles = []; last = null; ctx.clearRect(0,0,innerWidth,innerHeight); }
  function draw() {
    ctx.clearRect(0,0,innerWidth,innerHeight);
    particles = particles.filter(function (p) { return p.life > 0; });
    particles.forEach(function (p) {
      p.life -= .025; p.x += p.vx; p.y += p.vy - .4; p.radius += .35;
      var gradient = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.radius);
      gradient.addColorStop(0,'hsla(' + p.hue + ',85%,75%,' + Math.max(0,p.life * .16) + ')');
      gradient.addColorStop(.55,'hsla(' + (p.hue+40) + ',85%,77%,' + Math.max(0,p.life * .08) + ')');
      gradient.addColorStop(1,'transparent'); ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(p.x,p.y,p.radius,0,Math.PI*2); ctx.fill();
    });
    frame = particles.length ? requestAnimationFrame(draw) : 0;
  }
  document.addEventListener('pointermove', function (event) {
    if (motion.matches || !fine.matches || document.hidden || document.documentElement.classList.contains('cms-editing') || event.target.closest('input,textarea,select,.cms-bar,.cms-template-panel,.color-tools')) { last = null; return; }
    var x = event.clientX, y = event.clientY;
    if (last) {
      var distance = Math.hypot(x-last.x,y-last.y), count = Math.min(12, Math.ceil(distance/8));
      for (var i=0;i<count;i++) { var t = i/count; particles.push({x:last.x+(x-last.x)*t,y:last.y+(y-last.y)*t,vx:(Math.random()-.5)*1.2,vy:(Math.random()-.5)*1.2,radius:12,life:1,hue:hue}); hue=(hue+3)%360; }
      if (particles.length>160) particles.splice(0,particles.length-160);
      if (!frame && particles.length) frame=requestAnimationFrame(draw);
    }
    last={x:x,y:y};
  }, { passive:true });
  document.addEventListener('visibilitychange',stop); motion.addEventListener('change',stop);
  document.addEventListener('pointerout',function (e) { if (!e.relatedTarget) last=null; });
  window.addEventListener('resize',size); document.body.appendChild(canvas); size();
})();
