// ==================== 游戏主入口 ====================

window.App = (function() {
    let currentScene = null;
    let sceneContainer = null;
    let topBar = null;
    let dialogBubble = null;
    let dialogCallback = null;

    function init() {
        sceneContainer = document.getElementById('scene-container');
        topBar = document.getElementById('top-bar');
        dialogBubble = document.getElementById('dialog-bubble');

        // 初始化各场景
        MenuScene.init(sceneContainer);
        ChineseScene.init(sceneContainer);
        EnglishScene.init(sceneContainer);
        MathScene.init(sceneContainer);
        PoetryScene.init(sceneContainer);
        StoryScene.init(sceneContainer);

        // 加载存档
        Storage.load();

        // 初始化音频
        Audio.init();

        // 模拟加载
        simulateLoading();

        // 顶部栏事件
        bindTopBar();

        // 监听storage更新
        updateScoreDisplay();
        setInterval(updateScoreDisplay, 1000);

        // 启动BGM（AudioContext 已在解锁时恢复，BGM可以正常播放）
        setTimeout(() => {
            if (Audio.isEnabled()) {
                Audio.startBGM();
                // 登场音效（鼓点+猴吼，非TTS，不受iOS限制）
                setTimeout(() => {
                    Audio.playEntranceFanfare();
                    setTimeout(() => Audio.playWukongRoar(), 800);
                }, 2000);
            }
        }, 1000);
    }

    function simulateLoading() {
        const loading = document.getElementById('loading-screen');
        const progress = document.getElementById('loading-progress');
        let pct = 0;

        const interval = setInterval(() => {
            pct += Math.random() * 25;
            if (pct >= 100) {
                pct = 100;
                progress.style.width = '100%';
                clearInterval(interval);
                setTimeout(() => {
                    loading.classList.add('hidden');
                    setTimeout(() => {
                        loading.style.display = 'none';
                        // 显示主菜单
                        showScene('menu');
                    }, 500);
                }, 300);
            } else {
                progress.style.width = pct + '%';
            }
        }, 200);
    }

    function bindTopBar() {
        document.getElementById('home-btn').onclick = () => {
            Audio.playClick();
            if (currentScene === 'menu') {
                showWelcomeDialog();
            } else {
                showScene('menu');
            }
        };

        document.getElementById('settings-btn').onclick = () => {
            Audio.playClick();
            showSettings();
        };
    }

    function showScene(name) {
        currentScene = name;
        // 隐藏对话框
        hideDialog();

        switch (name) {
            case 'menu':
                MenuScene.render();
                break;
            case 'chinese':
                ChineseScene.render();
                break;
            case 'english':
                EnglishScene.render();
                break;
            case 'math':
                MathScene.render();
                break;
            case 'poetry':
                PoetryScene.render();
                break;
            case 'story':
                StoryScene.render();
                break;
        }

        // 注：场景开场语改为让用户点击朗读按钮触发（iOS Safari 需要用户手势）
        // 各场景的说话按钮已覆盖发音需求
    }

    function showDialog(text, callback) {
        const dialogText = document.getElementById('dialog-text');
        const dialogNext = document.getElementById('dialog-next');

        if (typeof text === 'string') {
            dialogText.textContent = text;
        } else {
            // Rich text with character name
            dialogText.innerHTML = text;
        }

        dialogBubble.classList.remove('hidden');
        dialogNext.style.display = callback ? 'block' : 'none';

        const handleClick = () => {
            Audio.playClick();
            dialogBubble.classList.add('hidden');
            dialogBubble.removeEventListener('click', handleClick);
            if (callback) callback();
        };

        dialogBubble.addEventListener('click', handleClick);

        // 同时TTS - 用悟空语气
        setTimeout(() => {
            const textContent = dialogText.textContent || dialogText.innerText;
            if (textContent) Audio.speakWukong(textContent, { prefix: false });
        }, 300);
    }

    function hideDialog() {
        dialogBubble.classList.add('hidden');
    }

    function showWelcomeDialog() {
        const greetings = [
            '小朋友们好！俺老孙是齐天大圣孙悟空！花果山欢迎你！',
            '想学什么？点上面的按钮，老孙教你！',
            '答对题目能收集宝物哦，加油！',
            '记得多听故事，能学到很多西游记的知识！'
        ];
        const text = greetings[Math.floor(Math.random() * greetings.length)];
        showDialog(text);
    }

    function showReward(item) {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="background: linear-gradient(135deg, #FFD700, #FFA500); color: white; max-width: 320px; padding: 24px;">
                <div style="margin: 8px auto; width: 120px; height: 120px;">
                    ${Characters.treasureSVG(item.id || 'peach', 120)}
                </div>
                <h2 style="color: white; margin-top: 8px;">🎁 获得宝物！</h2>
                <p style="font-size: 22px; font-weight: bold; margin: 4px 0;">${item.name}</p>
                <p style="font-size: 14px; opacity: 0.9;">${item.desc}</p>
                <button class="modal-btn" style="background: white; color: #FF8C00; margin-top: 12px;" onclick="this.parentElement.parentElement.remove()">
                    太棒了！
                </button>
            </div>
        `;
        sceneContainer.appendChild(modal);
        Audio.playReward();
        // 语音播报宝物名称
        setTimeout(() => {
            Audio.speakWukong('恭喜！获得宝物：' + item.name + '！' + item.desc, { prefix: false, rate: 0.75 });
        }, 400);
        // 猴叫庆祝
        setTimeout(() => Audio.playWukongRoar(), 1200);
        createSparkles(modal.querySelector('.modal-content'));

        setTimeout(() => modal.remove(), 5000);
    }

    function createSparkles(parent) {
        const colors = ['#FFD700', '#FFA500', '#FF6B6B', '#FFFFFF'];
        for (let i = 0; i < 20; i++) {
            const s = document.createElement('div');
            s.style.position = 'absolute';
            s.style.width = '8px';
            s.style.height = '8px';
            s.style.background = colors[Math.floor(Math.random() * colors.length)];
            s.style.borderRadius = '50%';
            s.style.left = Math.random() * 100 + '%';
            s.style.top = Math.random() * 100 + '%';
            s.style.pointerEvents = 'none';
            parent.appendChild(s);

            s.animate([
                { transform: 'scale(0)', opacity: 1 },
                { transform: 'scale(1.5)', opacity: 0.8, offset: 0.5 },
                { transform: 'scale(0)', opacity: 0 }
            ], { duration: 1500, delay: Math.random() * 500 });

            setTimeout(() => s.remove(), 2000);
        }
    }

    function showToast(text, duration = 2000) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.8);
            color: white;
            padding: 12px 24px;
            border-radius: 20px;
            font-size: 16px;
            z-index: 1000;
            animation: fadeIn 0.3s;
        `;
        toast.textContent = text;
        sceneContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.3s';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    function showSettings() {
        const soundOn = Audio.isEnabled();
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="close-x" onclick="this.parentElement.parentElement.remove()">×</div>
                <h2>⚙️ 设置</h2>
                <div style="text-align: left; margin: 20px 0;">
                    <label style="display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eee;">
                        <span style="font-size: 16px;">🔊 声音</span>
                        <input type="checkbox" id="sound-toggle" ${soundOn ? 'checked' : ''} style="width: 24px; height: 24px;">
                    </label>
                </div>
                <div style="margin: 16px 0;">
                    <div style="font-size: 14px; color: #666; margin-bottom: 8px;">游戏统计</div>
                    <div style="background: #f9f9f9; padding: 12px; border-radius: 8px; font-size: 14px; text-align: left;">
                        <div>总桃子：${Storage.get('score') || 0} 🍑</div>
                        <div>答对：${(Storage.get('totalCorrect') || 0)} 题</div>
                        <div>答题：${(Storage.get('totalQuestions') || 0)} 题</div>
                        <div>宝物：${(Storage.get('collected') || []).length}/6</div>
                    </div>
                </div>
                <button class="modal-btn" id="reset-btn" style="background: linear-gradient(135deg, #95a5a6, #7f8c8d); font-size: 14px; padding: 8px 16px;">重置存档</button>
            </div>
        `;
        sceneContainer.appendChild(modal);

        document.getElementById('sound-toggle').onchange = (e) => {
            Audio.setEnabled(e.target.checked);
            if (e.target.checked) {
                Audio.startBGM();
                Audio.playClick();
            }
        };

        document.getElementById('reset-btn').onclick = () => {
            if (confirm('确定要重置所有存档吗？')) {
                Storage.reset();
                location.reload();
            }
        };
    }

    function updateScoreDisplay() {
        const el = document.getElementById('score-value');
        if (el) {
            el.textContent = Storage.get('score') || 0;
        }
    }

    return {
        init, showScene, showDialog, hideDialog,
        showReward, showToast, showSettings
    };
})();

// ==================== 启动 ====================
document.addEventListener('DOMContentLoaded', () => {
    let appStarted = false;

    // 首次点击/触摸触发音频解锁 + 启动游戏
    const startApp = async () => {
        if (appStarted) return;
        appStarted = true;

        document.removeEventListener('touchstart', startApp);
        document.removeEventListener('click', startApp);

        // 隐藏"点击开始"遮罩
        const overlay = document.getElementById('tap-overlay');
        if (overlay) {
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        }

        console.log('[启动] 用户首次交互，开始解锁音频...');

        // 步骤1：初始化音频引擎（创建 AudioContext）
        Audio.init();

        // 步骤2：在用户手势上下文中解锁音频（关键！）
        const unlocked = await Audio.unlock();
        console.log('[启动] 音频解锁结果:', unlocked);

        // 步骤3：初始化游戏
        App.init();
    };

    document.addEventListener('touchstart', startApp, { once: true });
    document.addEventListener('click', startApp, { once: true });

    // 兜底：3秒后强制启动（但没有用户手势，AudioContext 可能仍被暂停）
    setTimeout(() => {
        if (!appStarted) {
            appStarted = true;
            console.log('[启动] 兜底启动（无用户手势，音频可能受限）');
            Audio.init();
            App.init();
        }
    }, 3000);
});

// 防止页面缩放
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => {
    if (e.touches.length > 1) e.preventDefault();
}, { passive: false });

// 防止双击放大
let lastTouchEnd = 0;
document.addEventListener('touchend', e => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) e.preventDefault();
    lastTouchEnd = now;
}, false);
