import QRCode from 'qrcode';

type AudioLibraryItem = {
  name: string;
  relativePath: string;
  url: string;
};

type AudioLibraryResponse = {
  success: boolean;
  data?: {
    items?: AudioLibraryItem[];
    count?: number;
  };
};

const params = new URLSearchParams(window.location.search);
const file = params.get('file');
const src = params.get('src');
const title = params.get('title');

const titleEl = document.getElementById('title') as HTMLHeadingElement;
const descEl = document.getElementById('description') as HTMLParagraphElement;
const metaEl = document.getElementById('audio-meta') as HTMLDivElement;
const audioEl = document.getElementById('audio-player') as HTMLAudioElement;
const errorEl = document.getElementById('error-message') as HTMLDivElement;
const copyLinkButton = document.getElementById(
  'copy-link-button'
) as HTMLButtonElement;
const copyAudioButton = document.getElementById(
  'copy-audio-button'
) as HTMLButtonElement;
const actionStatusEl = document.getElementById(
  'action-status'
) as HTMLDivElement;
const libraryCountEl = document.getElementById(
  'library-count'
) as HTMLSpanElement;
const libraryListEl = document.getElementById('library-list') as HTMLDivElement;
const searchInputEl = document.getElementById(
  'search-input'
) as HTMLInputElement;
const qrCanvas = document.getElementById('qr-canvas') as HTMLCanvasElement;
const qrEmptyEl = document.getElementById('qr-empty') as HTMLDivElement;
const qrUrlEl = document.getElementById('qr-url') as HTMLDivElement;
const qrDescriptionEl = document.getElementById(
  'qr-description'
) as HTMLParagraphElement;
const downloadQrButton = document.getElementById(
  'download-qr-button'
) as HTMLButtonElement;
const openLinkButton = document.getElementById(
  'open-link-button'
) as HTMLButtonElement;

let currentPageUrl = '';
let currentAudioUrl = '';
let currentQrFileName = 'audio-player-qr.png';
let libraryItems: AudioLibraryItem[] = [];

function showError(message: string) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function clearError() {
  errorEl.textContent = '';
  errorEl.classList.add('hidden');
}

function setStatus(message: string, isError = false) {
  actionStatusEl.textContent = message;
  actionStatusEl.style.color = isError ? '#991b1b' : 'var(--muted)';
}

function isSafePath(value: string) {
  if (!value) return false;
  if (value.includes('..')) return false;
  if (/^[a-zA-Z]+:/.test(value)) return false;
  if (value.startsWith('//')) return false;
  return true;
}

function buildPageUrl(relativePath: string, customTitle?: string) {
  const page = new URL('/audio-player.html', window.location.origin);
  page.searchParams.set('file', relativePath);
  if (customTitle) {
    page.searchParams.set('title', customTitle);
  }
  return page.toString();
}

async function copyText(text: string, successMessage: string) {
  if (!text) return;

  const fallbackCopy = () => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'absolute';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);
    setStatus(
      succeeded ? successMessage : '复制失败，请手动复制。',
      !succeeded
    );
  };

  try {
    await navigator.clipboard.writeText(text);
    setStatus(successMessage);
  } catch {
    fallbackCopy();
  }
}

async function updateQr(url: string) {
  if (!url) {
    qrCanvas.classList.add('hidden');
    qrEmptyEl.classList.remove('hidden');
    qrUrlEl.classList.add('hidden');
    qrUrlEl.textContent = '';
    downloadQrButton.disabled = true;
    openLinkButton.disabled = true;
    qrDescriptionEl.textContent =
      '选择一个音频后，这里会生成当前播放页 URL 的二维码。';
    return;
  }

  await QRCode.toCanvas(qrCanvas, url, {
    width: 240,
    margin: 1,
    color: {
      dark: '#1f2937',
      light: '#ffffff',
    },
  });

  qrEmptyEl.classList.add('hidden');
  qrCanvas.classList.remove('hidden');
  qrUrlEl.textContent = url;
  qrUrlEl.classList.remove('hidden');
  downloadQrButton.disabled = false;
  openLinkButton.disabled = false;
  qrDescriptionEl.textContent = '二维码内容为当前播放页 URL，扫码即可直接进入此播放页。';
}

async function updateCurrentActions(pageUrl: string, audioUrl: string) {
  currentPageUrl = pageUrl;
  currentAudioUrl = audioUrl;
  copyLinkButton.disabled = !currentPageUrl;
  copyAudioButton.disabled = !currentAudioUrl;
  currentQrFileName = `${(document.title || 'audio-player').replace(/[^\w.-]+/g, '_')}.png`;
  await updateQr(currentPageUrl);
}

async function applyAudio(relativePath: string, customTitle?: string) {
  const normalizedPath = relativePath.replace(/^\/+/, '');
  const audioPath = `/audio/${normalizedPath}`;
  const displayTitle =
    customTitle || decodeURIComponent(normalizedPath.split('/').pop() || '音频播放器');
  const pageUrl = buildPageUrl(normalizedPath, displayTitle);

  document.title = `${displayTitle} - 音频播放器`;
  titleEl.textContent = displayTitle;
  descEl.textContent = '点击下方播放器即可在线播放音频，也可以直接下载二维码用于分发。';
  metaEl.textContent = `音频地址：${window.location.origin}${audioPath}`;
  metaEl.classList.remove('hidden');
  audioEl.src = audioPath;
  audioEl.classList.remove('hidden');
  clearError();

  if (window.location.search !== new URL(pageUrl).search) {
    window.history.replaceState({}, '', pageUrl);
  }

  await updateCurrentActions(pageUrl, `${window.location.origin}${audioPath}`);
}

function renderLibrary(items: AudioLibraryItem[]) {
  libraryListEl.innerHTML = '';
  libraryCountEl.textContent = `共 ${items.length} 个文件`;

  if (!items.length) {
    const empty = document.createElement('div');
    empty.className = 'list-item';
    empty.textContent = '没有找到匹配的音频文件。';
    libraryListEl.appendChild(empty);
    return;
  }

  for (const item of items) {
    const row = document.createElement('div');
    row.className = 'list-item';

    const main = document.createElement('div');
    main.className = 'list-main';

    const name = document.createElement('p');
    name.className = 'list-name';
    name.textContent = item.name;

    const path = document.createElement('div');
    path.className = 'list-path';
    path.textContent = item.relativePath;

    main.appendChild(name);
    main.appendChild(path);

    const actions = document.createElement('div');
    actions.className = 'list-actions';

    const playButton = document.createElement('button');
    playButton.type = 'button';
    playButton.className = 'mini-button';
    playButton.textContent = '播放';
    playButton.addEventListener('click', async () => {
      await applyAudio(item.relativePath, item.name);
      void audioEl.play().catch(() => undefined);
      setStatus(`已切换到 ${item.name}`);
    });

    const copyPageButton = document.createElement('button');
    copyPageButton.type = 'button';
    copyPageButton.className = 'mini-button';
    copyPageButton.textContent = '复制播放页';
    copyPageButton.addEventListener('click', () => {
      void copyText(
        buildPageUrl(item.relativePath, item.name),
        `已复制播放页链接: ${item.name}`
      );
    });

    const copyAudioButtonItem = document.createElement('button');
    copyAudioButtonItem.type = 'button';
    copyAudioButtonItem.className = 'mini-button';
    copyAudioButtonItem.textContent = '复制音频直链';
    copyAudioButtonItem.addEventListener('click', () => {
      void copyText(
        `${window.location.origin}${item.url}`,
        `已复制音频直链: ${item.name}`
      );
    });

    actions.appendChild(playButton);
    actions.appendChild(copyPageButton);
    actions.appendChild(copyAudioButtonItem);

    row.appendChild(main);
    row.appendChild(actions);
    libraryListEl.appendChild(row);
  }
}

function filterLibrary() {
  const keyword = searchInputEl.value.trim().toLowerCase();
  if (!keyword) {
    renderLibrary(libraryItems);
    return;
  }

  renderLibrary(
    libraryItems.filter(
      item =>
        item.name.toLowerCase().includes(keyword) ||
        item.relativePath.toLowerCase().includes(keyword)
    )
  );
}

async function loadLibrary() {
  try {
    const response = await fetch('/api/audio/library');
    if (!response.ok) {
      throw new Error('加载失败');
    }

    const result = (await response.json()) as AudioLibraryResponse;
    libraryItems = result.data?.items ?? [];
    filterLibrary();
  } catch {
    libraryCountEl.textContent = '加载失败';
    libraryListEl.innerHTML = '';
    const failed = document.createElement('div');
    failed.className = 'list-item';
    failed.textContent =
      '无法读取 /dist/audio 中的音频列表，请确认 dist/audio 目录存在。';
    libraryListEl.appendChild(failed);
  }
}

async function initialize() {
  searchInputEl.addEventListener('input', filterLibrary);

  copyLinkButton.addEventListener('click', () => {
    void copyText(currentPageUrl, '已复制当前播放页链接。');
  });

  copyAudioButton.addEventListener('click', () => {
    void copyText(currentAudioUrl, '已复制当前音频直链。');
  });

  openLinkButton.addEventListener('click', () => {
    if (currentPageUrl) {
      window.open(currentPageUrl, '_blank', 'noopener,noreferrer');
    }
  });

  downloadQrButton.addEventListener('click', () => {
    if (!currentPageUrl) return;
    const link = document.createElement('a');
    link.href = qrCanvas.toDataURL('image/png');
    link.download = currentQrFileName;
    link.click();
  });

  audioEl.addEventListener('error', () => {
    showError('音频加载失败，请确认 /audio 目录中文件存在且可被公网访问。');
  });

  await updateCurrentActions('', '');
  await loadLibrary();

  if (file) {
    if (!isSafePath(file)) {
      showError('file 参数不合法。');
      return;
    }
    await applyAudio(file, title ?? undefined);
    return;
  }

  if (src) {
    if (!isSafePath(src)) {
      showError('src 参数不合法。');
      return;
    }

    const audioPath = src.startsWith('/') ? src : `/${src}`;
    const displayTitle =
      title || decodeURIComponent(audioPath.split('/').pop() || '音频播放器');

    document.title = `${displayTitle} - 音频播放器`;
    titleEl.textContent = displayTitle;
    descEl.textContent = '点击下方播放器即可在线播放音频。';
    metaEl.textContent = `音频地址：${window.location.origin}${audioPath}`;
    metaEl.classList.remove('hidden');
    audioEl.src = audioPath;
    audioEl.classList.remove('hidden');
    clearError();
    await updateCurrentActions(window.location.href, `${window.location.origin}${audioPath}`);
  }
}

void initialize();
