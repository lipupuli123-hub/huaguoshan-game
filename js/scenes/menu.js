// ==================== 主菜单场景 ====================

window.MenuScene = (function() {
    let container = null;

    function render() {
        container.innerHTML = `
            <div class="menu-scene">
                <!-- 花果山背景 -->
                <div class="menu-bg">
                    ${Characters.mountainBg()}
                </div>

                <!-- 飘动的云朵 -->
                <div class="floating-cloud" style="width: 60px; height: 22px; top: 8%; animation-delay: 0s;"></div>
                <div class="floating-cloud" style="width: 80px; height: 28px; top: 18%; animation-delay: 5s;"></div>
                <div class="floating-cloud" style="width: 50px; height: 18px; top: 28%; animation-delay: 10s;"></div>

                <!-- 标题 - 紧凑置顶 -->
                <div class="menu-title">
                    齐天大圣
                    <span class="subtitle">花果山识字乐园</span>
                </div>

                <!-- 宝物计数 - 右上角 -->
                <div style="position: absolute; top: 64px; right: 16px; background: rgba(255,255,255,0.85); padding: 6px 12px; border-radius: 20px; z-index: 10; display: flex; gap: 4px; align-items: center; box-shadow: 0 2px 8px rgba(0,0,0,0.12); font-size: 13px;">
                    <span style="color: #888;">🏆</span>
                    <span id="collected-count" style="font-weight: bold; color: #E74C3C;">0</span>
                    <span style="color: #888;">/6</span>
                </div>

                <!-- 小悟空在左侧 -->
                <div class="character" style="bottom: 22%; left: 2%; width: 90px; height: 130px; z-index: 4;">
                    ${Characters.wukong({ expression: 'happy' })}
                </div>
                <!-- 八戒在右侧 -->
                <div class="character" style="bottom: 20%; right: 2%; width: 85px; height: 125px; z-index: 4;">
                    ${Characters.bajie({ expression: 'happy' })}
                </div>

                <!-- 主菜单按钮 - 2x2 居中网格 -->
                <div class="menu-buttons">
                    <button class="menu-btn chinese" data-action="chinese">
                        <span class="emoji">📖</span>
                        <span class="label">认汉字</span>
                        <span class="hint">识字启蒙</span>
                    </button>
                    <button class="menu-btn english" data-action="english">
                        <span class="emoji">🔤</span>
                        <span class="label">学英语</span>
                        <span class="hint">ABC入门</span>
                    </button>
                    <button class="menu-btn math" data-action="math">
                        <span class="emoji">🔢</span>
                        <span class="label">算数学</span>
                        <span class="hint">加减运算</span>
                    </button>
                    <button class="menu-btn poetry" data-action="poetry">
                        <span class="emoji">📜</span>
                        <span class="label">读唐诗</span>
                        <span class="hint">经典背诵</span>
                    </button>
                </div>

                <!-- 第二行：故事模式 + 收藏馆 - 底部小按钮 -->
                <div style="position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); display: flex; gap: 10px; z-index: 10;">
                    <button class="menu-btn-small" data-action="story" style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; padding: 8px 18px; border-radius: 20px; font-size: 13px; font-weight: bold; box-shadow: 0 4px 12px rgba(102,126,234,0.4); cursor: pointer;">
                        📖 听故事
                    </button>
                    <button class="menu-btn-small" data-action="collection" style="background: linear-gradient(135deg, #f093fb, #f5576c); color: white; border: none; padding: 8px 18px; border-radius: 20px; font-size: 13px; font-weight: bold; box-shadow: 0 4px 12px rgba(245,87,108,0.4); cursor: pointer;">
                        🏆 收藏馆
                    </button>
                </div>

                <style>
                    @keyframes gentle-bounce {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-5px); }
                    }
                    @keyframes float {
                        0%, 100% { transform: translateY(0); }
                        50% { transform: translateY(-8px); }
                    }
                </style>
            </div>
        `;

        // 绑定事件
        bindEvents();
        updateCollectedCount();

        // 播放欢迎对话
        setTimeout(() => showWelcome(), 500);
    }

    function bindEvents() {
        container.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = btn.dataset.action;
                Audio.playClick();
                handleAction(action);
            });
        });

        // 返回按钮
        document.getElementById('home-btn').onclick = () => {
            Audio.playClick();
            showWelcome();
        };
    }

    function handleAction(action) {
        switch (action) {
            case 'chinese':
                App.showScene('chinese');
                break;
            case 'english':
                App.showScene('english');
                break;
            case 'math':
                App.showScene('math');
                break;
            case 'poetry':
                App.showScene('poetry');
                break;
            case 'story':
                App.showScene('story');
                break;
            case 'collection':
                showCollection();
                break;
        }
    }

    function updateCollectedCount() {
        const el = document.getElementById('collected-count');
        if (el) {
            el.textContent = (Storage.get('collected') || []).length;
        }
    }

    function showWelcome() {
        const greetings = [
            '小朋友们好！俺老孙是齐天大圣孙悟空！花果山欢迎你！',
            '想学什么？点上面的按钮，老孙教你！',
            '答对题目能收集宝物哦，加油！',
            '记得多听故事，能学到很多西游记的知识！'
        ];
        const text = greetings[Math.floor(Math.random() * greetings.length)];
        // 显示对话框
        App.showDialog(text);
        // 悟空语气朗读
        Audio.speakWukong(text, { prefix: false });
    }

    function showCollection() {
        // 打开收藏馆时悟空欢呼
        Audio.playWukongRoar();
        const collected = Storage.get('collected') || [];
        const all = GameData.rewards.items;

        let itemsHtml = all.map(item => {
            const has = collected.includes(item.id);
            return `<div style="text-align: center; padding: 12px; background: ${has ? '#FFF8DC' : '#f0f0f0'}; border-radius: 12px; opacity: ${has ? 1 : 0.4}; transition: transform 0.2s;">
                <div style="width: 70px; height: 70px; margin: 0 auto 8px;">
                    ${has ? Characters.treasureSVG(item.id, 70) : '<div style="width:70px;height:70px;background:#ddd;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:28px;">❓</div>'}
                </div>
                <div style="font-size: 14px; font-weight: bold;">${item.name}</div>
                <div style="font-size: 11px; color: #666; margin-top: 2px;">${has ? item.desc : '???'}</div>
            </div>`;
        }).join('');

        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 360px; max-height: 80vh; overflow-y: auto;">
                <div class="close-x" onclick="this.parentElement.parentElement.remove()">×</div>
                <h2>🏆 西游收藏馆</h2>
                <p style="font-size: 13px;">已收集 ${collected.length}/${all.length} 件宝物</p>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 16px 0;">
                    ${itemsHtml}
                </div>
                <button class="modal-btn" onclick="this.parentElement.parentElement.remove()">关闭</button>
            </div>
        `;
        container.appendChild(modal);
    }

    function init(containerEl) {
        container = containerEl;
    }

    return { init, render };
})();
