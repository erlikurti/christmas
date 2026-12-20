(() => {
  "use strict";

  const STORE_KEY = "nana-pushi-world-v1";
  const defaultContent = {
    nana: "Nana",
    pushi: "Pushi",
    signoff: "Your Pushi",
    letter: `My lovely Nana,\n\nThere are a hundred little things about being with you that I keep close: your smile when something makes you laugh for real, the way your eyes light up when you tell me a story, and how even an ordinary day feels warmer when we share it.\n\nThank you for being exactly who you are. I love your kindness, your spark, your funny little ways, and all the details that make you unmistakably you. The memories we have made mean so much to me, and I feel lucky every time I get to add another one beside you.\n\nI love you, Nana. I’m excited for every meal, walk, late-night chat, silly photo, and new little adventure still waiting for us. Whatever the day brings, my favourite part is getting to share it with you.\n\nAll my love,`,
    secret: "My favourite place in the whole world is wherever I get to be beside you. I love you, Nana — here’s to all the little adventures still ahead of us. ♥",
    messages: [
      "Your smile has a way of making the whole room feel softer.",
      "I love the way your eyes tell the whole story before you say a word.",
      "You make ordinary little moments feel like the ones I want to remember.",
      "Your personality is my favourite mix of warmth, wit, and a little bit of magic.",
      "I notice the thoughtful things you do, even the ones you think nobody sees.",
      "You can make me laugh when I least expect it.",
      "I love how completely yourself you are.",
      "Being around you makes a quiet day feel like a good day.",
      "You have the sweetest way of caring about the people you love.",
      "Your voice is one of my favourite sounds.",
      "I love your little expressions and the faces you pull.",
      "You bring so much colour to the most everyday things.",
      "I love how there is always something new to learn about you.",
      "You make our photos feel like little time capsules.",
      "Most of all, I love that you are you — my Nana."
    ],
    quiz: [
      { q: "What do I call you?", a: "Nana", options: ["Nana", "Moonbeam", "Sunshine"] },
      { q: "What is my nickname?", a: "Pushi", options: ["Pushi", "Captain", "Starlord"] },
      { q: "What makes a perfect day together?", a: "Any day with you", options: ["Any day with you", "A day without phones", "A long holiday"] },
      { q: "What do I want more of with you?", a: "New memories", options: ["New memories", "More sleep", "More snacks"] },
      { q: "Where is my favourite place?", a: "By your side", options: ["By your side", "On a beach", "In a café"] }
    ],
    dateIdeas: ["A cosy dinner and a long walk", "Pick a new café and rate the desserts", "A sunset picnic with our favourite snacks", "Take a little day trip somewhere new", "Movie night: you choose the film, I bring the treats", "Cook a recipe neither of us has tried", "Recreate one of our favourite photos"]
  };
  const rooms = [
    { id: "universe", name: "Our Universe", icon: "✧", state: "Find your stars", x: 50, y: 23 },
    { id: "memories", name: "Our Memories", icon: "▣", state: "Little time capsules", x: 25, y: 45 },
    { id: "love", name: "Little Things I Love", icon: "❀", state: "A garden of reasons", x: 75, y: 45 },
    { id: "games", name: "The Game Room", icon: "♧", state: "Play a little", x: 32, y: 73 },
    { id: "adventure", name: "Our Next Adventure", icon: "☾", state: "Dream up a date", x: 68, y: 73 },
    { id: "letter", name: "The Love Letter", icon: "✉", state: "A note from Pushi", x: 50, y: 91 },
    { id: "secret", name: "The Secret Room", icon: "✦", state: "A little surprise", x: 84, y: 87, secret: true }
  ];
  const symbols = ["♥", "✿", "☾", "✦"];
  const wheelPrizes = [
    "One long, unhurried cuddle.", "A dessert date — your pick.", "Tell me your favourite little memory of us.", "A sunset walk, just us two.",
    "You choose tonight’s movie (and the snacks).", "A handwritten note from me.", "A new café adventure together.", "A kiss and a very good compliment."
  ];
  const state = loadState();
  let room = state.entered ? "map" : "intro";
  let game = "quiz";
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let memoryDeck = [];
  let memoryPicks = [];
  let memoryMatches = 0;
  let findHearts = [];
  let heartsFound = [];
  let puzzleOrder = [3, 0, 7, 4, 1, 6, 2, 5, 8];
  let puzzlePick = null;
  let wheelBusy = false;
  let wheelTurn = 0;
  let gameSessionComplete = false;
  let openedLetter = false;
  let secretOpened = false;
  let activePhoto = 0;
  let customizationTab = "basics";
  let toastTimer;
  let audio = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return {
        entered: saved.entered === true,
        visited: Array.isArray(saved.visited) ? saved.visited : [],
        completed: Array.isArray(saved.completed) ? saved.completed : [],
        foundHearts: Array.isArray(saved.foundHearts) ? saved.foundHearts : [],
        stars: Number.isFinite(saved.stars) ? saved.stars : 0,
        content: { ...defaultContent, ...(saved.content || {}) },
        photos: Array.from({ length: 12 }, (_, index) => ({ src: "", caption: "", date: "", ...(saved.photos?.[index] || {}) })),
        wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
        plans: Array.isArray(saved.plans) ? saved.plans : [],
        musicData: saved.musicData || "",
        musicName: saved.musicName || "",
        musicVolume: Number.isFinite(saved.musicVolume) ? saved.musicVolume : 0.4,
        visitedStars: Array.isArray(saved.visitedStars) ? saved.visitedStars : [],
        secretUnlocked: saved.secretUnlocked === true,
        planDate: saved.planDate || "",
        generatedIdea: saved.generatedIdea || "",
        wheelResult: saved.wheelResult || ""
      };
    } catch (error) {
      console.warn("Saved story could not be read; starting a fresh copy.", error);
      return {
        entered: false, visited: [], completed: [], foundHearts: [], stars: 0,
        content: { ...defaultContent },
        photos: Array.from({ length: 12 }, () => ({ src: "", caption: "", date: "" })),
        wishlist: [], plans: [], musicData: "", musicName: ""
      };
    }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      return true;
    } catch (error) {
      console.error("Could not save your changes in this browser.", error);
      toast("Storage is full. Try removing a large photo or audio file.");
      return false;
    }
  }
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const markRoom = (id) => {
    if (!state.visited.includes(id)) {
      state.visited.push(id);
      save();
    }
  };
  function award(id, amount = 1) {
    if (id.startsWith("game-") && id !== "game-quiz") gameSessionComplete = true;
    if (!state.completed.includes(id)) {
      state.completed.push(id);
      state.stars += amount;
      save();
      toast(`A little star for you ✦`);
    }
    if (canUnlockSecret()) {
      state.secretUnlocked = true;
      save();
    }
  }
  function canUnlockSecret() { return state.completed.length >= 3 || state.foundHearts.length >= 5; }
  function toast(message) {
    const node = document.getElementById("toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("show"), 2600);
  }
  function burstHearts(x, y) {
    for (let i = 0; i < 5; i++) {
      const heart = document.createElement("span");
      heart.className = "heart-burst";
      heart.textContent = i % 2 ? "✦" : "♥";
      heart.style.left = `${x + (Math.random() * 50 - 25)}px`;
      heart.style.top = `${y + (Math.random() * 25 - 10)}px`;
      document.body.appendChild(heart);
      setTimeout(() => heart.remove(), 1000);
    }
  }
  function stars() {
    return Array.from({ length: 18 }, (_, i) => `<i class="sparkle" style="left:${(i * 43 + 8) % 97}%;top:${(i * 71 + 6) % 91}%;animation-delay:${(i % 5) * -.6}s"></i>`).join("");
  }
  function go(id) {
    if (id === "secret" && !state.secretUnlocked && !canUnlockSecret()) {
      toast("Find five little hearts or finish any three games to discover this room.");
      return;
    }
    room = id;
    if (id !== "intro" && id !== "map") markRoom(id);
    if (id === "games") resetGame("quiz");
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function render() {
    const app = document.getElementById("app");
    if (room === "intro") app.innerHTML = renderIntro();
    else if (room === "map") app.innerHTML = renderMap();
    else app.innerHTML = renderRoom(room);
    document.getElementById("overlay-root").innerHTML = "";
    document.getElementById("toast").className = "toast";
  }
  function renderIntro() {
    return `<main class="app-shell intro night-sky">${stars()}<div class="intro-inner">
      <div class="intro-topline">A little story, made for you</div>
      <h1>THE WORLD<br>OF NANA</h1>
      <div class="intro-subtitle">A little universe made just for you.</div>
      <div class="intro-byline">Created with love by your ${esc(state.content.pushi)}.</div>
      <div class="door-wrap"><div class="door-glow"></div><div class="envelope" aria-hidden="true"></div></div>
      <button class="intro-enter" data-action="enter">Tap the little envelope to enter <span aria-hidden="true">　→</span></button>
      <div class="tiny-note">Best opened slowly, with a little room to smile.</div>
    </div></main>`;
  }
  function renderMap() {
    const visitedCount = state.visited.filter((id) => id !== "map").length;
    const secretVisible = state.secretUnlocked || canUnlockSecret();
    const roomNodes = rooms.map((item) => {
      const isVisited = state.visited.includes(item.id);
      const hidden = item.secret && !secretVisible;
      const status = item.secret && !secretVisible ? "Find 5 hearts or 3 games" : isVisited ? "Visited ✦" : "Ready to explore";
      return `<button class="place ${isVisited || item.secret && secretVisible ? "unlocked" : ""} ${hidden ? "" : ""} ${item.secret ? `secret-place ${secretVisible ? "visible" : ""}` : ""}" style="--x:${item.x}%;--y:${item.y}%" data-room="${item.id}" aria-label="Visit ${esc(item.name)}${item.secret && !secretVisible ? ", locked" : ""}">
        <span class="place-orb">${item.secret && !secretVisible ? "?" : item.icon}</span>
        <span class="place-name">${esc(item.name)}</span><span class="place-state">${esc(status)}</span>
      </button>`;
    }).join("");
    return `<main class="app-shell map-page night-sky">${stars()}
      <header class="map-top"><div class="wordmark">A world for two</div><div class="top-actions">
        <button class="icon-button music-toggle" data-action="music" aria-label="Play or pause music">♫</button>
        <button class="icon-button" data-action="customize" aria-label="Open customization">⚙</button>
      </div></header>
      <section class="map-heading"><div class="eyebrow" style="color:#d5ae8a">Welcome to your little world</div><h1>The World of ${esc(state.content.nana)} &amp; ${esc(state.content.pushi)}</h1><p>Choose a little place to wander into.</p>
        <div class="progress-line"><span><b>${visitedCount}</b> rooms wandered</span><span><b>${state.stars}</b> little stars</span><span><b>${state.foundHearts.length}</b> hidden hearts</span></div>
      </section>
      <section class="map-canvas" aria-label="World map"><svg class="map-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M50 23 C39 32 27 35 25 45 M50 23 C62 34 71 33 75 45 M25 45 C25 57 28 66 32 73 M75 45 C73 56 71 66 68 73 M32 73 C36 84 43 89 50 91 M68 73 C62 83 56 88 50 91 M68 73 C73 79 79 83 84 87"></path></svg>${roomNodes}</section>
      <footer class="map-footer"><span>Every little door opens onto a different memory.</span><button class="reset-link" data-action="restart">Start our story again</button></footer>
    </main>`;
  }
  const roomMeta = {
    universe: ["Our Universe", "A whole sky of tiny things I want you to know."],
    memories: ["Our Memories", "Little snapshots of the time, the place, and the two of us."],
    love: ["Little Things I Love About You", "A few of the many things I notice, tucked into little surprises."],
    games: ["The Game Room", "Five little ways to play, smile, and win a star."],
    adventure: ["Our Next Adventure", "Let’s keep making plans worth looking forward to."],
    letter: ["The Love Letter", "A few things I wanted you to have in writing."],
    secret: ["The Secret Room", "You found your way to the little surprise."]
  };
  function renderRoom(id) {
    const [title, subtitle] = roomMeta[id];
    return `<main class="app-shell room-shell">
      <header class="room-header"><div class="room-brand"><button class="back-button" data-action="map" aria-label="Back to world map">←</button><div><div class="room-brand-name">The World of ${esc(state.content.nana)}</div><div class="room-header-title">${esc(title)}</div></div></div>
        <div class="top-actions"><button class="icon-button music-toggle" data-action="music" aria-label="Play or pause music" style="color:#81434f;border-color:var(--line)">♫</button><button class="icon-button" data-action="customize" aria-label="Open customization" style="color:#81434f;border-color:var(--line)">⚙</button></div>
      </header><div class="room-content">${renderRoomBody(id, subtitle)}</div>
    </main>`;
  }
  function introBlock(title, subtitle) {
    return `<div class="room-intro"><div class="eyebrow">${esc(state.content.nana)} &amp; ${esc(state.content.pushi)} <span aria-hidden="true">✦</span></div><h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>`;
  }
  function renderRoomBody(id, subtitle) {
    if (id === "universe") return `${introBlock("Our Universe", subtitle)}<div class="universe-grid">
      <section class="constellation-card"><div class="constellation-title">The two brightest stars I know</div>
        <svg class="constellation-svg" viewBox="0 0 500 390" preserveAspectRatio="none" aria-hidden="true"><path d="M89 127 L169 89 L231 168 L323 90 L404 158 L339 257 L228 285 L153 238 L89 127 M169 89 L153 238 M231 168 L339 257 M323 90 L228 285"></path></svg>
        <div class="constellation-names">${esc(state.content.nana)} <span>✦</span> ${esc(state.content.pushi)}</div>
        ${[
          [18,32,0],[34,23,1],[46,43,2],[65,24,3],[81,41,4],[67,66,5],[46,73,6],[30,61,7],[17,52,8],[54,59,9]
        ].map(([x,y,index]) => `<button class="star-button ${state.visitedStars?.includes(index) ? "visited" : ""}" style="left:${x}%;top:${y}%" data-star="${index}" aria-label="Reveal a little message">✦</button>`).join("")}
      </section>
      <aside class="universe-side"><div class="paper-panel stat-panel"><div><div class="section-label">Your little world</div><h3>Made of all your favourite things</h3></div><strong>${state.visited.filter((v)=>v!=="map").length}<span style="font-size:1.2rem;color:#be8588"> / 7</span></strong><div class="muted" style="font-size:.75rem">rooms wandered into</div></div>
       <div class="paper-panel stat-panel"><div><div class="section-label">Collected</div><h3>Little stars for your journey</h3></div><strong>${state.stars}<span style="font-size:1.2rem;color:#be8588"> ✦</span></strong><div class="muted" style="font-size:.75rem">${state.foundHearts.length} / 5 hidden hearts found</div></div>
       <div class="paper-panel note-panel"><div class="section-label">A little reminder</div><p>You make this whole universe feel like home.</p></div>
      </aside></div><div class="message-reveal" id="star-message">Tap any star to discover a little note.</div>`;
    if (id === "memories") return `${introBlock("Our Memories", subtitle)}<div class="gallery-tools"><span class="customize-hint">Twelve little frames, ready for moments you love. Use ⚙ to add photos, captions, and dates.</span><button class="secondary-button small-button" data-action="customize" data-tab="gallery">✧ Add photos</button></div>
      <div class="photo-grid">${state.photos.slice(0,12).map((photo,index) => `<button class="photo-tile" data-photo="${index}" aria-label="${photo.src ? `View photo ${index+1}` : `Add a photo to frame ${index+1}`}">
        ${photo.src ? `<img src="${esc(photo.src)}" alt="${esc(photo.caption || `Memory ${index+1}`)}" loading="lazy">` : `<span class="photo-placeholder"><span>✧</span></span>`}
        <span class="photo-caption"><b>${esc(photo.caption || `A little memory ${String(index+1).padStart(2,"0")}`)}</b><small>${esc(photo.date || "A moment to keep")}</small></span></button>`).join("")}</div>`;
    if (id === "love") return `${introBlock("Little Things I Love About You", subtitle)}
      <div class="love-object-grid">${state.content.messages.map((message,index) => {
        const icons = ["❀","✦","♡","✉","❋","☾","🎁","✿","☆","💌","❁","✧","🌷","✨","♥"];
        return `<button class="love-object" data-love="${index}"><span class="object-icon">${icons[index % icons.length]}</span><span>Open your little ${["flower","star","note","gift","surprise"][index % 5]}</span></button>`;
      }).join("")}</div>
      <div class="love-message-box" id="love-message"><div class="section-label">A little thing I love about you</div><p></p></div>`;
    if (id === "games") return `${introBlock("The Game Room", subtitle)}
      <div class="game-tabs" role="tablist">${[
        ["quiz","Us quiz"],["memory","Memory match"],["find","Find the hearts"],["puzzle","Love puzzle"],["wheel","Wheel of love"]
      ].map(([key,label]) => `<button class="game-tab ${game===key?"active":""}" role="tab" data-game="${key}">${label}</button>`).join("")}</div>
      <section class="paper-panel game-board" id="game-board">${renderGame()}</section>`;
    if (id === "adventure") return renderPlanner(subtitle);
    if (id === "letter") return `${introBlock("A Letter for You", subtitle)}
      <section class="letter-stage"><div class="letter-envelope"><div class="wax-seal">♥</div></div><article class="letter-paper ${openedLetter?"open":""}" id="letter-paper"><div class="section-label">To my lovely ${esc(state.content.nana)}</div><p>${esc(state.content.letter)}</p><p class="letter-signoff">With all my love,<br>${esc(state.content.signoff)}</p></article></section>
      <div class="inline-actions" style="justify-content:center;margin-top:21px"><button class="primary-button" data-action="open-letter">${openedLetter?"Read my letter again":"Open your letter"}　✉</button></div>`;
    if (id === "secret") return `${introBlock("You found the secret", subtitle)}
      <section class="secret-stage ${secretOpened?"unsealed":""}" id="secret-stage"><div>${secretOpened?"<div class='secret-gift' aria-hidden='true'></div>":"<div class='secret-gift' aria-hidden='true'></div>"}<div class="section-label" style="color:#d9b991">${secretOpened?"A little gift, just for you":"A little something is waiting"}</div><h2 class="serif" style="font-weight:400;font-size:clamp(1.8rem,5vw,2.4rem);margin:8px 0">${secretOpened?"For my favourite person":"Open your little surprise"}</h2><button class="primary-button" data-action="secret-open">${secretOpened?"Open it again":"Unwrap your gift"}　✦</button><p class="secret-message ${secretOpened?"visible":""}" id="secret-message">${esc(state.content.secret)}</p></div></section>`;
    return "";
  }
  function renderGame() {
    if (gameSessionComplete) {
      const results = {
        memory: ["Lovely matching.", "You found all four pairs — a little star is yours."],
        find: ["Every heart, found.", "You found all five hidden hearts. The secret room is waiting for you."],
        puzzle: ["A little note, all together.", "You pieced together a little love note. Keep the words close."],
        wheel: ["The wheel chose for you.", state.wheelResult || "A little star is yours."]
      };
      const [title, message] = results[game] || ["You played beautifully.", "A little star is yours."];
      return gameSuccess(title, message);
    }
    if (game === "quiz") return renderQuiz();
    if (game === "memory") return renderMemory();
    if (game === "find") return renderFind();
    if (game === "puzzle") return renderPuzzle();
    return renderWheel();
  }
  function gameSuccess(title, message) {
    return `<div class="game-success"><div class="success-icon">✦</div><h3>${esc(title)}</h3><p>${esc(message)}</p><button class="secondary-button small-button" data-action="replay">Play again</button></div>`;
  }
  function renderQuiz() {
    const questions = state.content.quiz;
    if (quizIndex >= questions.length) return gameSuccess(`Look at you, ${esc(state.content.nana)}!`, `You got ${quizScore} out of ${questions.length}. The best answer is always more time together.`);
    const current = questions[quizIndex];
    const options = [...current.options].sort((a,b) => a.localeCompare(b, "en"));
    return `<div class="section-label">Game 01 · A little quiz</div><h2 class="game-title">How well do you know us?</h2><p class="game-desc">Pick the answer you think your Pushi would choose. No pressure — every answer is a sweet one.</p>
      <div class="quiz-progress">Question ${quizIndex+1} of ${questions.length}</div><div class="quiz-question">${esc(current.q)}</div>
      <div class="answer-list">${options.map(option => `<button class="answer-choice" data-answer="${esc(option)}" ${quizAnswered?"disabled":""}>${esc(option)}</button>`).join("")}</div>
      ${quizAnswered?`<div class="inline-actions" style="justify-content:space-between;margin-top:17px"><span class="muted" style="font-size:.8rem">${options.find(o => o===current.a) ? "That’s the one I had in mind ✦" : `My answer was: ${esc(current.a)}`}</span><button class="primary-button small-button" data-action="quiz-next">${quizIndex===questions.length-1?"See how you did":"Next question"} →</button></div>`:""}`;
  }
  function renderMemory() {
    if (!memoryDeck.length) initMemory();
    return `<div class="section-label">Game 02 · A little matching</div><h2 class="game-title">Memory Match</h2><p class="game-desc">Turn over two cards at a time and find all four matching pairs. Take your time.</p>
      <div class="memory-grid">${memoryDeck.map((card,index) => `<button class="memory-card ${card.flipped?"flipped":""} ${card.matched?"matched":""}" data-memory="${index}" aria-label="${card.flipped||card.matched?card.symbol:"Face-down memory card"}" ${card.matched||memoryPicks.length===2?"disabled":""}>${card.flipped||card.matched?card.symbol:""}</button>`).join("")}</div>
      <div style="text-align:center;color:#9b7c82;font-size:.75rem">${memoryMatches} of 4 pairs found</div>`;
  }
  function initMemory() {
    memoryDeck = [...symbols, ...symbols].map((symbol,index) => ({ symbol, id:index, flipped:false, matched:false })).sort(() => Math.random() - .5);
    memoryPicks = [];
    memoryMatches = 0;
  }
  function initFind() {
    findHearts = Array.from({ length: 18 }, (_,i) => i).sort(() => Math.random() - .5).slice(0,5);
    heartsFound = [];
  }
  function renderFind() {
    if (!findHearts.length) initFind();
    return `<div class="section-label">Game 03 · Look closely</div><h2 class="game-title">Find the Hearts</h2><p class="game-desc">Five little hearts are tucked into this starry night. Tap around until you find them. Every one counts toward a secret.</p>
      <div class="inline-actions" style="justify-content:space-between;margin-bottom:12px"><span class="pill">♥　${heartsFound.length} / 5 found</span><span class="muted" style="font-size:.75rem">Hint: the heart is hiding under a star</span></div>
      <div class="hidden-heart-scene">${Array.from({ length:18 },(_,index) => `<button class="find-spot ${heartsFound.includes(index)?"found":""}" data-find="${index}" aria-label="${heartsFound.includes(index)?"Heart found":"Search this spot"}">${heartsFound.includes(index)?"♥":"✧"}</button>`).join("")}</div>
      ${heartsFound.length===5?`<div class="inline-actions" style="justify-content:center;margin-top:16px"><button class="primary-button small-button" data-action="finish-find">Keep your little star ✦</button></div>`:""}`;
  }
  const puzzleWords = ["In your smile,","I find my favourite","little place to be;","in all our days,","the best part is","you beside me.","Let’s keep on","making memories,","just you and me."];
  function renderPuzzle() {
    const solved = puzzleOrder.every((value,index) => value===index);
    if (solved) return `<div class="game-success"><div class="success-icon">♡</div><h3>Just you and me.</h3><p>“In your smile, I find my favourite little place to be; in all our days, the best part is you beside me. Let’s keep on making memories, just you and me.”</p><button class="primary-button small-button" data-action="finish-puzzle">Keep your star ✦</button></div>`;
    return `<div class="section-label">Game 04 · Put the pieces together</div><h2 class="game-title">Love Puzzle</h2><p class="game-desc">Tap two pieces to swap them until this little note reads in order. A line starts with the number on its tile.</p>
      <div class="puzzle-board">${puzzleOrder.map((word,index) => `<button class="puzzle-piece ${puzzlePick===index?"selected":""}" data-puzzle="${index}"><span style="display:block;color:#a68484;font-size:.65rem;margin-bottom:4px">${word+1}</span>${esc(puzzleWords[word])}</button>`).join("")}</div>
      <div style="text-align:center"><button class="secondary-button small-button" data-action="shuffle-puzzle">Mix the pieces again</button></div>`;
  }
  function renderWheel() {
    return `<div class="section-label">Game 05 · Let fate pick</div><h2 class="game-title">The Wheel of Love</h2><p class="game-desc">Give the wheel a spin. It’s full of tiny compliments, sweet plans, and surprises.</p>
      <div class="wheel-wrap"><div class="wheel-pointer">▼</div><div class="wheel" id="wheel" style="transform:rotate(${wheelTurn}deg)"><div class="wheel-legend">${wheelPrizes.map((_,i)=>`<span style="transform:rotate(${i*45}deg) translateY(-85px)">${["♥","✦","♡","✿","♥","☾","♡","✧"][i]}</span>`).join("")}</div></div>
      <div class="wheel-result" id="wheel-result">${state.wheelResult?esc(state.wheelResult):`Ready when you are, ${esc(state.content.nana)}.`}</div>
      <button class="primary-button" data-action="spin" ${wheelBusy?"disabled":""}>${wheelBusy?"Spinning…":"Spin the wheel"}　↻</button></div>`;
  }
  function renderPlanner(subtitle) {
    return `${introBlock("Our Next Adventure", subtitle)}
      <div class="planner-grid"><section class="paper-panel"><div class="section-label">Pick a little date</div><h2 class="game-title" style="margin-top:8px">Something lovely, soon</h2><label class="field-label" for="plan-date" style="margin-top:18px">When should we go?</label><input id="plan-date" class="field" type="date" value="${esc(state.planDate||"")}">
        <label class="field-label" for="date-idea" style="margin-top:15px">Choose a date idea</label><select class="field" id="date-idea">${state.content.dateIdeas.map((idea,index)=>`<option value="${index}">${esc(idea)}</option>`).join("")}</select>
        <div class="inline-actions" style="margin-top:14px"><button class="primary-button small-button" data-action="save-plan">Add to our plans</button><button class="secondary-button small-button" data-action="generate-date">Surprise me ✧</button></div><div class="idea-output" id="idea-output">${state.generatedIdea?esc(state.generatedIdea):"Your next little adventure could be anything."}</div>
        <div class="section-label">Make a wish list</div><div class="upload-row" style="margin-top:10px"><input class="field" id="wishlist-input" placeholder="A place or thing to do together…" style="flex:1;min-width:180px"><button class="secondary-button small-button" data-action="add-wish">Add wish</button></div>
        ${renderWishlist()}</section>
        <section class="paper-panel"><div class="section-label">On the horizon</div><h2 class="game-title" style="margin-top:8px">Our little plans</h2><ul class="wishlist">${state.plans.length?state.plans.map((plan,index)=>`<li><span><b style="font-weight:600">${esc(plan.idea)}</b><br><small class="muted">${esc(plan.date?new Date(`${plan.date}T12:00:00`).toLocaleDateString(undefined,{month:"long",day:"numeric",year:"numeric"}):"Whenever we choose")}</small></span><button class="remove-item" data-plan-remove="${index}" aria-label="Remove plan">×</button></li>`).join(""):`<li><span class="muted">Our first plan is waiting to be made ✧</span></li>`}</ul>
        <div style="height:1px;background:var(--line);margin:22px 0"></div><div class="section-label">Your custom date ideas</div><p class="customize-hint" style="line-height:1.5">Change the list of date ideas any time from the little ⚙ menu.</p></section></div>`;
  }
  function renderWishlist() {
    return `<ul class="wishlist">${state.wishlist.length?state.wishlist.map((item,index)=>`<li>${esc(item)}<button class="remove-item" data-wish-remove="${index}" aria-label="Remove wish">×</button></li>`).join(""):`<li><span class="muted">Your little wishlist is ready for ideas.</span></li>`}</ul>`;
  }
  function mountAudio() {
    if (!state.musicData) { toast("Add your favourite song in customization first."); return; }
    if (!audio) {
      audio = new Audio(state.musicData);
      audio.loop = true;
      audio.volume = Number(state.musicVolume ?? .4);
    }
    if (audio.paused) audio.play().then(() => toast(`Now playing ${state.musicName || "your song"} ♫`)).catch((error) => { console.warn("Music could not be played.", error); toast("Tap play again to start your music."); });
    else { audio.pause(); toast("Music paused."); }
  }
  function openCustomize(tab = "basics") {
    customizationTab = tab;
    renderCustomizeModal();
  }
  function renderCustomizeModal() {
    const root = document.getElementById("overlay-root");
    const tabs = ["basics","letter","notes","quiz","dates","gallery","music"];
    const labels = ["Names","Letter","Love notes","Quiz","Date ideas","Photos","Music"];
    const tabsHtml = tabs.map((tab,index)=>`<button class="custom-tab ${tab===customizationTab?"active":""}" data-custom-tab="${tab}">${labels[index]}</button>`).join("");
    let fields = "";
    const content = state.content;
    if (customizationTab === "basics") fields = `<label><span class="field-label">Her name / nickname</span><input class="field" data-content="nana" value="${esc(content.nana)}"></label><label><span class="field-label">Your name / nickname</span><input class="field" data-content="pushi" value="${esc(content.pushi)}"></label><label><span class="field-label">Letter sign-off</span><input class="field" data-content="signoff" value="${esc(content.signoff)}"></label><p class="custom-note">Your names appear throughout the story and on its little signposts.</p>`;
    else if (customizationTab === "letter") fields = `<label><span class="field-label">Your letter for ${esc(content.nana)}</span><textarea class="field" data-content="letter">${esc(content.letter)}</textarea></label><p class="custom-note">Keep it in your own words. Line breaks will be kept in the letter.</p>`;
    else if (customizationTab === "notes") fields = `<label><span class="field-label">One message per line (at least 15)</span><textarea class="field" data-lines="messages">${esc(content.messages.join("\n"))}</textarea></label><p class="custom-note">Each line becomes its own little flower, star, note, or gift.</p>`;
    else if (customizationTab === "quiz") fields = `<label><span class="field-label">One question per line: Question | correct answer | other answer | other answer</span><textarea class="field" data-quiz>${content.quiz.map(q=>[q.q,q.a,...q.options.filter(o=>o!==q.a)].join(" | ")).map(esc).join("\n")}</textarea></label><p class="custom-note">The quiz accepts any number of answer choices per question, separated with a vertical bar.</p>`;
    else if (customizationTab === "dates") fields = `<label><span class="field-label">One date idea per line</span><textarea class="field" data-lines="dateIdeas">${esc(content.dateIdeas.join("\n"))}</textarea></label><label><span class="field-label">Your secret-room message</span><textarea class="field" data-content="secret">${esc(content.secret)}</textarea></label><p class="custom-note">These date ideas show in the planner menu.</p>`;
    else if (customizationTab === "gallery") fields = `<p class="custom-note">Select a photo for any frame, then give your memory a caption and date. Photos are resized to fit this device and kept only in this browser.</p><div style="display:grid;gap:11px">${state.photos.slice(0,12).map((photo,index)=>`<div style="display:grid;grid-template-columns:48px minmax(0,1fr) 92px;gap:8px;align-items:center"><button class="photo-tile" data-gallery-preview="${index}" style="aspect-ratio:1;border-radius:10px">${photo.src?`<img src="${esc(photo.src)}" alt="">`:`<span class="photo-placeholder"><span>✧</span></span>`}</button><div><input class="field" placeholder="Caption for memory ${index+1}" data-photo-caption="${index}" value="${esc(photo.caption)}" style="padding:9px;margin-bottom:5px"><input class="field" placeholder="Date (optional)" data-photo-date="${index}" value="${esc(photo.date)}" style="padding:9px"></div><label class="secondary-button small-button" style="display:grid;place-items:center;cursor:pointer">Choose<input type="file" accept="image/*" class="photo-upload" data-photo-file="${index}"></label></div>`).join("")}</div>`;
    else if (customizationTab === "music") fields = `<p class="custom-note">Add a song you love. It will only play after you press the music button — never automatically.</p><div class="upload-row"><label class="secondary-button small-button" style="display:grid;place-items:center;cursor:pointer">Choose audio file<input type="file" accept="audio/*" class="photo-upload" id="music-file"></label><span class="muted" style="font-size:.77rem">${esc(state.musicName||"No song added yet")}</span></div><label style="display:block;margin-top:12px"><span class="field-label">Volume</span><input type="range" min="0" max="1" step=".05" value="${esc(state.musicVolume??.4)}" data-music-volume style="width:100%;accent-color:#81434f"></label>${state.musicData?`<button class="secondary-button small-button" data-action="clear-music" style="margin-top:10px">Remove song</button>`:""}`;
    root.innerHTML = `<div class="overlay-backdrop" data-action="close-overlay"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="custom-title"><div class="modal-head"><div><div class="eyebrow">Make this world yours</div><h2 id="custom-title">Little custom touches</h2></div><button class="modal-close" data-action="close-overlay" aria-label="Close customization">×</button></div><div class="custom-tabs">${tabsHtml}</div><div class="custom-fields">${fields}</div><div class="inline-actions" style="justify-content:flex-end;margin-top:18px"><button class="primary-button small-button" data-action="save-custom">Save changes</button></div></section></div>`;
  }
  function fileToData(file, maxDimension = 1300) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read the selected file."));
      reader.onload = () => {
        if (file.type.startsWith("audio/")) { resolve(reader.result); return; }
        const image = new Image();
        image.onerror = () => reject(new Error("This image could not be opened."));
        image.onload = () => {
          const scale = Math.min(1, maxDimension / Math.max(image.width,image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(image.width*scale);
          canvas.height = Math.round(image.height*scale);
          canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
          resolve(canvas.toDataURL("image/jpeg",.82));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function openViewer(index) {
    if (!state.photos[index]?.src) {
      openCustomize("gallery");
      return;
    }
    activePhoto = index;
    renderViewer();
  }
  function renderViewer() {
    const photo = state.photos[activePhoto];
    document.getElementById("overlay-root").innerHTML = `<div class="overlay-backdrop" data-action="close-overlay"><section class="modal" role="dialog" aria-modal="true" style="width:min(100%,840px);background:rgba(255,250,243,.97)"><div class="modal-head"><div><div class="eyebrow">One of our little moments</div><h2>${esc(photo.caption||"A memory to keep")}</h2><div class="muted" style="font-size:.8rem">${esc(photo.date)}</div></div><button class="modal-close" data-action="close-overlay" aria-label="Close photo">×</button></div><img class="viewer-image" src="${esc(photo.src)}" alt="${esc(photo.caption||"A memory")}"><div class="viewer-controls"><button class="secondary-button small-button" data-action="viewer-prev">← Previous</button><button class="secondary-button small-button" data-action="viewer-next">Next →</button></div></section></div>`;
  }
  function closeOverlay() { document.getElementById("overlay-root").innerHTML = ""; }
  function resetGame(key) {
    game = key;
    gameSessionComplete = false;
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;
    if (key === "memory") initMemory();
    if (key === "find") initFind();
    if (key === "puzzle") { puzzleOrder = [3,0,7,4,1,6,2,5,8]; puzzlePick = null; }
    if (key === "wheel") { wheelBusy = false; state.wheelResult = ""; }
  }
  function updateGameBoard() {
    const board = document.getElementById("game-board");
    if (board) board.innerHTML = renderGame();
  }

  document.addEventListener("click", async (event) => {
    const target = event.target.closest("button");
    if (!target) {
      if (event.target.classList?.contains("overlay-backdrop")) closeOverlay();
      return;
    }
    const action = target.dataset.action;
    if (action === "enter") { state.entered = true; save(); room = "map"; render(); return; }
    if (action === "map") { room = "map"; render(); return; }
    if (action === "customize") { openCustomize(target.dataset.tab || "basics"); return; }
    if (action === "music") { mountAudio(); return; }
    if (action === "restart") {
      if (!window.confirm("Start the story over? Your saved photos and custom messages will stay, but rooms, stars, plans, and game progress will reset.")) return;
      state.entered = false; state.visited = []; state.completed = []; state.foundHearts = []; state.stars = 0; state.secretUnlocked = false; state.plans = []; state.wishlist = []; save(); room = "intro"; render(); return;
    }
    if (action === "close-overlay") { closeOverlay(); return; }
    if (target.dataset.room) { go(target.dataset.room); return; }
    if (target.dataset.star !== undefined) {
      const messages = ["I love the way you laugh.", "My favourite view is right beside you.", "You make every day a little brighter.", "I love how completely yourself you are.", "We have so many good memories already.", "You are my favourite person to do nothing with.", "I’m so glad this little universe has you in it.", "You make home feel like a person.", "There is always more to love about you.", "Here’s to all the little things still to come."];
      const index = Number(target.dataset.star);
      state.visitedStars = [...new Set([...(state.visitedStars||[]),index])];
      save();
      target.classList.add("visited");
      document.getElementById("star-message").textContent = messages[index] || messages[0];
      burstHearts(event.clientX,event.clientY);
      return;
    }
    if (target.dataset.photo !== undefined) { openViewer(Number(target.dataset.photo)); return; }
    if (target.dataset.galleryPreview !== undefined) { openViewer(Number(target.dataset.galleryPreview)); return; }
    if (target.dataset.love !== undefined) {
      const idx = Number(target.dataset.love);
      const panel = document.getElementById("love-message");
      panel.querySelector("p").textContent = state.content.messages[idx];
      panel.classList.add("visible");
      target.classList.add("opened");
      burstHearts(event.clientX,event.clientY);
      return;
    }
    if (target.dataset.game) { resetGame(target.dataset.game); updateGameBoard(); document.querySelectorAll(".game-tab").forEach((el)=>el.classList.toggle("active",el===target)); return; }
    if (target.dataset.answer !== undefined && !quizAnswered) {
      const current = state.content.quiz[quizIndex];
      const correct = target.dataset.answer === current.a;
      if (correct) quizScore++;
      quizAnswered = true;
      target.classList.add(correct?"correct":"incorrect");
      document.querySelectorAll(".answer-choice").forEach((button)=>{ if(button.dataset.answer===current.a) button.classList.add("correct"); });
      updateGameBoard();
      const choice = document.querySelector(`.answer-choice[data-answer="${CSS.escape(target.dataset.answer)}"]`);
      if (choice) choice.classList.add(correct?"correct":"incorrect");
      return;
    }
    if (action === "quiz-next") {
      quizIndex++; quizAnswered=false;
      if (quizIndex >= state.content.quiz.length) award("game-quiz");
      updateGameBoard(); return;
    }
    if (target.dataset.memory !== undefined) {
      const index = Number(target.dataset.memory);
      memoryDeck[index].flipped = true; memoryPicks.push(index); updateGameBoard();
      if (memoryPicks.length === 2) {
        const [first,second] = memoryPicks;
        if (memoryDeck[first].symbol === memoryDeck[second].symbol) {
          memoryDeck[first].matched = memoryDeck[second].matched = true;
          memoryPicks = []; memoryMatches++;
          if (memoryMatches === 4) award("game-memory");
          updateGameBoard();
        } else setTimeout(() => {
          memoryDeck[first].flipped = memoryDeck[second].flipped = false; memoryPicks = []; updateGameBoard();
        },800);
      }
      return;
    }
    if (target.dataset.find !== undefined) {
      const index = Number(target.dataset.find);
      if (findHearts.includes(index) && !heartsFound.includes(index)) {
        heartsFound.push(index); state.foundHearts = [...new Set([...state.foundHearts,index])]; save();
        burstHearts(event.clientX,event.clientY);
        if (heartsFound.length === 5) { state.secretUnlocked = true; save(); }
      } else if (!heartsFound.includes(index)) toast("Not there… but keep looking ✧");
      updateGameBoard(); return;
    }
    if (target.dataset.puzzle !== undefined) {
      const index = Number(target.dataset.puzzle);
      if (puzzlePick === null) puzzlePick = index;
      else {
        [puzzleOrder[puzzlePick],puzzleOrder[index]] = [puzzleOrder[index],puzzleOrder[puzzlePick]];
        puzzlePick = null;
        if (puzzleOrder.every((value,i)=>value===i)) toast("The pieces fit — just like us. ♥");
      }
      updateGameBoard(); return;
    }
    if (action === "shuffle-puzzle") { puzzleOrder.sort(()=>Math.random()-.5); puzzlePick=null; updateGameBoard(); return; }
    if (action === "finish-puzzle") { award("game-puzzle"); updateGameBoard(); return; }
    if (action === "finish-find") { award("game-find"); updateGameBoard(); return; }
    if (action === "spin" && !wheelBusy) {
      wheelBusy = true; wheelTurn += 1440 + Math.floor(Math.random()*360);
      const wheel = document.getElementById("wheel");
      if (wheel) wheel.style.transform = `rotate(${wheelTurn}deg)`;
      target.disabled = true;
      setTimeout(() => {
        const prize = wheelPrizes[Math.floor(Math.random()*wheelPrizes.length)];
        state.wheelResult = prize; save(); wheelBusy=false; award("game-wheel"); updateGameBoard();
        const result = document.getElementById("wheel-result");
        if(result) result.textContent = prize;
      },4250);
      return;
    }
    if (action === "replay") { resetGame(game); updateGameBoard(); return; }
    if (action === "open-letter") { openedLetter = !openedLetter; render(); return; }
    if (action === "secret-open") {
      secretOpened = true; state.secretUnlocked = true; save(); render();
      const stage = document.getElementById("secret-stage");
      if(stage) for(let i=0;i<22;i++) setTimeout(()=>burstHearts(Math.random()*window.innerWidth,window.innerHeight*.55),i*36);
      return;
    }
    if (action === "generate-date") {
      state.generatedIdea = state.content.dateIdeas[Math.floor(Math.random()*state.content.dateIdeas.length)];
      const output = document.getElementById("idea-output"); if(output) output.textContent=state.generatedIdea; save(); return;
    }
    if (action === "save-plan") {
      const idea = state.content.dateIdeas[Number(document.getElementById("date-idea").value)];
      const date = document.getElementById("plan-date").value;
      state.plans.push({ idea, date }); state.planDate=""; save(); render(); toast("A little date is on the horizon ✦"); return;
    }
    if (action === "add-wish") {
      const input = document.getElementById("wishlist-input");
      if (input.value.trim()) { state.wishlist.push(input.value.trim()); save(); render(); }
      return;
    }
    if (target.dataset.wishRemove !== undefined) { state.wishlist.splice(Number(target.dataset.wishRemove),1); save(); render(); return; }
    if (target.dataset.planRemove !== undefined) { state.plans.splice(Number(target.dataset.planRemove),1); save(); render(); return; }
    if (action === "viewer-prev" || action === "viewer-next") {
      const direction=action==="viewer-next"?1:-1; let index=activePhoto;
      for(let i=0;i<state.photos.length;i++){ index=(index+direction+state.photos.length)%state.photos.length; if(state.photos[index].src)break; }
      activePhoto=index; renderViewer(); return;
    }
    if (target.dataset.customTab) { customizationTab=target.dataset.customTab; renderCustomizeModal(); return; }
    if (action === "save-custom") {
      document.querySelectorAll("[data-content]").forEach((input)=>{ state.content[input.dataset.content]=input.value; });
      document.querySelectorAll("[data-lines]").forEach((input)=>{ state.content[input.dataset.lines]=input.value.split("\n").map(line=>line.trim()).filter(Boolean); });
      const quizInput=document.querySelector("[data-quiz]");
      if(quizInput){
        const questions=quizInput.value.split("\n").map(line=>line.split("|").map(part=>part.trim()).filter(Boolean)).filter(row=>row.length>=3);
        if(questions.length<1){ toast("Add at least one quiz question with a question and two answers.");return; }
        state.content.quiz=questions.map(([q,a,...wrong])=>({q,a,options:[a,...wrong]}));
      }
      save(); render(); toast("Your little world has been updated.");
      return;
    }
    if (action === "clear-music") { if(audio){audio.pause();audio=null;}state.musicData="";state.musicName="";save();renderCustomizeModal();return; }
  });
  document.addEventListener("change", async (event) => {
    const target=event.target;
    if(target.id==="plan-date"){state.planDate=target.value;return;}
    if(target.dataset.photoCaption!==undefined){state.photos[Number(target.dataset.photoCaption)].caption=target.value;save();return;}
    if(target.dataset.photoDate!==undefined){state.photos[Number(target.dataset.photoDate)].date=target.value;save();return;}
    if(target.dataset.musicVolume!==undefined){state.musicVolume=Number(target.value);if(audio)audio.volume=state.musicVolume;save();return;}
    if(target.dataset.photoFile!==undefined && target.files[0]){
      try{
        const src=await fileToData(target.files[0]);
        const photo=state.photos[Number(target.dataset.photoFile)];
        photo.src=src;photo.caption=photo.caption||target.files[0].name.replace(/\.[^.]+$/,"");
        save();renderCustomizeModal();toast("A little memory has found its frame.");
      }catch(error){console.error(error);toast(error.message);}
      return;
    }
    if(target.id==="music-file"&&target.files[0]){
      try{state.musicData=await fileToData(target.files[0]);state.musicName=target.files[0].name;save();renderCustomizeModal();toast("Your song is ready whenever you are.");}
      catch(error){console.error(error);toast(error.message);}
    }
  });
  document.addEventListener("input", (event) => {
    if(event.target.id==="plan-date") state.planDate=event.target.value;
  });
  render();
})();
