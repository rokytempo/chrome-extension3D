// Storage Wrapper for Chrome Extension Context or Web Browser Preview
const storage = {
  get: (keys, callback) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get(keys, callback);
    } else {
      const result = {};
      const keysArray = Array.isArray(keys) ? keys : Object.keys(keys);
      keysArray.forEach(key => {
        const value = localStorage.getItem(key);
        result[key] = value !== null ? JSON.parse(value) : keys[key];
      });
      callback(result);
    }
  },
  set: (data, callback) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set(data, callback);
    } else {
      Object.keys(data).forEach(key => {
        localStorage.setItem(key, JSON.stringify(data[key]));
      });
      if (callback) callback();
    }
  }
};

// Default Preset Icons (High-Fidelity SVGs to match the premium dark glassmorphism)
const DEFAULT_LOGOS = {
  gmail: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" stroke="#EA4335" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="neon-svg-stroke"/><path d="M22 6l-10 7L2 6" stroke="#EA4335" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="4" width="20" height="16" rx="5" fill="#FF0000" class="neon-svg-fill"/><path d="M10 9l6 3-6 3V9z" fill="white"/></svg>`,
  tradingview: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 17h3m-3-4h6m-6-4h10M4 20h16" stroke="var(--accent-color)" stroke-width="2.5" stroke-linecap="round" class="neon-svg-stroke"/><path d="M18 6l3 3-3 3" stroke="var(--accent-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  github: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z" fill="white" class="neon-svg-fill"/></svg>`,
  reddit: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#FF4500" class="neon-svg-fill"/><path d="M17.5 12.5c0-.83-.67-1.5-1.5-1.5-.23 0-.45.05-.66.15-.9-.63-2.14-1.03-3.52-1.08l.75-2.35 2.05.45c.02.58.5 1.05 1.08 1.05.6 0 1.1-.5 1.1-1.1s-.5-1.1-1.1-1.1c-.5 0-.93.34-1.05.8l-2.25-.5c-.15-.03-.3.05-.35.2l-.9 2.85c-1.44.03-2.73.44-3.65 1.08-.2-.1-.43-.15-.66-.15-.83 0-1.5.67-1.5 1.5 0 .6.35 1.12.87 1.37-.05.16-.08.33-.08.5 0 2.05 2.5 3.7 5.6 3.7s5.6-1.65 5.6-3.7c0-.17-.03-.34-.08-.5.52-.25.87-.77.87-1.37z" fill="white"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" fill="white" class="neon-svg-fill"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="20" height="20" rx="4" fill="#0077B5" class="neon-svg-fill"/><path d="M8.5 19V10h-3v9h3zm-1.5-10.4c1 0 1.7-.8 1.7-1.8s-.8-1.8-1.7-1.8-1.7.8-1.7 1.8.7 1.8 1.7 1.8zm11.5 10.4v-5.2c0-2.8-1.5-4.1-3.5-4.1-1.6 0-2.3.9-2.7 1.5v-1.3h-3c.04.85 0 9 0 9h3v-5c0-.27.02-.54.1-.73.2-.5.67-1 1.45-1 1 0 1.45.78 1.45 1.9V19h3z" fill="white"/></svg>`,
  notion: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="20" height="20" rx="4" fill="#000000" stroke="white" stroke-width="1.5" class="neon-svg-stroke"/><path d="M6 6h2.5l7.5 10V6h2.5v12h-2.5L8.5 8v10H6V6z" fill="white" class="neon-svg-fill"/></svg>`,
  spotify: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="10" fill="#1DB954" class="neon-svg-fill"/><path d="M16.5 9.4c-2.3-.4-4.8-.4-7.1.1-.3.1-.5-.1-.6-.4s0-.5.3-.6c2.5-.5 5.2-.5 7.6-.1.3 0 .4.3.3.6-.1.2-.3.4-.5.4zm-1 2.2c-1.9-.3-3.9-.3-5.8.1-.2 0-.4-.1-.5-.3-.1-.2.1-.4.3-.5 2.1-.4 4.3-.4 6.4 0 .2.1.4.3.3.5-.1.2-.3.2-.7.2zm-1.2 2.2c-1.5-.2-3-.2-4.5.1-.2 0-.3-.1-.4-.3 0-.2.1-.3.3-.4 1.7-.3 3.4-.3 5.1 0 .2 0 .3.2.3.4s-.2.2-.8.2z" fill="#050508"/></svg>`,
  fallback: `<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="neon-svg-stroke"><circle cx="12" cy="12" r="10"/><path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10m0-20a15.3 15.3 0 00-4 10 15.3 15.3 0 004 10M2 12h20"/></svg>`
};

const DEFAULT_SHORTCUTS = [
  { name: 'Gmail', url: 'https://mail.google.com', logoKey: 'gmail' },
  { name: 'YouTube', url: 'https://www.youtube.com', logoKey: 'youtube' },
  { name: 'TradingView', url: 'https://www.tradingview.com', logoKey: 'tradingview' },
  { name: 'GitHub', url: 'https://github.com', logoKey: 'github' },
  { name: 'Reddit', url: 'https://www.reddit.com', logoKey: 'reddit' },
  { name: 'X', url: 'https://x.com', logoKey: 'x' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com', logoKey: 'linkedin' },
  { name: 'Notion', url: 'https://www.notion.so', logoKey: 'notion' },
  { name: 'Spotify', url: 'https://open.spotify.com', logoKey: 'spotify' }
];

// Application State
let shortcuts = [];
let activeTheme = 'theme-cyan';
let bgStyle = 'default';
let blurValue = 15;

// DOM Elements
const timeDisplay = document.getElementById('timeDisplay');
const dateDisplay = document.getElementById('dateDisplay');
const greetingWidget = document.getElementById('greetingWidget');
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const voiceSearchBtn = document.getElementById('voiceSearchBtn');
const voiceOverlay = document.getElementById('voiceOverlay');
const voiceStatus = document.getElementById('voiceStatus');
const voiceTranscript = document.getElementById('voiceTranscript');
const closeVoiceBtn = document.getElementById('closeVoiceBtn');
const lensBtn = document.getElementById('lensBtn');
const shortcutsGrid = document.getElementById('shortcutsGrid');

// Modals
const settingsModal = document.getElementById('settingsModal');
const settingsTriggerBtn = document.getElementById('settingsTriggerBtn');
const closeSettingsBtn = document.getElementById('closeSettingsBtn');
const blurRange = document.getElementById('blurRange');
const blurValueText = document.getElementById('blurValue');
const bgDefaultBtn = document.getElementById('bgDefaultBtn');
const bgGradientBtn = document.getElementById('bgGradientBtn');
const themeDots = document.querySelectorAll('.theme-dot');

const shortcutModal = document.getElementById('shortcutModal');
const shortcutForm = document.getElementById('shortcutForm');
const shortcutModalTitle = document.getElementById('shortcutModalTitle');
const shortcutNameInput = document.getElementById('shortcutName');
const shortcutUrlInput = document.getElementById('shortcutUrl');
const editIndexInput = document.getElementById('editIndex');
const deleteShortcutBtn = document.getElementById('deleteShortcutBtn');
const closeShortcutBtn = document.getElementById('closeShortcutBtn');
const cancelShortcutBtn = document.getElementById('cancelShortcutBtn');
const bgContainer = document.getElementById('bgContainer');

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
  initClock();
  loadSettings();
  loadShortcuts();
  setupEventListeners();
});

// --- Clock and Greeting Logic ---
function initClock() {
  const updateClock = () => {
    const now = new Date();
    
    // Time format: HH:MM:SS
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // 0 should be 12
    const hoursStr = String(hours).padStart(2, '0');
    
    timeDisplay.textContent = `${hoursStr}:${minutes}:${seconds} ${ampm}`;

    // Date format: Day, Month Date
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    dateDisplay.textContent = now.toLocaleDateString('en-US', options);

    // Update greeting dynamically
    const currentHour = now.getHours();
    let greeting = "Hello";
    if (currentHour < 12) greeting = "Good morning";
    else if (currentHour < 18) greeting = "Good afternoon";
    else greeting = "Good evening";
    greetingWidget.textContent = greeting;
  };

  updateClock();
  setInterval(updateClock, 1000);
}

// --- Shortcuts CRUD Operations ---
function loadShortcuts() {
  storage.get({ shortcuts: DEFAULT_SHORTCUTS }, (result) => {
    shortcuts = result.shortcuts;
    renderShortcuts();
  });
}

function saveShortcuts() {
  storage.set({ shortcuts }, () => {
    renderShortcuts();
  });
}

function renderShortcuts() {
  shortcutsGrid.innerHTML = '';

  // Render existing shortcuts
  shortcuts.forEach((item, index) => {
    const col = document.createElement('div');
    col.className = 'shortcut-item';
    
    // Attempt matching key, else fallback icon
    let logoSvg = DEFAULT_LOGOS[item.logoKey] || DEFAULT_LOGOS.fallback;
    
    // Fallback if logoKey not set, generate dynamic colored letter
    if (!item.logoKey) {
      const firstLetter = item.name ? item.name.charAt(0).toUpperCase() : 'W';
      logoSvg = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="12" cy="12" r="10" stroke="var(--accent-color)" stroke-width="1.5" fill="rgba(var(--accent-color-rgb), 0.05)" class="neon-svg-stroke"/>
        <text x="50%" y="55%" dominant-baseline="middle" text-anchor="middle" fill="white" font-family="var(--font-sans)" font-size="9" font-weight="700">${firstLetter}</text>
      </svg>`;
    }

    col.innerHTML = `
      <div class="shortcut-tile" data-url="${item.url}">
        <div class="shortcut-logo-wrapper">
          ${logoSvg}
        </div>
      </div>
      <div class="shortcut-title">${item.name}</div>
      <button type="button" class="edit-trigger" data-index="${index}" title="Edit Shortcut">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
      </button>
    `;

    // Click tile to navigate
    col.querySelector('.shortcut-tile').addEventListener('click', (e) => {
      window.location.href = item.url;
    });

    // Click pencil to edit
    col.querySelector('.edit-trigger').addEventListener('click', (e) => {
      e.stopPropagation();
      openShortcutModal(index);
    });

    shortcutsGrid.appendChild(col);
  });

  // Render "Add Shortcut" Tile (If less than 10, or just always show at the end)
  const addCol = document.createElement('div');
  addCol.className = 'shortcut-item';
  addCol.innerHTML = `
    <div class="shortcut-tile plus-tile" id="addShortcutBtn">
      <div class="shortcut-logo-wrapper">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width: 24px; height: 24px;">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </div>
    </div>
    <div class="shortcut-title">Add shortcut</div>
  `;

  addCol.querySelector('#addShortcutBtn').addEventListener('click', () => {
    openShortcutModal(-1);
  });

  shortcutsGrid.appendChild(addCol);
}

// --- Shortcut Modal Management ---
function openShortcutModal(index = -1) {
  editIndexInput.value = index;
  if (index === -1) {
    shortcutModalTitle.textContent = 'Add Shortcut';
    shortcutNameInput.value = '';
    shortcutUrlInput.value = '';
    deleteShortcutBtn.style.display = 'none';
  } else {
    shortcutModalTitle.textContent = 'Edit Shortcut';
    shortcutNameInput.value = shortcuts[index].name;
    shortcutUrlInput.value = shortcuts[index].url;
    deleteShortcutBtn.style.display = 'block';
  }
  shortcutModal.classList.add('active');
  shortcutNameInput.focus();
}

function closeShortcutModal() {
  shortcutModal.classList.remove('active');
}

const THEME_META_COLORS = {
  'theme-cyan': '#0a0a0f',
  'theme-purple': '#0c0214',
  'theme-green': '#011208',
  'theme-pink': '#14010a',
  'theme-orange': '#120a01'
};

function updateThemeMeta(theme) {
  const metaTag = document.getElementById('themeColorMeta');
  if (metaTag) {
    metaTag.setAttribute('content', THEME_META_COLORS[theme] || '#0a0a0f');
  }
}

// --- Settings Operations ---
function loadSettings() {
  storage.get({
    activeTheme: 'theme-cyan',
    bgStyle: 'default',
    blurValue: 15
  }, (result) => {
    activeTheme = result.activeTheme;
    bgStyle = result.bgStyle;
    blurValue = result.blurValue;

    // Apply Theme
    document.body.className = activeTheme;
    updateThemeMeta(activeTheme);
    themeDots.forEach(dot => {
      if (dot.getAttribute('data-theme') === activeTheme) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });

    // Apply Background
    if (bgStyle === 'gradient') {
      bgContainer.classList.add('dynamic-gradient');
      bgGradientBtn.classList.add('active');
      bgDefaultBtn.classList.remove('active');
    } else {
      bgContainer.classList.remove('dynamic-gradient');
      bgDefaultBtn.classList.add('active');
      bgGradientBtn.classList.remove('active');
    }

    // Apply Blur
    blurRange.value = blurValue;
    blurValueText.textContent = `${blurValue}px`;
    document.documentElement.style.setProperty('--glass-blur', `${blurValue}px`);
  });
}

function saveSetting(key, value) {
  const data = {};
  data[key] = value;
  storage.set(data);
}

// --- Voice Recognition Logic ---
function setupVoiceSearch() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  
  if (!SpeechRecognition) {
    voiceSearchBtn.style.display = 'none';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;

  let recognitionActive = false;

  voiceSearchBtn.addEventListener('click', () => {
    try {
      voiceStatus.textContent = 'Listening...';
      voiceTranscript.textContent = 'Say something...';
      voiceOverlay.classList.add('active');
      recognition.start();
      recognitionActive = true;
    } catch (e) {
      console.error(e);
    }
  });

  recognition.onresult = (event) => {
    const result = event.results[event.results.length - 1];
    const transcriptText = result[0].transcript;
    voiceTranscript.textContent = transcriptText;

    if (result.isFinal) {
      searchInput.value = transcriptText;
      setTimeout(() => {
        voiceOverlay.classList.remove('active');
        searchForm.dispatchEvent(new Event('submit'));
      }, 1000);
    }
  };

  recognition.onerror = (event) => {
    console.error('Speech recognition error', event.error);
    voiceStatus.textContent = 'Error occurred';
    voiceTranscript.textContent = `Error: ${event.error}`;
    setTimeout(() => {
      voiceOverlay.classList.remove('active');
    }, 2000);
  };

  recognition.onend = () => {
    recognitionActive = false;
  };

  closeVoiceBtn.addEventListener('click', () => {
    if (recognitionActive) {
      recognition.abort();
    }
    voiceOverlay.classList.remove('active');
  });
}

// --- Event Listeners Setup ---
function setupEventListeners() {
  // Search Form Submit
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (!query) return;

    // Check if query is a URL
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    if (urlPattern.test(query)) {
      let url = query;
      if (!/^https?:\/\//i.test(query)) {
        url = 'https://' + query;
      }
      window.location.href = url;
    } else {
      // Otherwise search Google
      window.location.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }
  });

  // Google Lens Search (Redirects to Google Images / Lens upload)
  lensBtn.addEventListener('click', () => {
    window.location.href = 'https://lens.google.com/search';
  });

  // Voice Search Setup
  setupVoiceSearch();

  // Settings Modal Toggle
  settingsTriggerBtn.addEventListener('click', () => {
    settingsModal.classList.add('active');
  });

  closeSettingsBtn.addEventListener('click', () => {
    settingsModal.classList.remove('active');
  });

  // Click outside modal to close it
  window.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.classList.remove('active');
    }
    if (e.target === shortcutModal) {
      closeShortcutModal();
    }
  });

  // Theme dot clicks
  themeDots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      themeDots.forEach(d => d.classList.remove('active'));
      dot.classList.add('active');

      const theme = dot.getAttribute('data-theme');
      activeTheme = theme;
      document.body.className = theme;
      updateThemeMeta(theme);
      saveSetting('activeTheme', theme);
    });
  });

  // Background style clicks
  bgDefaultBtn.addEventListener('click', () => {
    bgDefaultBtn.classList.add('active');
    bgGradientBtn.classList.remove('active');
    bgContainer.classList.remove('dynamic-gradient');
    bgStyle = 'default';
    saveSetting('bgStyle', 'default');
  });

  bgGradientBtn.addEventListener('click', () => {
    bgGradientBtn.classList.add('active');
    bgDefaultBtn.classList.remove('active');
    bgContainer.classList.add('dynamic-gradient');
    bgStyle = 'gradient';
    saveSetting('bgStyle', 'gradient');
  });

  // Glass blur range updates
  blurRange.addEventListener('input', (e) => {
    blurValue = e.target.value;
    blurValueText.textContent = `${blurValue}px`;
    document.documentElement.style.setProperty('--glass-blur', `${blurValue}px`);
    saveSetting('blurValue', blurValue);
  });

  // Shortcut Modals Cancel/Close
  closeShortcutBtn.addEventListener('click', closeShortcutModal);
  cancelShortcutBtn.addEventListener('click', closeShortcutModal);

  // Shortcut Form Submit (Add/Edit save)
  shortcutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const index = parseInt(editIndexInput.value);
    const name = shortcutNameInput.value.trim();
    let url = shortcutUrlInput.value.trim();

    // Enforce protocol prefix for valid redirection
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    // Determine logo key from domain
    let logoKey = '';
    const domainMatch = url.match(/^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i);
    if (domainMatch && domainMatch[1]) {
      const domain = domainMatch[1].toLowerCase();
      // Try to find matching logo key in default keys
      Object.keys(DEFAULT_LOGOS).forEach(key => {
        if (domain.includes(key) && key !== 'fallback') {
          logoKey = key;
        }
      });
    }

    if (index === -1) {
      // Add shortcut
      shortcuts.push({ name, url, logoKey });
    } else {
      // Edit shortcut
      shortcuts[index] = { name, url, logoKey: logoKey || shortcuts[index].logoKey };
    }

    saveShortcuts();
    closeShortcutModal();
  });

  // Delete Shortcut Action
  deleteShortcutBtn.addEventListener('click', () => {
    const index = parseInt(editIndexInput.value);
    if (index !== -1) {
      shortcuts.splice(index, 1);
      saveShortcuts();
    }
    closeShortcutModal();
  });
}
