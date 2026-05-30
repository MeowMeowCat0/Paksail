
'use strict';

const hudNav   = document.getElementById('hud-nav');
const burgerBtn = document.getElementById('burger-btn');
const mobileMenu = document.getElementById('mobile-menu');
const navLinks   = document.querySelectorAll('.nav-link');
const mobLinks   = document.querySelectorAll('.mob-link');
const sections   = document.querySelectorAll('section[id]');

burgerBtn.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  burgerBtn.classList.toggle('open', isOpen);
  burgerBtn.setAttribute('aria-expanded', String(isOpen));
  mobileMenu.setAttribute('aria-hidden', String(!isOpen));
});

mobLinks.forEach(link => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    burgerBtn.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
  });
});


const onScroll = () => {

  hudNav.classList.toggle('scrolled', window.scrollY > 40);


  const scrollTopBtn = document.getElementById('scroll-top');
  if (scrollTopBtn) {
    scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
  }


  const offset = 80;
  let current = '';
  sections.forEach(section => {
    if (window.scrollY >= section.offsetTop - offset) {
      current = section.id;
    }
  });

  navLinks.forEach(link => {
    link.classList.toggle('active', link.dataset.section === current);
  });
};

window.addEventListener('scroll', onScroll, { passive: true });
onScroll(); 


const scrollTopBtn = document.getElementById('scroll-top');
if (scrollTopBtn) {
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

const smoothObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.transition = "opacity 1.2s cubic-bezier(0.22, 1, 0.36, 1), transform 1.2s cubic-bezier(0.22, 1, 0.36, 1)";
        entry.target.classList.add('visible');
      }
    });
  },
  { threshold: 0.1 }
);
document.querySelectorAll('.fade-in').forEach(el => smoothObserver.observe(el));


const counterEls = document.querySelectorAll('.stat-value[data-target]');

const animateCounter = (el) => {
  const target   = parseInt(el.dataset.target, 10);
  const duration = 1800; // ms
  const startTime = performance.now();

  const step = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString('ru-RU');
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
};

const heroObserver = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting) {
      counterEls.forEach(animateCounter);
      heroObserver.disconnect();
    }
  },
  { threshold: 0.3 }
);

const heroSection = document.getElementById('hero');
if (heroSection) heroObserver.observe(heroSection);

document.querySelectorAll('.acc-trigger').forEach(trigger => {
  trigger.addEventListener('click', () => {
    const item   = trigger.closest('.acc-item');
    const body   = item.querySelector('.acc-body');
    const isOpen = trigger.getAttribute('aria-expanded') === 'true';

    const accordion = item.closest('.accordion');
    accordion.querySelectorAll('.acc-item').forEach(otherItem => {
      if (otherItem !== item) {
        const otherTrigger = otherItem.querySelector('.acc-trigger');
        const otherBody    = otherItem.querySelector('.acc-body');
        otherTrigger.setAttribute('aria-expanded', 'false');
        otherBody.classList.remove('open');
      }
    });

    trigger.setAttribute('aria-expanded', String(!isOpen));
    body.classList.toggle('open', !isOpen);
  });
});

const tabBtns   = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('aria-controls');

    tabBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');

    tabPanels.forEach(panel => {
      const isTarget = panel.id === targetId;
      panel.classList.toggle('active', isTarget);
      panel.hidden = !isTarget;
    });

    const newPanel = document.getElementById(targetId);
    if (newPanel) {
      newPanel.querySelectorAll('.fade-in:not(.visible)').forEach(el => {
        el.classList.add('visible'); 
      });
    }
  });
});

const termOutput = document.getElementById('terminal-output');
const termInput  = document.getElementById('term-input');
const hintBtns   = document.querySelectorAll('.hint-btn');
const uptimeEl   = document.getElementById('term-uptime');

let uptimeSeconds = 0;
const updateUptime = () => {
  uptimeSeconds++;
  const h = String(Math.floor(uptimeSeconds / 3600)).padStart(2, '0');
  const m = String(Math.floor((uptimeSeconds % 3600) / 60)).padStart(2, '0');
  const s = String(uptimeSeconds % 60).padStart(2, '0');
  if (uptimeEl) uptimeEl.textContent = `UP: ${h}:${m}:${s}`;
};
setInterval(updateUptime, 1000);

const printLine = (text, className = 'output', delay = 0) => {
  return new Promise(resolve => {
    setTimeout(() => {
      const line = document.createElement('span');
      line.className = `term-line ${className}`;
      line.textContent = text;
      termOutput.appendChild(line);
      termOutput.scrollTop = termOutput.scrollHeight;
      resolve();
    }, delay);
  });
};

const printLines = async (lines, baseDelay = 0) => {
  for (let i = 0; i < lines.length; i++) {
    const [text, cls] = Array.isArray(lines[i]) ? lines[i] : [lines[i], 'output'];
    await printLine(text, cls, baseDelay + i * 60);
  }
};

const clearTerminal = () => {
  termOutput.innerHTML = '';
};

const COMMANDS = {

  help: async () => {
    await printLines([
      ['', 'system'],
      ['┌─────────────────────────────────────────────┐', 'info'],
      ['│  CYBERDEF_OS — ДОСТУПНЫЕ КОМАНДЫ            │', 'info'],
      ['└─────────────────────────────────────────────┘', 'info'],
      ['', 'output'],
      ['  help      — показать список команд', 'output'],
      ['  scan      — сканировать систему на уязвимости', 'output'],
      ['  threats   — активные угрозы в реальном времени', 'output'],
      ['  tips      — советы по кибербезопасности', 'output'],
      ['  status    — статус защитных систем', 'output'],
      ['  encrypt   — информация о шифровании', 'output'],
      ['  matrix    — ... попробуй сам', 'warning'],
      ['  clear     — очистить терминал', 'output'],
      ['', 'output'],
    ]);
  },

  scan: async () => {
    const steps = [
      ['', 'output'],
      ['[*] Инициализация сканера уязвимостей...', 'info'],
      ['[*] Загрузка базы данных CVE...', 'info'],
      ['[+] База CVE: 250,471 записей загружено', 'success'],
      ['', 'output'],
      ['[*] Сканирование открытых портов...', 'info'],
      ['    PORT     STATE    SERVICE', 'output'],
      ['    22/tcp   open     SSH (OpenSSH 9.3)', 'success'],
      ['    80/tcp   open     HTTP → перенаправление на HTTPS', 'warning'],
      ['    443/tcp  open     HTTPS (TLS 1.3)', 'success'],
      ['    3389/tcp closed   RDP', 'success'],
      ['', 'output'],
      ['[*] Анализ конфигурации SSL/TLS...', 'info'],
      ['[+] TLS 1.3: активен', 'success'],
      ['[+] HSTS: настроен (max-age=31536000)', 'success'],
      ['[-] TLS 1.0/1.1: ОТКЛЮЧЕНЫ — ОК', 'success'],
      ['', 'output'],
      ['[*] Проверка заголовков безопасности...', 'info'],
      ['[+] X-Frame-Options: SAMEORIGIN', 'success'],
      ['[+] Content-Security-Policy: настроен', 'success'],
      ['[!] Referrer-Policy: отсутствует', 'warning'],
      ['', 'output'],
      ['[!] ОБНАРУЖЕНО: 1 уязвимость средней критичности', 'warning'],
      ['    CVE-2024-1337 — Referrer leakage (CVSS: 4.3)', 'warning'],
      ['', 'output'],
      ['[✓] Сканирование завершено. Рекомендуется патч.', 'success'],
      ['', 'output'],
    ];
    for (let i = 0; i < steps.length; i++) {
      await printLine(steps[i][0], steps[i][1], i * 80);
    }
  },

  threats: async () => {
    const threats = [
      ['', 'output'],
      ['[!] МОНИТОРИНГ УГРОЗ — РЕАЛЬНОЕ ВРЕМЯ', 'error'],
      ['─────────────────────────────────────────────', 'info'],
      ['', 'output'],
      ['  02:14:33  [CRITICAL] Brute Force SSH      — 192.168.1.104  → ЗАБЛОКИРОВАНО', 'error'],
      ['  02:14:51  [HIGH]     SQL Injection attempt — /api/login     → ОТКЛОНЕНО', 'warning'],
      ['  02:15:02  [HIGH]     XSS payload detected  — /search?q=...  → ОТКЛОНЕНО', 'warning'],
      ['  02:15:18  [MEDIUM]   Port scan detected     — 45.33.32.156  → ЗАБЛОКИРОВАНО', 'warning'],
      ['  02:15:44  [INFO]     Failed auth (3x)       — user: admin   → СЕССИЯ ЗАМОРОЖЕНА', 'output'],
      ['  02:16:01  [CRITICAL] Ransomware signature   — proc: svchost → ПРОЦЕСС ЗАВЕРШЁН', 'error'],
      ['  02:16:22  [HIGH]     C2 beacon detected     — dst: 91.*.*.* → ТРАФИК БЛОКИРОВАН', 'error'],
      ['', 'output'],
      ['─────────────────────────────────────────────', 'info'],
      ['  Заблокировано за 24ч: 1,337 попыток', 'success'],
      ['  Статус IPS: АКТИВЕН | Статус WAF: АКТИВЕН', 'success'],
      ['', 'output'],
    ];
    for (let i = 0; i < threats.length; i++) {
      await printLine(threats[i][0], threats[i][1], i * 70);
    }
  },

  tips: async () => {
    await printLines([
      ['', 'output'],
      ['[TIP] СОВЕТЫ ПО КИБЕРБЕЗОПАСНОСТИ', 'info'],
      ['', 'output'],
      ['  01. Используйте уникальный пароль ≥20 символов для каждого сайта', 'success'],
      ['  02. Включите аппаратный 2FA (YubiKey / Passkey) везде где возможно', 'success'],
      ['  03. Обновляйте ПО в течение 72ч после выхода критических патчей', 'success'],
      ['  04. Шифруйте диски: BitLocker / FileVault / LUKS — обязательно', 'success'],
      ['  05. Бэкап по правилу 3-2-1 и тестирование восстановления', 'success'],
      ['  06. Не используйте публичный Wi-Fi без VPN с WireGuard/OpenVPN', 'warning'],
      ['  07. Проверяйте SHA-256 перед установкой любого ПО', 'warning'],
      ['  08. Включите DNS over HTTPS в браузере и ОС', 'success'],
      ['  09. Изолируйте IoT-устройства в отдельный VLAN', 'success'],
      ['  10. Регулярно проверяйте haveibeenpwned.com на утечки', 'info'],
      ['', 'output'],
    ]);
  },

  status: async () => {
    await printLines([
      ['', 'output'],
      ['[*] СТАТУС ЗАЩИТНЫХ СИСТЕМ', 'info'],
      ['', 'output'],
      ['  ● Межсетевой экран (NGFW)      [АКТИВЕН]    Правил: 2,847', 'success'],
      ['  ● Система обнаружения вторжений [АКТИВЕН]    Сигнатур: 45,209', 'success'],
      ['  ● Антивирус (EDR)              [АКТИВЕН]    Версия БД: 2024.06.11', 'success'],
      ['  ● SIEM / Log Management        [АКТИВЕН]    Events/sec: 12,450', 'success'],
      ['  ● VPN-шлюз (WireGuard)         [АКТИВЕН]    Подключений: 847', 'success'],
      ['  ● WAF (Web App Firewall)        [АКТИВЕН]    Правил: 1,033', 'success'],
      ['  ● DLP (Data Loss Prevention)   [АКТИВЕН]    Политик: 156', 'success'],
      ['  ● PKI / Certificate Authority  [АКТИВЕН]    Сертификатов: 2,341', 'success'],
      ['  ● Backup / DR                  [ПРЕДУПРЕЖДЕНИЕ] Последний бэкап: 26ч назад', 'warning'],
      ['', 'output'],
      ['  Общий статус: 8/9 систем в норме', 'warning'],
      ['  Рекомендация: запустить резервное копирование', 'warning'],
      ['', 'output'],
    ]);
  },

  encrypt: async () => {
    await printLines([
      ['', 'output'],
      ['[*] СПРАВОЧНИК ПО ШИФРОВАНИЮ', 'info'],
      ['', 'output'],
      ['  СИММЕТРИЧНОЕ ШИФРОВАНИЕ:', 'info'],
      ['  AES-256-GCM     — золотой стандарт, аутентифицированное шифрование', 'output'],
      ['  ChaCha20-Poly1305— быстрее AES на мобильных без AES-NI', 'output'],
      ['', 'output'],
      ['  АСИММЕТРИЧНОЕ ШИФРОВАНИЕ:', 'info'],
      ['  RSA-4096        — устаревает, уязвим к квантовым вычислениям', 'warning'],
      ['  Ed25519 / X25519 — современный стандарт для ключей и обмена', 'success'],
      ['  CRYSTALS-Kyber  — постквантовый KEM (NIST стандарт 2024)', 'success'],
      ['  CRYSTALS-Dilithium— постквантовые цифровые подписи', 'success'],
      ['', 'output'],
      ['  ПРОТОКОЛЫ:', 'info'],
      ['  TLS 1.3         — текущий стандарт, 0-RTT handshake', 'success'],
      ['  Signal Protocol — E2EE для мессенджеров (Double Ratchet)', 'success'],
      ['  WireGuard       — современный VPN на Curve25519 + ChaCha20', 'success'],
      ['', 'output'],
      ['  [!] Квантовая угроза: миграция на постквантовую криптографию', 'warning'],
      ['      рекомендуется начать уже сейчас (harvest-now-decrypt-later)', 'warning'],
      ['', 'output'],
    ]);
  },

  matrix: async () => {

    await printLine('[*] Загрузка симуляции...', 'system', 0);
    await printLine('', 'output', 200);

    const chars = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789ABCDEF';
    const lineCount = 12;

    for (let row = 0; row < lineCount; row++) {
      let line = '';
      const cols = Math.floor(Math.random() * 20) + 30;
      for (let c = 0; c < cols; c++) {
        line += chars[Math.floor(Math.random() * chars.length)];
        if (Math.random() > 0.85) line += ' ';
      }
      await printLine(line, 'success', row * 90);
    }

    await printLine('', 'output', lineCount * 90);
    await printLine('  "Добро пожаловать в пустыню реального."', 'warning', lineCount * 90 + 100);
    await printLine('                    — Морфеус', 'info', lineCount * 90 + 200);
    await printLine('', 'output', lineCount * 90 + 300);
  },

  clear: async () => {
    clearTerminal();
    await printLine('[*] Буфер очищен.', 'system', 0);
    await printLine('', 'output', 60);
  },
};

const processCommand = async (rawInput) => {
  const cmd = rawInput.trim().toLowerCase();

  await printLine(`root@cyberdef:~# ${rawInput}`, 'prompt');

  if (cmd === '') return;

  if (COMMANDS[cmd]) {
    await COMMANDS[cmd]();
  } else {
    await printLine(`bash: ${cmd}: команда не найдена. Введите 'help' для справки.`, 'error', 50);
    await printLine('', 'output', 100);
  }
};

termInput.addEventListener('keydown', async (e) => {
  if (e.key === 'Enter') {
    const value = termInput.value;
    termInput.value = '';
    await processCommand(value);
  }
});

hintBtns.forEach(btn => {
  btn.addEventListener('click', async () => {
    const cmd = btn.dataset.cmd;
    termInput.value = '';
    await processCommand(cmd);
  });
});

const bootTerminal = async () => {
  await printLines([
    ['╔══════════════════════════════════════════════╗', 'info'],
    ['║  CYBERDEF_OS v2.0.77 — SECURITY CONSOLE     ║', 'info'],
    ['║  Инициализация защитных протоколов...        ║', 'info'],
    ['╚══════════════════════════════════════════════╝', 'info'],
    ['', 'output'],
    ['[+] Ядро системы безопасности: ЗАГРУЖЕНО', 'success'],
    ['[+] Модуль обнаружения угроз: АКТИВЕН', 'success'],
    ['[+] Криптографический движок: AES-256-GCM + Ed25519', 'success'],
    ['[+] Соединение зашифровано: TLS 1.3 / X25519', 'success'],
    ['', 'output'],
    ['  Для получения справки введите: help', 'warning'],
    ['', 'output'],
  ], 0);
};

bootTerminal();

const glitchEls = document.querySelectorAll('.glitch');
if (glitchEls.length) {
  setInterval(() => {
    const el = glitchEls[Math.floor(Math.random() * glitchEls.length)];
    el.style.setProperty('--glitch-active', '1');
 
    el.classList.add('glitch-active');
    setTimeout(() => {
      el.classList.remove('glitch-active');
    }, 300 + Math.random() * 400);
  }, 4000 + Math.random() * 3000);
}


if ('requestIdleCallback' in window) {
  requestIdleCallback(() => {

    const nav = performance.getEntriesByType('navigation')[0];
    if (nav) {
      console.log(`%c[CYBERDEF_OS] Page load: ${Math.round(nav.loadEventEnd)}ms`, 'color:#00f0ff;font-family:monospace;');
    }
  });
}


document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
    mobileMenu.classList.remove('open');
    burgerBtn.classList.remove('open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    burgerBtn.focus();
  }
});


const tabList = document.querySelector('[role="tablist"]');
if (tabList) {
  tabList.addEventListener('keydown', (e) => {
    const tabs = [...tabList.querySelectorAll('[role="tab"]')];
    const idx  = tabs.indexOf(document.activeElement);
    if (idx === -1) return;

    let newIdx = idx;
    if (e.key === 'ArrowRight') newIdx = (idx + 1) % tabs.length;
    if (e.key === 'ArrowLeft')  newIdx = (idx - 1 + tabs.length) % tabs.length;

    if (newIdx !== idx) {
      e.preventDefault();
      tabs[newIdx].click();
      tabs[newIdx].focus();
    }
  });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const navHeight = hudNav ? hudNav.offsetHeight : 60;
    const top = target.getBoundingClientRect().top + window.scrollY - navHeight;

    window.scrollTo({ top, behavior: 'smooth' });
  });
});


