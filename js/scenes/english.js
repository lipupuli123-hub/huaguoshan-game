// ==================== 英语学习场景 ====================

window.EnglishScene = (function() {
    let container = null;
    let currentCategory = null;
    let currentItemIndex = 0;
    let score = 0;
    let total = 0;

    function render() {
        showCategorySelect();
    }

    function showCategorySelect() {
        const categories = GameData.english.categories;
        const save = Storage.get('english') || { unlockedCategories: ['animals'], masteredWords: [] };

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #B0E0E6 0%, #87CEEB 100%);">
                <div class="learn-header">
                    <div class="lesson-title">🔤 学英语</div>
                    <div class="lesson-progress">English Time</div>
                </div>

                <div style="position: absolute; top: 80px; right: 10px; width: 100px; height: 140px; z-index: 10;">
                    ${Characters.wukong({ expression: 'happy' })}
                </div>
                <div style="position: absolute; top: 90px; right: 120px; max-width: 200px; background: white; border-radius: 16px; padding: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-size: 14px; z-index: 10;">
                    Hello! Let's learn English together! 🎈
                </div>

                <div class="lesson-content" style="padding-top: 80px;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px;">
                        ${categories.map(cat => {
                            const unlocked = save.unlockedCategories.includes(cat.id);
                            const masteredCount = save.masteredWords.filter(w => cat.items.some(it => it.word === w)).length;
                            return `
                                <div class="cat-card" data-cat="${cat.id}" style="
                                    background: white;
                                    border-radius: 20px;
                                    padding: 20px 12px;
                                    text-align: center;
                                    box-shadow: 0 6px 16px rgba(0,0,0,0.1);
                                    cursor: ${unlocked ? 'pointer' : 'not-allowed'};
                                    opacity: ${unlocked ? 1 : 0.5};
                                    transition: transform 0.2s;
                                ">
                                    <div style="font-size: 60px; margin-bottom: 8px;">${cat.icon}</div>
                                    <div style="font-size: 20px; font-weight: bold; color: #4A90E2;">${cat.name}</div>
                                    <div style="margin-top: 8px; font-size: 12px; color: #FF8C00;">已掌握 ${masteredCount}/${cat.items.length}</div>
                                    ${!unlocked ? '<div style="position: absolute; top: 8px; right: 8px; font-size: 24px;">🔒</div>' : ''}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('.cat-card').forEach(card => {
            const catId = card.dataset.cat;
            const unlocked = save.unlockedCategories.includes(catId);
            if (unlocked) {
                card.addEventListener('click', () => {
                    Audio.playFlip();
                    startCategory(catId);
                });
            } else {
                card.addEventListener('click', () => App.showToast('需要先完成前一关哦~'));
            }
        });
    }

    function startCategory(catId) {
        currentCategory = GameData.english.categories.find(c => c.id === catId);
        currentItemIndex = 0;
        score = 0;
        total = 0;

        if (!currentCategory.queue) {
            currentCategory.queue = [...currentCategory.items].sort(() => Math.random() - 0.5);
        }

        showWord();
    }

    function showWord() {
        if (currentItemIndex >= currentCategory.queue.length) {
            showResult();
            return;
        }

        const item = currentCategory.queue[currentItemIndex];
        const otherItems = currentCategory.items.filter(i => i.word !== item.word);
        const wrongOptions = [...otherItems].sort(() => Math.random() - 0.5).slice(0, 3);
        const allOptions = [item, ...wrongOptions].sort(() => Math.random() - 0.5);

        const progress = `${currentItemIndex + 1}/${currentCategory.queue.length}`;

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #B0E0E6 0%, #87CEEB 100%);">
                <div class="learn-header">
                    <div class="lesson-title">${currentCategory.icon} ${currentCategory.name}</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="App.showScene('menu')" style="background:rgba(255,255,255,0.3);border:none;color:white;font-size:12px;padding:5px 10px;border-radius:14px;font-weight:bold;cursor:pointer;pointer-events:auto;">🏠 回首页</button>
                        <div class="lesson-progress">${progress}</div>
                    </div>
                </div>

                <div style="padding: 0 20px;">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(currentItemIndex / currentCategory.queue.length) * 100}%;"></div>
                    </div>
                </div>

                <!-- 悟空陪伴 -->
                <div style="position: absolute; top: 80px; right: 5%; width: 90px; height: 130px; z-index: 5;">
                    ${Characters.wukong({ expression: 'happy' })}
                </div>

                <div class="lesson-content">
                    <div class="english-card" style="cursor: pointer;" id="english-card">
                        <div class="question-prompt">点图片听发音👆</div>
                        <div class="english-illustration" id="english-illus">${item.emoji}</div>
                        <button class="speak-btn" data-speak="${item.word}" style="animation: pulse-speak 2s ease-in-out infinite;">
                            <span>🔊</span> Listen & Repeat
                        </button>
                    </div>

                    <!-- 选项 -->
                    <div class="answer-grid">
                        ${allOptions.map((opt) => `
                            <button class="answer-btn" data-correct="${opt.word === item.word}">
                                <div>
                                    <div style="font-size: 26px; color: #4A90E2; font-weight: bold;">${opt.word}</div>
                                    <div style="font-size: 12px; color: #888; margin-top: 4px;">${opt.phonetic}</div>
                                    <div style="font-size: 14px; color: #666; margin-top: 2px;">${opt.chinese}</div>
                                </div>
                            </button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', () => handleAnswer(btn, item));
        });

        // 卡片点击朗读英文单词（直接用户手势，iOS 友好）
        const englishCard = container.querySelector('#english-card');
        if (englishCard) {
            englishCard.addEventListener('click', (e) => {
                if (e.target.closest('.speak-btn') || e.target.closest('.answer-btn')) return;
                Audio.speakEnglish(item.word);
                Audio.playClick();
            });
        }

        container.querySelectorAll('[data-speak]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                Audio.speakEnglish(btn.dataset.speak);
                Audio.playClick();
            });
        });

        // 注：iOS Safari 中 setTimeout 中的 TTS 会因失去用户手势上下文而失败
        // 改为让用户主动点击卡片或按钮来触发朗读，保证每次朗读都在用户手势中
    }

    function handleAnswer(btn, item) {
        const isCorrect = btn.dataset.correct === 'true';
        total++;

        if (isCorrect) {
            score++;
            Storage.addCorrect();
            Storage.addScore(10);
            Audio.playCorrect();
            Audio.playWukongRoar();
            btn.classList.add('correct');

            const save = Storage.get('english');
            if (!save.masteredWords.includes(item.word)) {
                save.masteredWords.push(item.word);
                Storage.set('english', save);
            }

            collectRandomReward();
            showFeedback('🎉', () => {
                // 悟空欢呼（合成音效，iOS兼容）
                setTimeout(() => Audio.playCheerFanfare(), 600);
                currentItemIndex++;
                showWord();
            });
        } else {
            Storage.addWrong();
            Audio.playWrong();
            Audio.playMantra();
            btn.classList.add('wrong');

            setTimeout(() => {
                container.querySelectorAll('.answer-btn').forEach(b => {
                    if (b.dataset.correct === 'true') b.classList.add('correct');
                });
            }, 400);

            setTimeout(() => {
                Audio.playEncourageSound();
                currentItemIndex++;
                showWord();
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
        const save = Storage.get('english');

        if (accuracy >= 60) {
            const allCategories = GameData.english.categories;
            const nextIdx = allCategories.findIndex(c => c.id === currentCategory.id) + 1;
            if (nextIdx < allCategories.length) {
                const next = allCategories[nextIdx];
                if (!save.unlockedCategories.includes(next.id)) {
                    save.unlockedCategories.push(next.id);
                    Storage.set('english', save);
                    Storage.addCollected('pills');
                }
            }
        }

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #B0E0E6 0%, #87CEEB 100%);">
                <div class="learn-header">
                    <div class="lesson-title">${currentCategory.icon} Great Job!</div>
                </div>
                <div class="lesson-content" style="text-align: center; padding-top: 60px;">
                    <div style="font-size: 100px; margin-bottom: 16px;">${currentCategory.icon}</div>
                    <h2 style="color: #4A90E2; font-size: 32px; margin-bottom: 16px;">Wonderful!</h2>

                    <div class="star-container">
                        <div class="star ${stars >= 1 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 2 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 3 ? 'show' : ''}">⭐</div>
                    </div>

                    <div style="background: white; border-radius: 16px; padding: 16px; margin: 24px 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                        <div style="font-size: 18px; color: #666;">答对 <span style="color: #4A90E2; font-weight: bold; font-size: 24px;">${score}</span> / ${total} 题</div>
                        <div style="font-size: 16px; color: #888; margin-top: 8px;">正确率：${accuracy}%</div>
                        <div style="font-size: 16px; color: #FF8C00; margin-top: 8px;">+${score * 10} 仙桃 🍑</div>
                    </div>

                    ${accuracy >= 60 ? `
                        <div style="background: linear-gradient(135deg, #4FACFE, #00F2FE); color: white; padding: 12px 16px; border-radius: 12px; margin: 16px; font-size: 16px;">
                            🎁 New level unlocked!
                        </div>
                    ` : `
                        <div style="background: #FFE4B5; padding: 12px 16px; border-radius: 12px; margin: 16px; font-size: 16px; color: #8B4513;">
                            💪 Try again! You can do it!
                        </div>
                    `}

                    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 24px;">
                        <button class="modal-btn" onclick="App.showScene('english')" style="background: linear-gradient(135deg, #FF6B6B, #FF8E53);">返回</button>
                        <button class="modal-btn" onclick="EnglishScene.restart()" style="background: linear-gradient(135deg, #4FACFE, #00F2FE);">Play Again</button>
                    </div>
                </div>
            </div>
        `;

        Audio.playReward();
    }

    function restart() {
        if (currentCategory) {
            currentCategory.queue = [...currentCategory.items].sort(() => Math.random() - 0.5);
        }
        currentItemIndex = 0;
        score = 0;
        total = 0;
        showWord();
    }

    function collectRandomReward() {
        const rewards = GameData.rewards.items;
        if (Math.random() < 0.25) {
            const unrewarded = rewards.filter(r => !Storage.hasCollected(r.id));
            if (unrewarded.length > 0) {
                const item = unrewarded[Math.floor(Math.random() * unrewarded.length)];
                if (Storage.addCollected(item.id)) {
                    setTimeout(() => App.showReward(item), 1500);
                }
            }
        }
    }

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
