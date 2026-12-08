(function () {
  // 1. Mobile Navigation Toggle
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('navMenu');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      const open = navMenu.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navMenu.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 2. Scroll Progress Bar & Adaptive Header (dark over dark sections, frosted light over pastel)
  const progressBar = document.querySelector('.scroll-progress span');
  const siteNav = document.getElementById('siteNav');
  const darkSections = Array.from(document.querySelectorAll('.bg-navy-grid, .bg-cobalt-grid, .footer'));

  function onScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }
    if (siteNav && darkSections.length) {
      const navY = 40;
      const overDark = darkSections.some(function (sec) {
        const rect = sec.getBoundingClientRect();
        return rect.top <= navY && rect.bottom >= navY;
      });
      siteNav.classList.toggle('is-light', !overDark);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 3. Live Lagos Clock (WAT, UTC+1)
  const clockEl = document.getElementById('lagosClock');
  function updateClock() {
    if (!clockEl) return;
    try {
      const now = new Date();
      clockEl.textContent = now.toLocaleTimeString('en-GB', {
        timeZone: 'Africa/Lagos',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    } catch (e) {}
  }
  updateClock();
  setInterval(updateClock, 30000);

  // 4. Interactive Hero Card Pile
  const pileCards = Array.from(document.querySelectorAll('.pile-card'));
  const pilePills = Array.from(document.querySelectorAll('.pile-pill'));
  if (pileCards.length && pilePills.length) {
    pilePills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        const target = Number(pill.getAttribute('data-target'));
        pilePills.forEach(function (p) {
          p.classList.toggle('is-active', p === pill);
        });
        pileCards.forEach(function (card) {
          const idx = Number(card.getAttribute('data-pile'));
          const pos = (idx - target + pileCards.length) % pileCards.length;
          card.setAttribute('data-pos', String(pos));
        });
      });
    });
  }

  // 5. Interactive 3-Tab Discipline Switcher
  const modeTabs = Array.from(document.querySelectorAll('.mode-tab'));
  const modePanels = Array.from(document.querySelectorAll('.mode-panel'));
  if (modeTabs.length && modePanels.length) {
    modeTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        const mode = tab.getAttribute('data-mode');
        modeTabs.forEach(function (t) {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        modePanels.forEach(function (panel) {
          panel.classList.toggle('is-active', panel.getAttribute('data-panel') === mode);
        });
      });
    });
  }

  // 6. Ask My Portfolio — Streaming Chat Simulator
  const askUserBubble = document.getElementById('askUserBubble');
  const askAnswerText = document.getElementById('askAnswerText');
  const askStatus = document.getElementById('askStatus');
  const askForm = document.getElementById('askForm');
  const askInput = document.getElementById('askInput');
  const askPrompts = Array.from(document.querySelectorAll('.ask-prompt'));

  const QA_BANK = {
    'What do you actually do?':
      "I'm a Product Manager with 3+ years of experience across fintech, B2B SaaS and digital products. I work with users, business teams and engineers to understand problems and turn them into products that work. I research user needs, identify product gaps, plan roadmaps, write clear product requirements and create sprint-ready user stories with defined acceptance criteria—while working closely with design and engineering teams to manage priorities, support product delivery and improve products based on user feedback and performance.",
    'Tell me about PiggyVest':
      "PiggyVest was an independent 1–2 week retention case study in July 2025. I interviewed and surveyed 5 users: 4 of 5 forgot to move money into Flex Dollar manually, 3 of 5 found savings plans confusing, and all 5 wanted better visual tracking. I benchmarked ChipperCash, Kuda, and ALAT, then prioritized AutoFlex first—with a projected 20% adoption hypothesis (untested, not launched).",
    'How did you optimize Jira?':
      "At Tann Mann Gaadi Ventures (Sep 2024 – Jan 2025), I restructured an unstructured backlog into 3 delivery phases (Foundation, Core Experience, Transactions) and a 6-stage Jira workflow (Backlog → To Do → In Progress → Code Review → Testing → Done) with planning poker and a shared Definition of Done. Sprint planning became 30% shorter and component dev timelines dropped 15%.",
    'What is PropTRUST?':
      "PropTRUST Navigator (XTIDATA) is a secure 8-stage conveyancing platform coordinating lawyers, agents, and buyers in Nigeria with identity verification, audit trails, and real-time deal visibility. As PM, I prioritized the first release by impact, risk, and effort and aligned engineering sequencing. It's live and in pre-launch with a 14-day free trial.",
    'Tell me about Zuno':
      "Zuno is a Nigerian fintech money-transfer concept I built solo—covering research (8 banking-app users: 50% struggled with too many steps, 25% faced failed/delayed transfers), a full P0–P2 PRD, CBN-mapped UX/UI (BVN/NIN KYC, device binding, 24h limits), a 3-screen transfer flow, failed-transfer return tracker, SMS fallback alerts, and a working prototype at zunoresilient-app.netlify.app.",
    'How did BiPay go?':
      "During my tenure at BiPay (Mar 2023 – Aug 2024), I improved payment routing and reduced user transaction friction by 14%. Separately, I produced a user-centered product strategy with 3 millennial user personas, competitor benchmarking against Western Union and Wise, and 3 strategic initiatives.",
    'Are you available?':
      "Yes! I'm based in Lagos, Nigeria and open to remote Product Manager opportunities in fintech, SaaS, and digital products—aligned with WAT and CET timezones. Reach me at gracebabatunde2000@gmail.com."
  };

  let streamTimer = null;

  function answerFor(question) {
    const q = question.trim();
    if (QA_BANK[q]) return QA_BANK[q];
    const low = q.toLowerCase();
    if (low.includes('zuno') || low.includes('cbn') || low.includes('sms') || low.includes('transfer')) return QA_BANK['Tell me about Zuno'];
    if (low.includes('piggy') || low.includes('autoflex') || low.includes('flex')) return QA_BANK['Tell me about PiggyVest'];
    if (low.includes('jira') || low.includes('backlog') || low.includes('tann') || low.includes('sprint')) return QA_BANK['How did you optimize Jira?'];
    if (low.includes('prop') || low.includes('xti') || low.includes('convey')) return QA_BANK['What is PropTRUST?'];
    if (low.includes('bipay') || low.includes('payment') || low.includes('wise')) return QA_BANK['How did BiPay go?'];
    if (low.includes('avail') || low.includes('hire') || low.includes('remote') || low.includes('contact') || low.includes('email')) return QA_BANK['Are you available?'];
    return "Across PiggyVest, BiPay, Tann Mann Gaadi Ventures, SynergyHub, XTIDATA, and TBT Agro & WhooshNG, my focus is consistent: understand user problems deeply, prioritize by impact and feasibility, and ship clearly with engineering. Try asking about PiggyVest, Jira, BiPay, PropTRUST, or availability!";
  }

  function streamResponse(question) {
    if (!askUserBubble || !askAnswerText || !askStatus) return;
    if (streamTimer) clearInterval(streamTimer);

    askUserBubble.textContent = question;
    askStatus.textContent = 'writing';
    const fullText = answerFor(question);
    let idx = 0;

    askAnswerText.innerHTML = '<span class="ask-cursor" aria-hidden="true"></span>';

    streamTimer = setInterval(function () {
      idx += 3;
      const slice = fullText.slice(0, idx);
      askAnswerText.textContent = slice;
      const cursor = document.createElement('span');
      cursor.className = 'ask-cursor';
      cursor.setAttribute('aria-hidden', 'true');
      askAnswerText.appendChild(cursor);

      if (idx >= fullText.length) {
        clearInterval(streamTimer);
        streamTimer = null;
        askStatus.textContent = 'ready';
      }
    }, 18);
  }

  askPrompts.forEach(function (btn) {
    btn.addEventListener('click', function () {
      streamResponse(btn.getAttribute('data-q'));
    });
  });

  if (askForm && askInput) {
    askForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const val = askInput.value.trim();
      if (!val) return;
      askInput.value = '';
      streamResponse(val);
    });
  }
})();
