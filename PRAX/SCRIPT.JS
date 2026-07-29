/* script.js — interactions: parallax, web-trail, carousel, quiz, Konami suit unlock, audio toggle */

document.addEventListener('DOMContentLoaded', () => {
  // Basic references
  const canvas = document.getElementById('webCanvas');
  const ctx = canvas.getContext('2d');
  const muteBtn = document.getElementById('muteBtn');
  let audioEnabled = true;
  const hoverSound = new Audio('assets/web-sound.mp3'); hoverSound.volume = 0.25;

  // Resize canvas
  function resizeCanvas(){
    canvas.width = window.innerWidth * devicePixelRatio;
    canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.scale(devicePixelRatio, devicePixelRatio);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Web-trail points
  const points = [];
  const MAX_POINTS = 24;

  function addPoint(x,y){
    points.push({x,y,life:1});
    if(points.length>MAX_POINTS) points.shift();
  }

  // Mouse / touch movement -> trail
  let isTouch = false;
  window.addEventListener('mousemove', e => {
    addPoint(e.clientX, e.clientY);
    if (audioEnabled) hoverSound.play().catch(()=>{});
  });
  window.addEventListener('touchmove', e=>{
    isTouch = true;
    const t = e.touches[0];
    if(t) addPoint(t.clientX, t.clientY);
  }, {passive:true});

  // Draw loop for trail
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    // fade older points
    for(let i=0;i<points.length;i++){
      const p = points[i];
      p.life *= 0.96;
    }
    // draw lines
    if(points.length>1){
      ctx.lineWidth = 2;
      for(let i=0;i<points.length-1;i++){
        const a = points[i], b = points[i+1];
        ctx.beginPath();
        ctx.strokeStyle = `rgba(255,255,255,${0.12 * a.life})`;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);

  // Parallax on scroll
  const parallaxLayers = document.querySelectorAll('.parallax-layer');
  function onScroll(){
    const sc = window.scrollY;
    parallaxLayers.forEach(layer=>{
      const speed = parseFloat(layer.dataset.speed) || 0;
      layer.style.transform = `translateY(${sc * speed}px)`;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();

  // Swinger slight follow to mouse for depth
  const swinger = document.getElementById('swinger');
  window.addEventListener('mousemove', e=>{
    const cx = window.innerWidth/2, cy = window.innerHeight/2;
    const dx = (e.clientX - cx)/cx;
    const dy = (e.clientY - cy)/cy;
    swinger.style.transform = `translate(${dx*6}px, ${dy*6}px) rotate(${dx*6}deg)`;
  });

  // Carousel
  const track = document.getElementById('carouselTrack');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  let index = 0;
  function updateCarousel(){
    const panels = track.querySelectorAll('.panel');
    const w = track.clientWidth;
    const panelWidth = panels[0] ? panels[0].getBoundingClientRect().width : w;
    track.style.transform = `translateX(${-(panelWidth + 16) * index}px)`;
  }
  prevBtn.addEventListener('click', ()=>{ index = Math.max(0, index-1); updateCarousel(); });
  nextBtn.addEventListener('click', ()=>{ index = Math.min(Math.max(0, track.children.length-1), index+1); updateCarousel(); });
  window.addEventListener('resize', updateCarousel);
  updateCarousel();

  // Simple Quiz
  const quizData = [
    {q:"Who is Spider‑Man's alter ego?", choices:["Bruce Wayne","Peter Parker","Clark Kent","Tony Stark"], a:1},
    {q:"What city does Spider‑Man protect?", choices:["Gotham","Metropolis","New York","Central City"], a:2},
    {q:"What power is NOT Spider-Man's?", choices:["Web-swinging","Wall-crawling","Flight","Spider-sense"], a:2}
  ];
  let qIndex=0, score=0;
  const questionEl = document.getElementById('question');
  const choicesEl = document.getElementById('choices');
  const nextQ = document.getElementById('nextQ');
  const resultEl = document.getElementById('quizResult');

  function showQuestion(){
    const q = quizData[qIndex];
    questionEl.textContent = q.q;
    choicesEl.innerHTML = '';
    q.choices.forEach((c,i)=>{
      const b = document.createElement('button');
      b.className = 'choice-btn';
      b.textContent = c;
      b.addEventListener('click', ()=>{
        if(i===q.a){ b.classList.add('correct'); score++; }
        else { b.classList.add('wrong'); choicesEl.children[q.a].classList.add('correct'); }
        Array.from(choicesEl.children).forEach(btn=>btn.disabled=true);
      });
      choicesEl.appendChild(b);
    });
    resultEl.textContent = `Question ${qIndex+1} of ${quizData.length}`;
  }
  nextQ.addEventListener('click', ()=>{
    qIndex++;
    if(qIndex >= quizData.length){
      resultEl.textContent = `Quiz complete — Score: ${score}/${quizData.length}`;
      qIndex = 0; score = 0;
    } else showQuestion();
  });
  showQuestion();

  // Konami code — unlock suit toggle
  const konami = [38,38,40,40,37,39,37,39,66,65];
  let kpos = 0;
  window.addEventListener('keydown', e=>{
    if(e.keyCode === konami[kpos]){ kpos++; if(kpos===konami.length) { toggleSuit(); kpos=0; } }
    else kpos = 0;
  });

  function toggleSuit(){
    document.documentElement.style.setProperty('--accent', getComputedStyle(document.documentElement).getPropertyValue('--accent') === '#e22b2b' ? '#4ee3d2' : '#e22b2b');
    // fun visual feedback
    document.body.animate([{filter:'hue-rotate(0deg)'},{filter:'hue-rotate(180deg)'},{filter:'hue-rotate(0deg)'}],{duration:1200});
    // small sound
    if(audioEnabled){
      const s = new Audio('assets/suit-sfx.mp3'); s.volume = 0.35; s.play().catch(()=>{});
    }
    alert('Suit toggled — Easter egg unlocked!');
  }

  // Mute toggle
  muteBtn.addEventListener('click', () => {
    audioEnabled = !audioEnabled;
    muteBtn.textContent = audioEnabled ? '🔊' : '🔈';
    muteBtn.setAttribute('aria-pressed', String(!audioEnabled));
  });

  // Accessibility: allow keyboard navigation for cards
  document.querySelectorAll('.card').forEach(c=>{
    c.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' ') c.classList.toggle('flipped'); });
  });

  // Simple polite lazy-loading of images: swap data-src pattern (if we used)
  // (Note: images in this scaffold are regular <img> — you can swap to data-src and lazy load.)

});