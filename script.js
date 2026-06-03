/* =========================================
   DadJokes.lol — script.js
   Your original logic, enhanced.
   ========================================= */

// ── DOM refs ─────────────────────────────
const jokes = document.querySelector('#jokes');
const mainBtn = document.querySelector('#mainBtn');
const clearBtn = document.querySelector('#clearBtn');
const shuffleBtn = document.querySelector('#shuffleBtn');
const copyAllBtn = document.querySelector('#copyAllBtn');
const emptyState = document.querySelector('#emptyState');
const feedHeader = document.querySelector('#feedHeader');
const jokeCounter = document.querySelector('#jokeCounter');

// ── State ─────────────────────────────────
let jokeList = [];      // { id, text, rating }
let totalFetched = 0;

// ── YOUR original API function (URL typo fixed) ───
const getDadJoke = async () => {
    try {
        const config = { headers: { Accept: 'application/json' } };
        const res = await axios.get('https://icanhazdadjoke.com/', config);
        return res.data.joke;
    } catch (e) {
        return 'NO JOKES AVAILABLE! SORRY :(';
    }
};

// ── Your original newJoke function, enhanced ──
const newJoke = async () => {
    mainBtn.classList.add('loading');
    mainBtn.querySelector('.btn-label').textContent = 'Loading…';

    const jokeText = await getDadJoke();

    // avoid duplicate jokes
    if (jokeList.some(j => j.text === jokeText)) {
        mainBtn.classList.remove('loading');
        mainBtn.querySelector('.btn-label').textContent = 'Hit me with a joke';
        showToast('Got a repeat! Try again 😅');
        return;
    }

    const id = Date.now();
    jokeList.unshift({ id, text: jokeText, rating: 0 });
    totalFetched++;

    renderJokes();
    updateUI();

    mainBtn.classList.remove('loading');
    mainBtn.querySelector('.btn-label').textContent = 'Hit me with a joke';
};

// ── Render all jokes ─────────────────────
const renderJokes = () => {
    jokes.innerHTML = '';

    jokeList.forEach((joke, i) => {
        const li = document.createElement('li');
        li.dataset.id = joke.id;

        li.innerHTML = `
      <div class="joke-num">${jokeList.length - i}</div>
      <div class="joke-text">${escapeHTML(joke.text)}</div>
      <div class="joke-actions">
        <button class="joke-btn copy-btn" data-id="${joke.id}">📋 Copy</button>
        <button class="joke-btn delete-btn" data-id="${joke.id}">🗑 Remove</button>
        <div class="joke-rating" role="group" aria-label="Rate this joke">
          ${[1, 2, 3].map(n => `
            <button class="star-btn ${joke.rating >= n ? 'active' : ''}"
              data-id="${joke.id}" data-star="${n}" aria-label="${n} star">⭐</button>
          `).join('')}
        </div>
      </div>
    `;

        jokes.appendChild(li);
    });
};

// ── Update counter + visibility ──────────
const updateUI = () => {
    const count = jokeList.length;
    jokeCounter.textContent = count === 0
        ? '0 jokes loaded'
        : `${count} joke${count !== 1 ? 's' : ''} collected`;

    emptyState.style.display = count === 0 ? 'block' : 'none';
    feedHeader.style.display = count === 0 ? 'none' : 'flex';
};

// ── Event: main button ────────────────────
mainBtn.addEventListener('click', newJoke);

// ── Event: clear all ─────────────────────
clearBtn.addEventListener('click', () => {
    if (jokeList.length === 0) return;
    jokeList = [];
    renderJokes();
    updateUI();
    showToast('Joke jar emptied! 🫙');
});

// ── Event: shuffle ────────────────────────
shuffleBtn.addEventListener('click', () => {
    if (jokeList.length < 2) return;
    for (let i = jokeList.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [jokeList[i], jokeList[j]] = [jokeList[j], jokeList[i]];
    }
    renderJokes();
    showToast('Jokes shuffled! 🔀');
});

// ── Event: copy all ───────────────────────
copyAllBtn.addEventListener('click', () => {
    const text = jokeList.map((j, i) => `${i + 1}. ${j.text}`).join('\n\n');
    navigator.clipboard.writeText(text).then(() => showToast('All jokes copied! 📋'));
});

// ── Event delegation on joke list ─────────
jokes.addEventListener('click', (e) => {
    const id = parseInt(e.target.dataset.id);

    // Copy single joke
    if (e.target.classList.contains('copy-btn')) {
        const joke = jokeList.find(j => j.id === id);
        if (!joke) return;
        navigator.clipboard.writeText(joke.text).then(() => {
            e.target.textContent = '✅ Copied';
            e.target.classList.add('copied');
            setTimeout(() => {
                e.target.textContent = '📋 Copy';
                e.target.classList.remove('copied');
            }, 2000);
        });
    }

    // Delete joke
    if (e.target.classList.contains('delete-btn')) {
        jokeList = jokeList.filter(j => j.id !== id);
        renderJokes();
        updateUI();
    }

    // Star rating
    if (e.target.classList.contains('star-btn')) {
        const star = parseInt(e.target.dataset.star);
        const joke = jokeList.find(j => j.id === id);
        if (!joke) return;
        joke.rating = joke.rating === star ? 0 : star;  // toggle off if same
        renderJokes();
    }
});

// ── Toast helper ──────────────────────────
let toastTimer;
const showToast = (msg) => {
    let toast = document.querySelector('#toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
};

// ── Sanitise user-ish content ─────────────
const escapeHTML = (str) =>
    str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ── Init ──────────────────────────────────
updateUI();

// Keyboard shortcut: Space bar = new joke
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        newJoke();
    }
});
