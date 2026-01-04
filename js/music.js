//Music随机音乐播放器专用脚本

// 在全局作用域初始化window.songs对象
window.songs = [];

// 从文本文件加载歌词（增强版，支持多种格式）
function loadLyricsFromFile(filePath, offset = 0) {
    return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('GET', filePath, true);
        xhr.onreadystatechange = function () {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    // 解析歌词
                    const lines = xhr.responseText.trim().split('\n');

                    // 移除空行
                    const nonEmptyLines = lines.filter(line => line.trim() !== '');

                    // 创建歌词对象数组
                    const lyrics = [];

                    // 检查是否为LRC格式（支持[mm:ss.xx]和[mm:ss]两种格式）
                    const isLRCFormat = nonEmptyLines.some(line => /\[\d+:\d+(\.\d+)?\]/.test(line));

                    if (isLRCFormat) {
                        // 解析LRC格式
                        nonEmptyLines.forEach(line => {
                            // 匹配时间戳和歌词（支持两种格式）
                            const lrcMatch = line.match(/\[(\d+):(\d+)(\.\d+)?\](.*)/);
                            if (lrcMatch) {
                                const minutes = parseInt(lrcMatch[1]);
                                const seconds = parseFloat(lrcMatch[2] + (lrcMatch[3] || '.00'));
                                const text = lrcMatch[4].trim();
                                const time = minutes * 60 + seconds + offset;

                                if (text) {
                                    lyrics.push({ time: time, text: text });
                                }
                            }
                            // 忽略其他格式的行（如[ti:],[ar:]等）
                        });
                    } else {
                        // 解析纯文本格式
                        // 检测是否有时间戳格式（如"00:00 歌词"或"00:00:00 歌词"）
                        const hasTimestampFormat = nonEmptyLines.some(line => /\d{1,2}:\d{2}(:\d{2})?\s+/.test(line));

                        if (hasTimestampFormat) {
                            // 解析带时间戳的文本格式
                            nonEmptyLines.forEach(line => {
                                const timestampMatch = line.match(/(\d{1,2}):(\d{2})(:\d{2})?\s+(.*)/);
                                if (timestampMatch) {
                                    let minutes = parseInt(timestampMatch[1]);
                                    const seconds = parseInt(timestampMatch[2]);
                                    const milliseconds = timestampMatch[3] ? parseInt(timestampMatch[3].slice(1)) * 0.01 : 0;
                                    const text = timestampMatch[4].trim();

                                    // 处理可能的小时格式（如"01:23:45 歌词"）
                                    if (timestampMatch[3]) {
                                        minutes = minutes * 60 + seconds;
                                        const totalSeconds = minutes + milliseconds + offset;
                                        lyrics.push({ time: totalSeconds, text: text });
                                    } else {
                                        const totalSeconds = minutes * 60 + seconds + milliseconds + offset;
                                        lyrics.push({ time: totalSeconds, text: text });
                                    }
                                }
                            });
                        } else {
                            // 默认每行歌词显示3秒，加上偏移量
                            let currentTime = offset + 1;
                            nonEmptyLines.forEach(line => {
                                const text = line.trim();
                                if (text) {
                                    lyrics.push({ time: currentTime, text: text });
                                    currentTime += 3;
                                }
                            });
                        }
                    }

                    // 按时间戳排序（防止歌词顺序错乱）
                    lyrics.sort((a, b) => a.time - b.time);

                    resolve(lyrics);
                } else {
                    // 如果加载失败，返回空的歌词数组
                    console.warn('无法加载歌词文件:', filePath, '状态码:', xhr.status);
                    resolve([]);
                }
            }
        };
        xhr.onerror = function () {
            console.error('加载歌词文件错误:', filePath);
            resolve([]);
        };
        xhr.send();
    });
}

// 音乐列表 - 使用mp3目录中的所有音乐文件
const songs = [
    {
        title: '3 Strikes',
        artist: 'Terror Jr',
        src: 'mp3/music/Terror Jr - 3 Strikes (Explicit).mp3',
        color: '#FF5E5B', // 红橙色系
        lyricsFile: 'mp3/music/歌词/3 Strikes (Explicit).lrc',
        lyricsOffset: 0, // LRC格式已包含精确时间戳，无需额外偏移
        lyrics: [],
        coverImage: 'image/歌曲图片/3 Strikes.jpg'
    },
    {
        title: '室内系的TrackMaker',
        artist: 'hanser',
        src: 'mp3/music/hanser - 室内系的TrackMaker (高峰期的街上堆满车子).mp3',
        color: '#01BAEF', // 蓝色系
        lyricsFile: 'mp3/music/歌词/室内系的TrackMaker.lrc',
        lyricsOffset: 0,
        lyrics: [],
        coverImage: 'image/歌曲图片/室内系的TrackMaker.jpg'
    },
    {
        title: '潮汐 (Natural)',
        artist: '傅梦彤',
        src: 'mp3/music/傅梦彤 - 潮汐 (Natural).mp3',
        color: '#70D6FF', // 浅蓝色系
        lyricsFile: 'mp3/music/歌词/潮汐.lrc',
        lyricsOffset: 0,
        lyrics: [],
        coverImage: 'image/歌曲图片/潮汐 (Natural).jpg'
    },
    {
        title: '心墙',
        artist: '郭静',
        src: 'mp3/music/郭静 - 心墙.mp3',
        color: '#FFD166', // 黄色系
        lyricsFile: 'mp3/music/歌词/心墙.lrc',
        lyricsOffset: 0,
        lyrics: [],
        coverImage: 'image/歌曲图片/心墙.jpg'
    }
];

// 背景音乐列表 - 主页专用
const backgroundSongs = [
    {
        title: '蓝莲哈',
        artist: '哈基米',
        src: 'mp3/蓝莲哈.mp3',
        duration: '2:16'
    },
    {
        title: '哈基米起床',
        artist: '哈基米',
        src: 'mp3/秃头少女 - 哈基米起床.mp3',
        duration: '2:12'
    },
    {
        title: '不再曼波',
        artist: '哈基米',
        src: 'mp3/不再曼波.mp3',
        duration: '2:32'
    }
];

// DOM 元素
let musicTitle, musicArtist, playPauseBtn, playPauseIcon, prevBtn, nextBtn, shuffleBtn, loopBtn;
let progressBar, progressFill, currentTimeEl, totalTimeEl, visualizerBg;
let lyricsContent, mobileLyricsContent; // 歌词内容元素

// 状态变量
let audio = null;
let currentSongIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isLoop = false;
let previousSongs = [];
let isInitialized = false;

// 音频上下文用于频谱分析
let audioContext = null;
let analyser = null;
let dataArray = null;
let animationId = null;

// 检查是否为深色模式 - 增强版，确保主题状态正确识别
function isDarkMode() {
    // 先检查body的data-theme属性
    const bodyTheme = document.body.getAttribute('data-theme');
    if (bodyTheme !== null) {
        return bodyTheme === 'dark';
    }

    // 再检查本地存储（如果有）
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme) {
        return storedTheme === 'dark';
    }

    // 默认返回浅色模式
    return false;
}


// 初始化播放器
function initPlayer() {
    if (isInitialized) return;

    // 获取DOM元素 - 添加错误检查和多ID支持
    // 支持music.html和index.html两种不同的ID命名
    musicTitle = document.getElementById('musicTitle') || document.getElementById('music-title') || document.getElementById('songTitle') || { textContent: '' };
    musicArtist = document.getElementById('musicArtist') || document.getElementById('music-artist') || document.getElementById('songArtist') || { textContent: '' };
    playPauseBtn = document.getElementById('playPauseBtn') || document.getElementById('play-pause-btn') || document.getElementById('playBtn') || { addEventListener: function () { }, innerHTML: '' };
    prevBtn = document.getElementById('prevBtn') || document.getElementById('prev-btn') || { addEventListener: function () { }, innerHTML: '' };
    nextBtn = document.getElementById('nextBtn') || document.getElementById('next-btn') || { addEventListener: function () { }, innerHTML: '' };
    shuffleBtn = document.getElementById('shuffleBtn') || document.getElementById('shuffle-btn') || { addEventListener: function () { }, innerHTML: '' };
    loopBtn = document.getElementById('loopBtn') || document.getElementById('loop-btn') || { addEventListener: function () { }, innerHTML: '' };
    progressBar = document.getElementById('progressBar') || document.getElementById('progress-bar') || { addEventListener: function () { } };
    progressFill = document.getElementById('progressFill') || document.getElementById('progress-fill') || { style: {} };
    currentTimeEl = document.getElementById('currentTime') || document.getElementById('current-time') || { textContent: '0:00' };
    totalTimeEl = document.getElementById('totalTime') || document.getElementById('duration') || { textContent: '0:00' };
    visualizerBg = document.getElementById('visualizerBg') || document.getElementById('visualizer-bg') || { style: {} };
    lyricsContent = document.getElementById('lyricsContent') || document.getElementById('lyrics-content') || { innerHTML: '' };
    mobileLyricsContent = document.getElementById('mobileLyricsContent') || document.getElementById('mobile-lyrics-content') || { innerHTML: '' };

    // 移动设备兼容性优化
    const isMobile = optimizeForMobile();

    // 初始化音频
    initAudio();

    // 设置事件监听
    setupEventListeners();

    // 初始化音频可视化
    // 在移动设备上禁用可视化以提高性能
    if (!isMobile) {
        initVisualizer();
    }



    // 根据模式更新所有按钮图标 - 增强版，改进深色模式兼容性
    function updateButtonIcons() {
        try {
            // 强制重新计算深色模式状态，避免缓存问题
            const isDark = document.body.getAttribute('data-theme') === 'dark' || localStorage.getItem('theme') === 'dark';
            const mode = isDark ? '深色' : '浅色';

            // 强制清除之前的图标，避免缓存问题
            if (prevBtn) prevBtn.innerHTML = '';
            if (nextBtn) nextBtn.innerHTML = '';
            if (shuffleBtn) shuffleBtn.innerHTML = '';
            if (loopBtn) loopBtn.innerHTML = '';

            // 直接更新方式 - 避免setTimeout可能导致的延迟问题
            // 更新导航按钮图标
            if (prevBtn) {
                const prevImg = document.createElement('img');
                prevImg.src = `css/icons/${mode}上一首.svg`;
                prevImg.alt = '上一首';
                prevImg.width = 18;
                prevImg.height = 18;
                prevImg.onerror = function () {
                    console.warn('无法加载上一首图标，尝试备用路径');
                    this.src = isDark ? 'css/icons/深色上一首.svg' : 'css/icons/浅色上一首.svg';
                };
                prevBtn.appendChild(prevImg);
            }

            if (nextBtn) {
                const nextImg = document.createElement('img');
                nextImg.src = isDark ? 'css/icons/深色下一首.svg' : 'css/icons/浅色下一首.svg';
                nextImg.alt = '下一首';
                nextImg.width = 18;
                nextImg.height = 18;
                nextImg.onerror = function () {
                    console.warn('无法加载下一首图标，尝试备用路径');
                    this.src = isDark ? 'css/icons/深色下一首.svg' : 'css/icons/浅色下一首.svg';
                };
                nextBtn.appendChild(nextImg);
            }

            // 更新播放/暂停按钮图标
            updatePlayButton();

            // 更新随机和循环按钮图标
            if (shuffleBtn && typeof shuffleBtn.appendChild === 'function') {
                const shuffleImg = document.createElement('img');
                shuffleImg.src = isDark ? 'css/icons/深色随机播放.svg' : 'css/icons/浅色随机播放.svg';
                shuffleImg.alt = '随机播放';
                shuffleImg.width = 18;
                shuffleImg.height = 18;
                shuffleImg.onerror = function () {
                    console.warn('无法加载随机播放图标，尝试备用路径');
                    this.src = isDark ? 'css/icons/深色随机播放.svg' : 'css/icons/浅色随机播放.svg';
                };
                shuffleBtn.appendChild(shuffleImg);
            }

            if (loopBtn && typeof loopBtn.appendChild === 'function') {
                const loopImg = document.createElement('img');
                loopImg.src = isDark ? 'css/icons/深色循环播放.svg' : 'css/icons/浅色循环播放.svg';
                loopImg.alt = '循环播放';
                loopImg.width = 18;
                loopImg.height = 18;
                loopImg.onerror = function () {
                    console.warn('无法加载循环播放图标，尝试备用路径');
                    this.src = isDark ? 'css/icons/深色循环播放.svg' : 'css/icons/浅色循环播放.svg';
                };
                loopBtn.appendChild(loopImg);
            }

            // 添加CSS类来处理主题切换的平滑过渡
            const allBtns = [prevBtn, nextBtn, shuffleBtn, loopBtn].filter(btn => btn && btn.classList && typeof btn.classList.toggle === 'function');
            allBtns.forEach(btn => {
                btn.classList.toggle('dark-theme', isDark);
                btn.classList.toggle('light-theme', !isDark);
            });

            // 同时更新背景音乐播放器的按钮图标
            updateBackgroundPlayerIcons();
        } catch (error) {
            console.error('更新按钮图标时出错:', error);
            // 错误恢复机制 - 手动设置默认图标
            try {
                const isDark = document.body.getAttribute('data-theme') === 'dark' || localStorage.getItem('theme') === 'dark';
                if (prevBtn) prevBtn.innerHTML = isDark ?
                    '<img src="css/icons/深色上一首.svg" width="18" height="18" alt="上一首">' :
                    '<img src="css/icons/浅色上一首.svg" width="18" height="18" alt="上一首">';
                if (nextBtn) nextBtn.innerHTML = isDark ?
                    '<img src="css/icons/深色下一首.svg" width="18" height="18" alt="下一首">' :
                    '<img src="css/icons/浅色下一首.svg" width="18" height="18" alt="下一首">';
            } catch (recoveryError) {
                console.error('错误恢复失败:', recoveryError);
            }
        }
    }

    // 初始化按钮图标
    updateButtonIcons();

    // 监听深色模式切换事件
    document.addEventListener('DOMContentLoaded', function () {
        // 检查是否有主题切换按钮
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            // 监听点击事件（如果按钮存在）
            themeToggle.addEventListener('click', updateButtonIcons);
        }

        // 添加MutationObserver来监听data-theme属性变化
        const observer = new MutationObserver(function (mutations) {
            mutations.forEach(function (mutation) {
                if (mutation.attributeName === 'data-theme') {
                    updateButtonIcons();
                }
            });
        });

        // 开始观察body元素的属性变化
        observer.observe(document.body, {
            attributes: true
        });
    });

    // 检查是否在主页(index.html)或音乐页面
    const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';

    // 根据页面不同初始化方式
    if (isHomePage) {
        // 主页模式 - 初始化背景音乐播放器
        initBackgroundMusicPlayer();
    }

    // 初始化当前歌曲信息显示
    if (isHomePage && backgroundSongs.length > 0 && musicTitle && musicArtist) {
        musicTitle.textContent = backgroundSongs[0].title;
        musicArtist.textContent = backgroundSongs[0].artist;
    }

    isInitialized = true;
}

// 初始化背景音乐播放器
function initBackgroundMusicPlayer() {
    // 添加歌曲列表项点击事件
    const songItems = document.querySelectorAll('.song-item');
    songItems.forEach((item, index) => {
        item.addEventListener('click', () => {
            loadSong(index);
            togglePlayPause();
        });
    });

    // 初始化背景音乐播放器按钮图标
    updateBackgroundPlayerIcons();

    // 初始化进度条更新
    if (audio) {
        audio.addEventListener('timeupdate', updateProgress);
    }

    // 初始化当前歌曲信息
    if (backgroundSongs.length > 0 && musicTitle && musicArtist) {
        musicTitle.textContent = backgroundSongs[0].title;
        musicArtist.textContent = backgroundSongs[0].artist;
    }

    // 为音乐面板添加隐藏/显示逻辑
    const musicToggle = document.getElementById('music-toggle');
    const musicPanel = document.getElementById('music-panel');
    const closeMusic = document.getElementById('close-music');

    if (musicToggle && musicPanel && closeMusic) {
        musicToggle.addEventListener('click', () => {
            musicPanel.classList.toggle('active');
        });

        closeMusic.addEventListener('click', () => {
            musicPanel.classList.remove('active');
        });
    }
}

// 更新背景音乐播放器按钮图标 - 增强版，改进深色模式兼容性
function updateBackgroundPlayerIcons() {
    try {
        // 强制重新计算深色模式状态，避免缓存问题
        const isDark = document.body.getAttribute('data-theme') === 'dark' || localStorage.getItem('theme') === 'dark';

        console.log('深色模式状态:', isDark);

        // 获取背景音乐播放器的控制按钮
        const prevBtn = document.getElementById('prevBtn');
        const playBtn = document.getElementById('playBtn');
        const nextBtn = document.getElementById('nextBtn');

        // 直接更新方式 - 避免setTimeout可能导致的延迟问题
        // 更新上一首按钮图标
        if (prevBtn) {
            // 强制移除旧图标并添加新图标
            prevBtn.innerHTML = '';
            const prevImg = document.createElement('img');
            prevImg.src = isDark ? 'css/icons/深色上一首.svg' : 'css/icons/浅色上一首.svg';
            prevImg.alt = '上一首';
            prevImg.width = 20;
            prevImg.height = 20;
            prevImg.onerror = function () {
                console.warn('无法加载上一首图标，尝试备用路径');
                this.src = isDark ? 'css/icons/深色上一首.svg' : 'css/icons/浅色上一首.svg';
            };
            prevBtn.appendChild(prevImg);
        }

        // 更新下一首按钮图标
        if (nextBtn) {
            // 强制移除旧图标并添加新图标
            nextBtn.innerHTML = '';
            const nextImg = document.createElement('img');
            nextImg.src = isDark ? 'css/icons/深色下一首.svg' : 'css/icons/浅色下一首.svg';
            nextImg.alt = '下一首';
            nextImg.width = 20;
            nextImg.height = 20;
            nextImg.onerror = function () {
                console.warn('无法加载下一首图标，尝试备用路径');
                this.src = isDark ? 'css/icons/深色下一首.svg' : 'css/icons/浅色下一首.svg';
            };
            nextBtn.appendChild(nextImg);
        }

        // 更新播放/暂停按钮图标
        if (playBtn) {
            updatePlayButton();
        }

        // 添加CSS类来处理主题切换的平滑过渡
        if (prevBtn && nextBtn && playBtn) {
            [prevBtn, nextBtn, playBtn].forEach(btn => {
                btn.classList.toggle('dark-theme', isDark);
                btn.classList.toggle('light-theme', !isDark);
            });
        }
    } catch (error) {
        console.error('更新背景音乐播放器图标时出错:', error);
        // 错误恢复机制 - 手动设置默认深色图标
        try {
            const prevBtn = document.getElementById('prevBtn');
            const nextBtn = document.getElementById('nextBtn');
            if (prevBtn) prevBtn.innerHTML = '<img src="css/icons/深色上一首.svg" width="20" height="20" alt="上一首">';
            if (nextBtn) nextBtn.innerHTML = '<img src="css/icons/深色下一首.svg" width="20" height="20" alt="下一首">';
        } catch (recoveryError) {
            console.error('错误恢复失败:', recoveryError);
        }
    }
}

// 初始化音频
function initAudio() {
    audio = new Audio();
    audio.addEventListener('loadedmetadata', updateTotalTime);
    audio.addEventListener('timeupdate', updateProgress);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleAudioError);

    // 确保isPlaying状态与音频实际状态同步
    audio.addEventListener('playing', function () {
        if (!isPlaying) {
            isPlaying = true;
            updatePlayButton();
            startVisualization();
        }
    });

    audio.addEventListener('pause', function () {
        if (isPlaying) {
            isPlaying = false;
            updatePlayButton();
            stopVisualization();
        }
    });

    // 检查是否在主页(index.html)的背景音乐播放器中
    const isBackgroundPlayer = window.location.pathname === '/' || window.location.pathname === '/index.html';

    if (isBackgroundPlayer) {
        // 主页模式 - 使用背景音乐列表
        // 不自动加载，等待用户点击播放
        console.log('背景模式已启用，等待用户交互');
    } else {
        // 音乐页面模式 - 加载第一首歌
        loadSong(0);
    }

    // 监听用户交互以启用自动播放
    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);
}

// 初始化音频可视化
function initVisualizer() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;

        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);

        // 创建可视化器元素
        createVisualizerElements(bufferLength);
    } catch (error) {
        console.log('音频可视化初始化失败:', error);
    }
}

// 创建可视化器元素
function createVisualizerElements(bufferLength) {
    const visualizerContainer = document.createElement('div');
    visualizerContainer.className = 'visualizer-bars';
    visualizerContainer.style.position = 'absolute';
    visualizerContainer.style.bottom = '0';
    visualizerContainer.style.left = '0';
    visualizerContainer.style.width = '100%';
    visualizerContainer.style.height = '150px';
    visualizerContainer.style.display = 'flex';
    visualizerContainer.style.alignItems = 'flex-end';
    visualizerContainer.style.justifyContent = 'center';
    visualizerContainer.style.gap = '2px';
    visualizerContainer.style.padding = '20px 0';
    visualizerContainer.style.pointerEvents = 'none';

    // 创建音频条
    for (let i = 0; i < 64; i++) {
        const bar = document.createElement('div');
        bar.className = 'visualizer-bar';
        bar.style.width = '4px';
        bar.style.height = '0';
        bar.style.background = 'linear-gradient(to top, rgba(255, 255, 255, 0.8), rgba(255, 255, 255, 0.3))';
        bar.style.borderRadius = '2px';
        bar.style.transition = 'height 0.1s ease';
        bar.style.maxHeight = '100px';

        visualizerContainer.appendChild(bar);
    }

    // 添加到可视化背景中
    visualizerBg.appendChild(visualizerContainer);
}

// 开始音频可视化
function startVisualization() {
    if (!audioContext || !analyser || !audio) return;

    // 确保音频上下文已启动
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    // 连接音频源到分析器
    const source = audioContext.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioContext.destination);

    // 渲染可视化
    renderVisualization();
}

// 渲染音频可视化
function renderVisualization() {
    const bars = document.querySelectorAll('.visualizer-bar');
    if (!bars.length) return;

    animationId = requestAnimationFrame(renderVisualization);

    analyser.getByteFrequencyData(dataArray);

    // 计算每个条的高度
    bars.forEach((bar, index) => {
        // 从低频到高频取样
        const value = dataArray[Math.floor(index * (dataArray.length / bars.length))];
        const height = (value / 255) * 100; // 转换为百分比高度

        bar.style.height = `${height}px`;
        bar.style.opacity = `${0.3 + (height / 100) * 0.7}`; // 音量越大，透明度越高
    });
}

// 停止音频可视化
function stopVisualization() {
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    const bars = document.querySelectorAll('.visualizer-bar');
    bars.forEach(bar => {
        bar.style.height = '0';
        bar.style.opacity = '0';
    });
}

// 处理首次交互
function handleFirstInteraction() {
    document.removeEventListener('click', handleFirstInteraction);
    document.removeEventListener('keydown', handleFirstInteraction);

    // 检查是否在主页且音频未初始化或未播放
    const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
    if (isHomePage && !isPlaying && backgroundSongs.length > 0) {
        // 自动加载并播放第一首背景音乐
        loadSong(0);
        setTimeout(() => {
            audio.play().catch(error => {
                console.log('背景音乐自动播放失败:', error);
            });
        }, 100);
    }
}

// 加载歌曲
function loadSong(index) {
    // 检查是否在主页(index.html)的背景音乐播放器中
    const isBackgroundPlayer = window.location.pathname === '/' || window.location.pathname === '/index.html';

    // 根据页面选择对应的歌曲列表
    const currentSongList = isBackgroundPlayer ? backgroundSongs : songs;
    if (index < 0 || index >= currentSongList.length) return;

    currentSongIndex = index;
    const song = currentSongList[index];

    // 如果当前正在播放音频，则停止可视化
    if (isPlaying) {
        stopVisualization();
    }

    // 重置音频元素
    if (audio) {
        audio.pause();
        audio.currentTime = 0;
    }

    // 设置新的音频源
    audio.src = song.src;

    // 更新歌曲信息
    if (musicTitle) {
        musicTitle.textContent = song.title;
    }
    if (musicArtist) {
        musicArtist.textContent = song.artist;
    }

    // 更新专辑封面
    const albumArtContainer = document.querySelector('.music-album-art');
    if (albumArtContainer && !isBackgroundPlayer && song.coverImage) {
        // 检查是否已有封面图片，如果有则移除
        const existingImg = albumArtContainer.querySelector('.album-cover-image');
        if (existingImg) {
            existingImg.remove();
        }

        // 创建新的封面图片元素
        const coverImg = document.createElement('img');
        coverImg.className = 'album-cover-image';
        coverImg.src = song.coverImage;
        coverImg.alt = `${song.title} - ${song.artist}`;
        coverImg.style.width = '100%';
        coverImg.style.height = '100%';
        coverImg.style.objectFit = 'cover';
        coverImg.style.opacity = '0';
        coverImg.style.transition = 'opacity 0.5s ease';

        // 隐藏占位符
        const placeholder = albumArtContainer.querySelector('.album-placeholder');
        if (placeholder) {
            placeholder.style.display = 'none';
        }

        // 添加图片到容器
        albumArtContainer.appendChild(coverImg);

        // 触发加载并显示图片
        coverImg.onload = function () {
            this.style.opacity = '1';
        };

        // 如果图片加载失败，显示占位符
        coverImg.onerror = function () {
            if (placeholder) {
                placeholder.style.display = 'flex';
            }
            this.remove();
            console.warn('无法加载封面图片:', song.coverImage);
        };
    } else if (albumArtContainer && !isBackgroundPlayer) {
        // 如果没有封面图片，确保显示占位符
        const placeholder = albumArtContainer.querySelector('.album-placeholder');
        if (placeholder) {
            placeholder.style.display = 'flex';
        }
        // 移除可能存在的图片
        const existingImg = albumArtContainer.querySelector('.album-cover-image');
        if (existingImg) {
            existingImg.remove();
        }
    }

    // 仅在音乐页面添加动画效果
    if (!isBackgroundPlayer && musicTitle && musicArtist) {
        musicTitle.style.animation = 'none';
        musicArtist.style.animation = 'none';

        setTimeout(() => {
            musicTitle.style.animation = 'fadeInUp 0.5s ease forwards';
            musicArtist.style.animation = 'fadeInUp 0.5s ease forwards 0.1s';
        }, 50);

        // 更新背景颜色和渐变效果
        if (song.color && visualizerBg) {
            updateVisualizer(song.color);
        }
    }

    // 仅在音乐页面处理歌词
    if (!isBackgroundPlayer) {
        // 检查是否有歌词文件需要加载
        if (song.lyricsFile && song.lyrics.length === 0) {
            // 获取歌词延迟时间，如果没有设置则为0
            const lyricsOffset = song.lyricsOffset || 0;

            // 从文件加载歌词，应用延迟
            loadLyricsFromFile(song.lyricsFile, lyricsOffset).then(lyrics => {
                // 保存加载的歌词到歌曲对象
                song.lyrics = lyrics;
                // 显示歌词
                if (lyricsContent && mobileLyricsContent) {
                    displayLyrics(lyrics);
                }
            });
        } else {
            // 直接显示已有的歌词
            if (lyricsContent && mobileLyricsContent) {
                displayLyrics(song.lyrics);
            }
        }
    }

    // 更新选中的歌曲项样式
    if (isBackgroundPlayer) {
        const songItems = document.querySelectorAll('.song-item');
        songItems.forEach(item => item.classList.remove('active'));
        if (songItems[index]) {
            songItems[index].classList.add('active');
        }
    }

    // 如果正在播放，则加载后继续播放
    if (isPlaying) {
        audio.play().catch(error => {
            console.log('播放失败:', error);
            isPlaying = false;
            updatePlayButton();
        });

        // 开始可视化
        setTimeout(() => {
            startVisualization();
        }, 100);
    }
}

// 更新背景可视化
function updateVisualizer(color) {
    // 创建渐变背景
    visualizerBg.style.background = `radial-gradient(circle at center, ${color}30 0%, ${color}10 40%, #000000 70%)`;
    visualizerBg.style.transition = 'background 1s ease';

    // 更新专辑封面颜色
    const albumPlaceholder = document.querySelector('.album-placeholder');
    if (albumPlaceholder) {
        albumPlaceholder.style.background = `linear-gradient(135deg, ${color} 0%, ${color}80 100%)`;
    }
}

// 切换播放/暂停
function togglePlayPause() {
    if (!audio) {
        // 确保音频对象已初始化
        audio = new Audio();
        initAudio();
    }

    if (isPlaying) {
        audio.pause();
        stopVisualization();
    } else {
        // 检查是否在主页
        const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
        const isBackgroundPlayer = isHomePage;

        // 根据页面选择对应的歌曲列表
        const currentSongList = isBackgroundPlayer ? backgroundSongs : songs;

        // 确保加载了歌曲
        if ((!audio.src || audio.src === '') && currentSongList.length > 0) {
            loadSong(0);
        }

        audio.play().catch(error => {
            console.log('播放失败:', error);
            isPlaying = false;
            updatePlayButton();
        });

    }

    isPlaying = !isPlaying;
    updatePlayButton();
}

// 更新播放按钮 - 增强版，改进深色模式兼容性
function updatePlayButton() {
    try {
        // 主音乐播放器的播放/暂停按钮
        if (playPauseBtn) {
            // 先清空内容避免闪烁
            playPauseBtn.innerHTML = '';

            // 直接创建和设置图标，避免setTimeout延迟
            const playPauseImg = document.createElement('img');
            if (isPlaying) {
                // 更新为暂停图标（始终使用浅色）
                playPauseImg.src = 'css/icons/浅色暂停.svg';
                playPauseImg.alt = '暂停';
                // 添加脉冲动画效果
                playPauseBtn.style.animation = 'pulse 2s infinite';
            } else {
                // 更新为播放图标（始终使用浅色）
                playPauseImg.src = 'css/icons/浅色播放.svg';
                playPauseImg.alt = '播放';
                // 移除脉冲动画效果
                playPauseBtn.style.animation = 'none';
            }
            playPauseImg.width = 20;
            playPauseImg.height = 20;

            // 添加错误处理
            playPauseImg.onerror = function () {
                console.warn('无法加载播放/暂停图标，尝试备用路径');
                this.src = isPlaying ? 'css/icons/浅色暂停.svg' : 'css/icons/浅色播放.svg';
            };

            playPauseBtn.appendChild(playPauseImg);
        }

        // 背景音乐播放器的播放/暂停按钮
        const backgroundPlayBtn = document.getElementById('playBtn');
        if (backgroundPlayBtn) {
            // 先清空内容避免闪烁
            backgroundPlayBtn.innerHTML = '';

            // 直接创建和设置图标，避免setTimeout延迟
            const bgPlayImg = document.createElement('img');
            if (isPlaying) {
                // 更新为暂停图标（始终使用浅色）
                bgPlayImg.src = 'css/icons/浅色暂停.svg';
                bgPlayImg.alt = '暂停';
            } else {
                // 更新为播放图标（始终使用浅色）
                bgPlayImg.src = 'css/icons/浅色播放.svg';
                bgPlayImg.alt = '播放';
            }
            bgPlayImg.width = 20;
            bgPlayImg.height = 20;

            // 添加错误处理
            bgPlayImg.onerror = function () {
                console.warn('无法加载播放/暂停图标，尝试备用路径');
                this.src = isPlaying ? 'css/icons/浅色暂停.svg' : 'css/icons/浅色播放.svg';
            };

            backgroundPlayBtn.appendChild(bgPlayImg);
        }

        // 移除主题相关的CSS类切换，因为现在始终使用浅色图标
    } catch (error) {
        console.error('更新播放按钮时出错:', error);
        // 错误恢复机制 - 手动设置默认图标（始终使用浅色）
        try {
            // 恢复主播放按钮
            if (playPauseBtn) {
                playPauseBtn.innerHTML = isPlaying ?
                    '<img src="css/icons/浅色暂停.svg" width="20" height="20" alt="暂停">' :
                    '<img src="css/icons/浅色播放.svg" width="20" height="20" alt="播放">';
                playPauseBtn.style.animation = isPlaying ? 'pulse 2s infinite' : 'none';
            }
            // 恢复背景音乐播放按钮
            const backgroundPlayBtn = document.getElementById('playBtn');
            if (backgroundPlayBtn) {
                backgroundPlayBtn.innerHTML = isPlaying ?
                    '<img src="css/icons/浅色暂停.svg" width="20" height="20" alt="暂停">' :
                    '<img src="css/icons/浅色播放.svg" width="20" height="20" alt="播放">';
            }
        } catch (recoveryError) {
            console.error('错误恢复失败:', recoveryError);
        }
    }
}

// 播放上一首
function playPrevious() {
    // 检查是否在主页(index.html)的背景音乐播放器中
    const isBackgroundPlayer = window.location.pathname === '/' || window.location.pathname === '/index.html';

    // 根据页面选择对应的歌曲列表
    const currentSongList = isBackgroundPlayer ? backgroundSongs : songs;

    if (isShuffle && previousSongs.length > 0) {
        // 随机模式下，从上一个播放列表中选择
        const lastIndex = previousSongs.pop();
        loadSong(lastIndex);
        audio.play();
        isPlaying = true;
        updatePlayButton();
        startVisualization();
    } else {
        // 非随机模式下，顺序播放
        const newIndex = currentSongIndex > 0 ? currentSongIndex - 1 : currentSongList.length - 1;
        loadSong(newIndex);
        audio.play();
        isPlaying = true;
        updatePlayButton();
        startVisualization();
    }
}

// 播放下一首
function playNext() {
    // 检查是否在主页(index.html)的背景音乐播放器中
    const isBackgroundPlayer = window.location.pathname === '/' || window.location.pathname === '/index.html';

    // 根据页面选择对应的歌曲列表
    const currentSongList = isBackgroundPlayer ? backgroundSongs : songs;

    if (isShuffle) {
        // 保存当前歌曲到历史记录
        previousSongs.push(currentSongIndex);
        // 限制历史记录长度
        if (previousSongs.length > 10) {
            previousSongs.shift();
        }
        // 生成不重复的随机索引
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * currentSongList.length);
        } while (randomIndex === currentSongIndex);
        loadSong(randomIndex);
    } else {
        // 非随机模式
        const newIndex = currentSongIndex < currentSongList.length - 1 ? currentSongIndex + 1 : 0;
        loadSong(newIndex);
    }
    audio.play();
    isPlaying = true;
    updatePlayButton();
    startVisualization();
}

// 切换随机播放 - 增强版，根据当前模式动态选择激活状态图标
function toggleShuffle() {
    try {
        isShuffle = !isShuffle;

        // 检查当前模式
        const isDark = isDarkMode();

        // 设置背景色（激活状态）
        shuffleBtn.style.backgroundColor = isShuffle ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)';

        // 根据随机播放状态和当前模式切换图标样式
        if (shuffleBtn && typeof shuffleBtn.innerHTML !== 'undefined') {
            // 先清空内容避免闪烁
            shuffleBtn.innerHTML = '';

            // 使用setTimeout确保图标正确加载
            setTimeout(() => {
                if (isShuffle) {
                    // 激活状态：根据当前模式选择对应的深色或浅色图标
                    const iconName = isDark ? '深色随机播放.svg' : '深色随机播放.svg';
                    shuffleBtn.innerHTML = `<img src="css/icons/${iconName}" alt="随机播放" width="18" height="18">`;
                    shuffleBtn.style.color = '#FFFFFF'; // 激活状态使用白色
                } else {
                    // 非激活状态：根据当前模式选择对应的深色或浅色图标
                    const iconName = isDark ? '深色随机播放.svg' : '浅色随机播放.svg';
                    shuffleBtn.innerHTML = `<img src="css/icons/${iconName}" alt="随机播放" width="18" height="18">`;
                    shuffleBtn.style.color = isDark ? '#FFFFFF' : 'rgba(0, 0, 0, 0.7)'; // 根据模式设置文本颜色
                }
            }, 30);
        }

        // 确保按钮样式一致性 - 重置transform并添加点击动画
        shuffleBtn.style.transform = 'scale(1)';
        setTimeout(() => {
            shuffleBtn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                shuffleBtn.style.transform = 'scale(1)';
            }, 150);
        }, 10);

        // 随机模式开启时清空历史记录
        if (isShuffle) {
            previousSongs = [];
        }
    } catch (error) {
        console.error('切换随机播放时出错:', error);
    }
}

// 切换循环播放 - 增强版，根据当前模式动态选择激活状态图标
function toggleLoop() {
    try {
        isLoop = !isLoop;

        // 检查当前模式
        const isDark = isDarkMode();

        // 设置背景色（激活状态）
        loopBtn.style.backgroundColor = isLoop ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)';

        // 根据循环播放状态和当前模式切换图标样式
        if (loopBtn && typeof loopBtn.innerHTML !== 'undefined') {
            // 先清空内容避免闪烁
            loopBtn.innerHTML = '';

            // 使用setTimeout确保图标正确加载
            setTimeout(() => {
                if (isLoop) {
                    // 激活状态：根据当前模式选择对应的深色或浅色图标
                    const iconName = isDark ? '深色循环播放.svg' : '深色循环播放.svg';
                    loopBtn.innerHTML = `<img src="css/icons/${iconName}" alt="循环播放" width="18" height="18">`;
                    loopBtn.style.color = '#FFFFFF'; // 激活状态使用白色
                } else {
                    // 非激活状态：根据当前模式选择对应的深色或浅色图标
                    const iconName = isDark ? '深色循环播放.svg' : '浅色循环播放.svg';
                    loopBtn.innerHTML = `<img src="css/icons/${iconName}" alt="循环播放" width="18" height="18">`;
                    loopBtn.style.color = isDark ? '#FFFFFF' : 'rgba(0, 0, 0, 0.7)'; // 根据模式设置文本颜色
                }
            }, 30);
        }

        // 确保按钮样式一致性 - 重置transform并添加点击动画
        loopBtn.style.transform = 'scale(1)';
        setTimeout(() => {
            loopBtn.style.transform = 'scale(0.9)';
            setTimeout(() => {
                loopBtn.style.transform = 'scale(1)';
            }, 150);
        }, 10);
    } catch (error) {
        console.error('切换循环播放时出错:', error);
    }
}

// 更新总时间
function updateTotalTime() {
    if (isNaN(audio.duration)) {
        totalTimeEl.textContent = '0:00';
        return;
    }
    totalTimeEl.textContent = formatTime(audio.duration);
}

// 更新进度条
function updateProgress() {
    // 检查audio.duration和audio.currentTime是否有效
    if (isNaN(audio.duration) || isNaN(audio.currentTime)) {
        progressFill.style.width = '0%';
        currentTimeEl.textContent = '0:00';
        return;
    }

    const progress = (audio.currentTime / audio.duration) * 100;
    progressFill.style.width = progress + '%';
    currentTimeEl.textContent = formatTime(audio.currentTime);
    totalTimeEl.textContent = formatTime(audio.duration); // 确保总时间也更新

    // 更新歌词显示
    updateLyrics(audio.currentTime);
}

// 显示歌词
function displayLyrics(lyrics) {
    // 清空两个歌词容器
    lyricsContent.innerHTML = '';
    if (mobileLyricsContent) {
        mobileLyricsContent.innerHTML = '';
    }

    lyrics.forEach(line => {
        // 为主要歌词容器创建歌词行
        const lyricLine = document.createElement('div');
        lyricLine.className = 'lyric-item';
        lyricLine.textContent = line.text;
        lyricLine.dataset.time = line.time;

        // 添加点击事件，实现歌词跳转
        lyricLine.addEventListener('click', function () {
            const targetTime = parseFloat(this.dataset.time);
            audio.currentTime = targetTime;
            updateLyrics(targetTime);
        });

        lyricsContent.appendChild(lyricLine);

        // 为手机端歌词容器创建歌词行（如果存在）
        if (mobileLyricsContent) {
            const mobileLyricLine = document.createElement('div');
            mobileLyricLine.className = 'lyric-item';
            mobileLyricLine.textContent = line.text;
            mobileLyricLine.dataset.time = line.time;

            // 为手机端歌词添加同样的点击事件
            mobileLyricLine.addEventListener('click', function () {
                const targetTime = parseFloat(this.dataset.time);
                audio.currentTime = targetTime;
                updateLyrics(targetTime);
            });

            mobileLyricsContent.appendChild(mobileLyricLine);
        }
    });

    // 初始化时让主要歌词容器居中显示
    setTimeout(() => {
        const lines = lyricsContent.querySelectorAll('.lyric-item');
        if (lines.length > 0) {
            const wrapper = lyricsContent.parentElement;
            const lineHeight = lines[0].offsetHeight;
            const containerHeight = wrapper.offsetHeight;
            const initialScrollPosition = lines[0].offsetTop - (containerHeight / 2 - lineHeight / 2);

            lyricsContent.scrollTop = initialScrollPosition;
        }

        // 初始化时让手机端歌词容器居中显示（如果存在）
        if (mobileLyricsContent) {
            const mobileLines = mobileLyricsContent.querySelectorAll('.lyric-item');
            if (mobileLines.length > 0) {
                const mobileWrapper = mobileLyricsContent.parentElement;
                const lineHeight = mobileLines[0].offsetHeight;
                const containerHeight = mobileWrapper.offsetHeight;
                const initialScrollPosition = mobileLines[0].offsetTop - (containerHeight / 2 - lineHeight / 2);

                mobileLyricsContent.scrollTop = initialScrollPosition;
            }
        }
    }, 10);
}

// 平滑滚动函数 - 优化以确保歌词正确滚动消失
function smoothScroll(container, targetPosition, duration = 300) {
    // 如果目标位置和当前位置相同，不执行滚动
    if (Math.abs(container.scrollTop - targetPosition) < 1) {
        return;
    }

    const startTime = performance.now();
    const startPosition = container.scrollTop;
    const distance = targetPosition - startPosition;

    function animate(currentTime) {
        const elapsedTime = currentTime - startTime;
        const progress = Math.min(elapsedTime / duration, 1);
        // 使用缓动函数使滚动更自然
        const easeProgress = 0.5 - 0.5 * Math.cos(progress * Math.PI);

        container.scrollTop = startPosition + distance * easeProgress;

        if (elapsedTime < duration) {
            requestAnimationFrame(animate);
        }
    }

    requestAnimationFrame(animate);
}

// 更新歌词显示
function updateLyrics(currentTime) {
    // 检查lyricsContent是否存在且有querySelectorAll方法
    if (!lyricsContent || typeof lyricsContent.querySelectorAll !== 'function') {
        return;
    }

    // 获取两个容器中的歌词行
    const mainLines = lyricsContent.querySelectorAll('.lyric-item');
    let mobileLines = [];
    if (mobileLyricsContent && typeof mobileLyricsContent.querySelectorAll === 'function') {
        mobileLines = mobileLyricsContent.querySelectorAll('.lyric-item');
    }

    let activeIndex = -1;

    // 找到当前应该显示的歌词行（基于主歌词容器）
    for (let i = mainLines.length - 1; i >= 0; i--) {
        const lineTime = parseFloat(mainLines[i].dataset.time);
        if (lineTime <= currentTime) {
            activeIndex = i;
            break;
        }
    }

    // 更新主歌词容器
    if (lyricsContent && typeof updateLyricsContainer === 'function') {
        updateLyricsContainer(lyricsContent, mainLines, activeIndex);
    }

    // 更新手机端歌词容器（如果存在）
    if (mobileLyricsContent && mobileLines.length > 0 && typeof updateLyricsContainer === 'function') {
        updateLyricsContainer(mobileLyricsContent, mobileLines, activeIndex);
    }
}

// 更新单个歌词容器的辅助函数
function updateLyricsContainer(container, lines, activeIndex) {
    // 重置所有歌词行的样式
    lines.forEach(line => {
        line.classList.remove('active', 'prev', 'next');
    });

    if (activeIndex !== -1 && activeIndex < lines.length) {
        // 设置当前行的激活状态
        lines[activeIndex].classList.add('active');

        // 设置前一行的样式
        if (activeIndex > 0) {
            lines[activeIndex - 1].classList.add('prev');
        }

        // 设置前两行的样式
        if (activeIndex > 1) {
            lines[activeIndex - 2].classList.add('prev');
        }

        // 设置后一行的样式
        if (activeIndex < lines.length - 1) {
            lines[activeIndex + 1].classList.add('next');
        }

        // 设置后两行的样式
        if (activeIndex < lines.length - 2) {
            lines[activeIndex + 2].classList.add('next');
        }

        // 计算滚动位置，确保当前歌词始终在中间
        const wrapper = container.parentElement;
        const lineHeight = lines[activeIndex].offsetHeight;
        const containerHeight = wrapper.offsetHeight;

        // 计算内容总高度和最大滚动位置
        const contentHeight = container.scrollHeight;
        const maxScrollPosition = Math.max(0, contentHeight - containerHeight);

        // 常规情况下的滚动位置计算
        let scrollPosition = lines[activeIndex].offsetTop - (containerHeight / 2 - lineHeight / 2);

        // 当接近最后一行歌词时，确保能正确居中显示
        // 检查当前行是否是最后几行之一
        const linesNearEnd = Math.ceil(containerHeight / (lineHeight * 2)); // 计算容器中间位置能容纳的行数
        if (activeIndex >= lines.length - linesNearEnd) {
            // 对于最后几行歌词，使用特殊的滚动逻辑
            // 计算最后一行的理想位置
            const lastLineIndex = lines.length - 1;
            const lastLinePosition = lines[lastLineIndex].offsetTop - (containerHeight / 2 - lineHeight / 2);

            // 确保最后一行能在中间位置显示
            scrollPosition = Math.min(lastLinePosition, maxScrollPosition);
        } else {
            // 对于普通行，限制滚动位置不超过最大滚动位置
            scrollPosition = Math.min(scrollPosition, maxScrollPosition);
        }

        // 执行平滑滚动
        smoothScroll(container, scrollPosition);
    }
}

// 格式化时间
function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

// 处理歌曲结束
function handleEnded() {
    // 检查是否在主页(index.html)的背景音乐播放器中
    const isBackgroundPlayer = window.location.pathname === '/' || window.location.pathname === '/index.html';

    // 根据页面选择对应的歌曲列表
    const currentSongList = isBackgroundPlayer ? backgroundSongs : songs;

    if (isLoop) {
        // 循环模式下，重新播放当前歌曲
        audio.currentTime = 0;
        audio.play();
        isPlaying = true;
        updatePlayButton();
        startVisualization();
    } else if (isShuffle) {
        // 随机播放下一首
        playNext();
    } else {
        // 顺序播放下一首
        const newIndex = currentSongIndex < currentSongList.length - 1 ? currentSongIndex + 1 : 0;
        loadSong(newIndex);

        // 无论是否是最后一首都继续播放，实现完整循环
        audio.play();
        isPlaying = true;
        updatePlayButton();
        startVisualization();
    }
}

// 处理音频错误
function handleAudioError() {
    console.log('音频加载错误:', audio.error);

    // 提供更详细的错误信息
    let errorMessage = '播放错误';
    if (audio.error) {
        switch (audio.error.code) {
            case 1: errorMessage = '用户中止了播放'; break;
            case 2: errorMessage = '网络错误'; break;
            case 3: errorMessage = '解码错误'; break;
            case 4: errorMessage = '音频不支持'; break;
            default: errorMessage = '未知错误';
        }
    }

    console.log('错误详情:', errorMessage);

    // 尝试播放下一首，但添加延迟以避免快速连续错误
    setTimeout(() => {
        playNext();
    }, 500);
}

// 移动设备兼容性优化函数
function optimizeForMobile() {
    // 检查是否为移动设备
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

    if (isMobile) {
        // 对于移动设备，禁用自动播放
        isPlaying = false;
        updatePlayButton();

        // 增加触摸反馈
        const buttons = document.querySelectorAll('.control-btn, .music-control-btn');
        buttons.forEach(btn => {
            btn.style.webkitTapHighlightColor = 'transparent';
            btn.style.tapHighlightColor = 'transparent';
        });

        console.log('已优化为移动设备模式');
    }

    return isMobile;
}

// 点击进度条跳转
function handleProgressClick(e) {
    const progressBarRect = progressBar.getBoundingClientRect();
    const clickPosition = (e.clientX - progressBarRect.left) / progressBarRect.width;
    audio.currentTime = clickPosition * audio.duration;
}

// 设置事件监听
function setupEventListeners() {
    // 统一的事件绑定函数，同时支持鼠标和触摸事件
    function bindEvents(element, handler) {
        // 鼠标事件
        element.addEventListener('click', handler);
        // 触摸事件 - 使用更可靠的touchend事件，并确保不会触发两次
        element.addEventListener('touchend', (e) => {
            e.preventDefault();
            handler(e);
        });
        // 辅助触摸事件
        element.addEventListener('touchstart', (e) => {
            e.preventDefault();
        });
    }

    // 绑定事件到各个控件
    if (playPauseBtn) bindEvents(playPauseBtn, togglePlayPause);
    if (prevBtn) bindEvents(prevBtn, playPrevious);
    if (nextBtn) bindEvents(nextBtn, playNext);
    if (shuffleBtn) bindEvents(shuffleBtn, toggleShuffle);
    if (loopBtn) bindEvents(loopBtn, toggleLoop);
    if (progressBar) bindEvents(progressBar, handleProgressClick);

    // 检查是否在主页或音乐页面
    const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
    const isMusicPage = window.location.pathname.includes('music.html');

    // 主页背景音乐播放器特殊处理
    if (isHomePage) {
        // 添加歌曲列表项点击事件
        const songItems = document.querySelectorAll('.song-item');
        songItems.forEach((item, index) => {
            item.addEventListener('click', () => {
                loadSong(index);
                togglePlayPause();
            });
        });
    }

    // 只在音乐页面添加特定的事件监听
    if (isMusicPage) {
        // 可以在这里添加音乐页面特有的事件监听
    }

    // 添加键盘快捷键
    document.addEventListener('keydown', (e) => {
        // 防止在输入框中触发快捷键
        if (e.target.matches('input, textarea')) return;

        // 空格键播放/暂停
        if (e.code === 'Space') {
            e.preventDefault();
            togglePlayPause();
        }

        // 左右箭头切换歌曲
        if (e.code === 'ArrowLeft') {
            e.preventDefault();
            playPrevious();
        }
        if (e.code === 'ArrowRight') {
            e.preventDefault();
            playNext();
        }

        // S键切换随机播放
        if (isMusicPage && e.code === 'KeyS') {
            e.preventDefault();
            toggleShuffle();
        }

        // L键切换循环播放
        if (isMusicPage && e.code === 'KeyL') {
            e.preventDefault();
            toggleLoop();
        }
    });

    // 添加全局触摸支持，确保在移动设备上用户第一次交互能够正确初始化音频
    document.addEventListener('touchstart', handleFirstInteraction, { once: true });
    document.addEventListener('touchend', handleFirstInteraction, { once: true });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function () {
    // 添加脉冲动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes pulse {
            0% {
                box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
            }
            70% {
                box-shadow: 0 0 0 10px rgba(255, 255, 255, 0);
            }
            100% {
                box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
            }
        }
    `;
    document.head.appendChild(style);

    // 初始化播放器
    initPlayer();

    // 确保window.songs被正确设置
    if (!window.songs || window.songs.length === 0) {
        window.songs = songs;
        console.log('window.songs已初始化');
    }
});

// 页面隐藏时暂停音乐以节省资源
document.addEventListener('visibilitychange', function () {
    if (document.hidden && isPlaying) {
        audio.pause();
        stopVisualization();
        isPlaying = false;
        updatePlayButton();
    }
});

// 导出一些函数供外部调用（如果需要）
window.appleMusicTV = {
    togglePlayPause,
    playNext,
    playPrevious,
    initPlayer
};

// 导出songs变量供其他模块使用
window.songs = songs;