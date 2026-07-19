// ==================== 汉字学习场景 ====================

window.ChineseScene = (function() {
    let container = null;
    let currentCategory = null;
    let currentCharIndex = 0;
    let score = 0;
    let total = 0;

    function render() {
        showCategorySelect();
    }

    function showCategorySelect() {
        const categories = GameData.chinese.categories;
        const save = Storage.get('chinese') || { unlockedCategories: ['fruit'], masteredChars: [] };

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4E1 0%, #FFB6C1 100%);">
                <!-- 顶部 -->
                <div class="learn-header">
                    <div class="lesson-title">📖 认汉字</div>
                    <div class="lesson-progress">选一个主题开始</div>
                </div>

                <!-- 悟空引导 -->
                <div style="position: absolute; top: 70px; right: 10px; width: 100px; height: 140px; z-index: 10;">
                    ${Characters.wukong({ expression: 'happy' })}
                </div>
                <div style="position: absolute; top: 80px; right: 120px; max-width: 200px; background: white; border-radius: 16px; padding: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-size: 14px; z-index: 10;">
                    小朋友，选一个喜欢的主题，跟老孙一起认字吧！<span style="color: #E74C3C;">▶</span>
                </div>

                <!-- 主题选择 -->
                <div class="lesson-content" style="padding-top: 80px;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
                        ${categories.map(cat => {
                            const unlocked = save.unlockedCategories.includes(cat.id);
                            const masteredCount = save.masteredChars.filter(c => cat.chars.some(ch => ch.char === c)).length;
                            return `
                                <div class="category-card" data-cat="${cat.id}" style="
                                    background: white;
                                    border-radius: 20px;
                                    padding: 20px 12px;
                                    text-align: center;
                                    box-shadow: 0 6px 16px rgba(0,0,0,0.1);
                                    cursor: ${unlocked ? 'pointer' : 'not-allowed'};
                                    opacity: ${unlocked ? 1 : 0.5};
                                    transition: transform 0.2s;
                                    position: relative;
                                ">
                                    <div style="font-size: 60px; margin-bottom: 8px;">${cat.icon}</div>
                                    <div style="font-size: 20px; font-weight: bold; color: #333;">${cat.name}</div>
                                    <div style="font-size: 12px; color: #888; margin-top: 4px;">${cat.desc}</div>
                                    <div style="margin-top: 8px; font-size: 12px; color: #FF8C00;">已掌握 ${masteredCount}/${cat.chars.length}</div>
                                    ${!unlocked ? '<div style="position: absolute; top: 8px; right: 8px; font-size: 24px;">🔒</div>' : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        // 绑定事件
        container.querySelectorAll('.category-card').forEach(card => {
            const catId = card.dataset.cat;
            const unlocked = save.unlockedCategories.includes(catId);
            if (unlocked) {
                card.addEventListener('click', () => {
                    Audio.playFlip();
                    startCategory(catId);
                });
            } else {
                card.addEventListener('click', () => {
                    App.showToast('需要先完成前一关哦~');
                });
            }
        });
    }

    function startCategory(catId) {
        currentCategory = GameData.chinese.categories.find(c => c.id === catId);
        currentCharIndex = 0;
        score = 0;
        total = 0;

        // 按某种顺序洗牌
        if (!currentCategory.queue) {
            currentCategory.queue = [...currentCategory.chars].sort(() => Math.random() - 0.5);
        }

        showChar();
    }

    function showChar() {
        if (currentCharIndex >= currentCategory.queue.length) {
            showResult();
            return;
        }

        const char = currentCategory.queue[currentCharIndex];
        // 准备4个选项（1个正确 + 3个随机其他）
        const otherChars = currentCategory.chars.filter(c => c.char !== char.char);
        const wrongOptions = [...otherChars].sort(() => Math.random() - 0.5).slice(0, 3);
        const allOptions = [char, ...wrongOptions].sort(() => Math.random() - 0.5);

        const progress = `${currentCharIndex + 1}/${currentCategory.queue.length}`;

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4E1 0%, #FFB6C1 100%);">
                <!-- 顶部 -->
                <div class="learn-header">
                    <div class="lesson-title">${currentCategory.icon} ${currentCategory.name}</div>
                    <div style="display:flex;align-items:center;gap:10px;">
                        <button onclick="App.showScene('menu')" style="background:rgba(255,255,255,0.3);border:none;color:white;font-size:13px;padding:6px 12px;border-radius:16px;font-weight:bold;cursor:pointer;pointer-events:auto;">🏠 回首页</button>
                        <div class="lesson-progress">${progress}</div>
                    </div>
                </div>

                <!-- 进度条 -->
                <div style="padding: 0 20px;">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(currentCharIndex / currentCategory.queue.length) * 100}%;"></div>
                    </div>
                </div>

                <!-- 悟空陪伴 -->
                <div style="position: absolute; top: 100px; right: 5%; width: 100px; height: 140px; z-index: 5;">
                    ${Characters.wukong({ expression: 'thinking' })}
                </div>

                <!-- 题目卡片 -->
                <div class="lesson-content">
                    <div class="question-card" style="cursor: pointer;" id="question-card">
                        <div>
                            <div class="question-prompt">点一下大字听发音👆</div>
                            <div class="big-char" key="${char.char}" id="big-char">${char.char}</div>
                            <div style="font-size: 22px; color: #666; margin-top: 12px;">拼音：<span style="color: #E74C3C; font-weight: bold;">${char.pinyin}</span></div>
                            <button class="speak-btn" data-speak="${char.char}" style="margin-top: 12px; animation: pulse-speak 2s ease-in-out infinite;">
                                <span>🔊</span> 跟我读
                            </button>
                        </div>
                    </div>

                    <!-- 答案选项（汉字 + 拼音 + emoji）-->
                    <div class="answer-grid">
                        ${allOptions.map((opt, i) => `
                            <button class="answer-btn" data-correct="${opt.char === char.char}" data-char="${opt.char}">
                                <div>
                                    <div style="font-size: 28px; font-family: 'KaiTi', serif;">${opt.char}</div>
                                    <div style="font-size: 14px; color: #888; margin-top: 4px;">${opt.pinyin}</div>
                                    <div style="font-size: 22px; margin-top: 2px;">${opt.emoji}</div>
                                </div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        // 绑定事件
        container.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', () => handleAnswer(btn, char));
        });

        // 大字卡片点击朗读（直接用户手势，iOS 友好）
        const questionCard = container.querySelector('#question-card');
        if (questionCard) {
            questionCard.addEventListener('click', (e) => {
                // 不要触发子按钮的事件
                if (e.target.closest('.speak-btn') || e.target.closest('.answer-btn')) return;
                Audio.speakWukong(char.char, { prefix: false });
                Audio.playClick();
            });
        }

        container.querySelectorAll('[data-speak]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const text = btn.dataset.speak;
                Audio.speakWukong(text, { prefix: false });
                Audio.playClick();
            });
        });

        // 注：iOS Safari 中 setTimeout 中的 TTS 会因失去用户手势上下文而失败
        // 改为让用户主动点击卡片或按钮来触发朗读，保证每次朗读都在用户手势中
    }

    function handleAnswer(btn, char) {
        const isCorrect = btn.dataset.correct === 'true';
        total++;

        if (isCorrect) {
            score++;
            Storage.addCorrect();
            Storage.addScore(10);
            Audio.playCorrect();
            Audio.playWukongRoar();  // 答对时吼一嗓子
            btn.classList.add('correct');

            // 标记掌握
            const save = Storage.get('chinese');
            if (!save.masteredChars.includes(char.char)) {
                save.masteredChars.push(char.char);
                Storage.set('chinese', save);
            }

            // 收集奖励
            collectRandomReward();

            // 显示反馈
            showFeedback('🎉', () => {
                // 悟空欢呼（合成音效，iOS兼容）
                setTimeout(() => Audio.playCheerFanfare(), 600);
                currentCharIndex++;
                showChar();
            });
        } else {
            Storage.addWrong();
            Audio.playWrong();
            // 答错：紧箍咒+鼓励
            Audio.playMantra();
            btn.classList.add('wrong');

            // 显示正确
            setTimeout(() => {
                container.querySelectorAll('.answer-btn').forEach(b => {
                    if (b.dataset.correct === 'true') b.classList.add('correct');
                });
            }, 400);

            setTimeout(() => {
                Audio.playEncourageSound();
                currentCharIndex++;
                showChar();
            }, 1500);
        }
    }

    function showFeedback(emoji, cb) {
        const overlay = document.createElement('div');
        overlay.className = 'feedback-overlay';
        overlay.innerHTML = `<div class="feedback-emoji">${emoji}</div>`;
        container.appendChild(overlay);
        createConfetti(container);

        setTimeout(() => {
            overlay.remove();
            cb && cb();
        }, 1200);
    }

    function showResult() {
        const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
        const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;
        const save = Storage.get('chinese');

        // 解锁下一关
        if (accuracy >= 60) {
            const allCategories = GameData.chinese.categories;
            const nextIdx = allCategories.findIndex(c => c.id === currentCategory.id) + 1;
            if (nextIdx < allCategories.length) {
                const next = allCategories[nextIdx];
                if (!save.unlockedCategories.includes(next.id)) {
                    save.unlockedCategories.push(next.id);
                    Storage.set('chinese', save);
                    // 解锁奖励
                    Storage.addCollected('cloud');
                }
            }
        }

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4E1 0%, #FFB6C1 100%);">
                <div class="learn-header">
                    <div class="lesson-title">${currentCategory.icon} 完成啦！</div>
                </div>
                <div class="lesson-content" style="text-align: center; padding-top: 60px;">
                    <div style="font-size: 100px; margin-bottom: 16px;">${currentCategory.icon}</div>
                    <h2 style="color: #E74C3C; font-size: 32px; margin-bottom: 16px;">真棒！</h2>

                    <!-- 星星 -->
                    <div class="star-container">
                        <div class="star ${stars >= 1 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 2 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 3 ? 'show' : ''}">⭐</div>
                    </div>

                    <div style="background: white; border-radius: 16px; padding: 16px; margin: 24px 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                        <div style="font-size: 18px; color: #666;">答对 <span style="color: #E74C3C; font-weight: bold; font-size: 24px;">${score}</span> / ${total} 题</div>
                        <div style="font-size: 16px; color: #888; margin-top: 8px;">正确率：${accuracy}%</div>
                        <div style="font-size: 16px; color: #FF8C00; margin-top: 8px;">+${score * 10} 仙桃 🍑</div>
                    </div>

                    ${accuracy >= 60 ? `
                        <div style="background: linear-gradient(135deg, #FFD700, #FFA500); color: white; padding: 12px 16px; border-radius: 12px; margin: 16px; font-size: 16px;">
                            🎁 恭喜解锁新关卡！
                        </div>
                    ` : `
                        <div style="background: #FFE4B5; padding: 12px 16px; border-radius: 12px; margin: 16px; font-size: 16px; color: #8B4513;">
                            💪 再来一次吧，会更好！
                        </div>
                    `}

                    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 24px;">
                        <button class="modal-btn" onclick="App.showScene('chinese')" style="background: linear-gradient(135deg, #4FACFE, #00F2FE);">返回</button>
                        <button class="modal-btn" onclick="ChineseScene.restart()">再来一次</button>
                    </div>
                </div>
            </div>
        `;

        Audio.playReward();
    }

    function restart() {
        // 重新洗牌
        if (currentCategory) {
            currentCategory.queue = [...currentCategory.chars].sort(() => Math.random() - 0.5);
        }
        currentCharIndex = 0;
        score = 0;
        total = 0;
        showChar();
    }

    // 通用：收集随机奖励
    function collectRandomReward() {
        const rewards = GameData.rewards.items;
        if (Math.random() < 0.25) {  // 25%概率收集
            const unrewarded = rewards.filter(r => !Storage.hasCollected(r.id));
            if (unrewarded.length > 0) {
                const item = unrewarded[Math.floor(Math.random() * unrewarded.length)];
                if (Storage.addCollected(item.id)) {
                    setTimeout(() => {
                        App.showReward(item);
                    }, 1500);
                }
            }
        }
    }

    // 创建撒花效果
    function createConfetti(parent) {
        const colors = ['#FF6B6B', '#FFD700', '#4ECDC4', '#45B7D1', '#FF8E53', '#A8E6CF'];
        for (let i = 0; i < 30; i++) {
            const c = document.createElement('div');
            c.className = 'confetti';
            c.style.background = colors[Math.floor(Math.random() * colors.length)];
            c.style.left = Math.random() * 100 + '%';
            c.style.top = '50%';
            c.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
            c.style.transform = `rotate(${Math.random() * 360}deg)`;
            parent.appendChild(c);

            const angle = Math.random() * Math.PI * 2;
            const distance = 100 + Math.random() * 200;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance - 50;

            c.animate([
                { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
                { transform: `translate(${dx}px, ${dy}px) rotate(720deg)`, opacity: 0 }
            ], { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.4,1)' });

            setTimeout(() => c.remove(), 1500);
        }
    }

    function init(containerEl) {
        container = containerEl;
    }

    return { init, render, restart };
})();
