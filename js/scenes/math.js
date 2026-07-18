// ==================== 数学学习场景 ====================

window.MathScene = (function() {
    let container = null;
    let currentQuestion = null;
    let questionIndex = 0;
    let totalQuestions = 10;
    let score = 0;
    let streak = 0;
    let bestStreak = 0;

    function render() {
        // 难度选择
        showDifficultySelect();
    }

    function showDifficultySelect() {
        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4B5 0%, #FFA500 100%);">
                <div class="learn-header">
                    <div class="lesson-title">🔢 算数学</div>
                    <div class="lesson-progress">选难度</div>
                </div>

                <div style="position: absolute; top: 80px; right: 10px; width: 100px; height: 140px; z-index: 10;">
                    ${Characters.wukong({ expression: 'proud' })}
                </div>
                <div style="position: absolute; top: 90px; right: 120px; max-width: 200px; background: white; border-radius: 16px; padding: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-size: 14px; z-index: 10;">
                    数一数，仙桃有几个？来跟老孙一起算！🍑
                </div>

                <div class="lesson-content" style="padding-top: 80px;">
                    <div style="display: flex; flex-direction: column; gap: 16px;">
                        <div class="diff-card" data-diff="easy" style="background: linear-gradient(135deg, #a8e063, #56ab2f); color: white; padding: 24px; border-radius: 20px; text-align: center; box-shadow: 0 6px 16px rgba(0,0,0,0.15); cursor: pointer;">
                            <div style="font-size: 50px;">🌱</div>
                            <div style="font-size: 24px; font-weight: bold; margin-top: 8px;">简单</div>
                            <div style="font-size: 14px; opacity: 0.9; margin-top: 4px;">5以内加减法</div>
                        </div>
                        <div class="diff-card" data-diff="medium" style="background: linear-gradient(135deg, #FFD700, #FF8C00); color: white; padding: 24px; border-radius: 20px; text-align: center; box-shadow: 0 6px 16px rgba(0,0,0,0.15); cursor: pointer;">
                            <div style="font-size: 50px;">⚡</div>
                            <div style="font-size: 24px; font-weight: bold; margin-top: 8px;">中等</div>
                            <div style="font-size: 14px; opacity: 0.9; margin-top: 4px;">10以内加减法</div>
                        </div>
                        <div class="diff-card" data-diff="hard" style="background: linear-gradient(135deg, #FF6B6B, #C41E3A); color: white; padding: 24px; border-radius: 20px; text-align: center; box-shadow: 0 6px 16px rgba(0,0,0,0.15); cursor: pointer;">
                            <div style="font-size: 50px;">🔥</div>
                            <div style="font-size: 24px; font-weight: bold; margin-top: 8px;">困难</div>
                            <div style="font-size: 14px; opacity: 0.9; margin-top: 4px;">15以内加减法</div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('.diff-card').forEach(card => {
            card.addEventListener('click', () => {
                Audio.playFlip();
                const diff = card.dataset.diff;
                startGame(diff);
            });
        });
    }

    function startGame(difficulty) {
        questionIndex = 0;
        score = 0;
        streak = 0;
        bestStreak = 0;
        totalQuestions = 10;
        showQuestion(difficulty);
    }

    function showQuestion(difficulty) {
        if (questionIndex >= totalQuestions) {
            showResult();
            return;
        }

        let q;
        if (difficulty === 'easy') {
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 1;
            const isAdd = Math.random() > 0.5;
            q = isAdd
                ? { a, b, op: '+', answer: a + b }
                : (a >= b ? { a, b, op: '-', answer: a - b } : { a: b, b: a, op: '-', answer: b - a });
        } else if (difficulty === 'medium') {
            q = Math.random() > 0.5 ? GameData.math.generateAddition() : GameData.math.generateSubtraction();
        } else {
            // hard: 15以内
            const isAdd = Math.random() > 0.5;
            if (isAdd) {
                const a = Math.floor(Math.random() * 8) + 3;
                const b = Math.floor(Math.random() * 8) + 3;
                q = { a, b, op: '+', answer: a + b };
            } else {
                const a = Math.floor(Math.random() * 8) + 7;
                const b = Math.floor(Math.random() * (a - 1)) + 1;
                q = { a, b, op: '-', answer: a - b };
            }
        }
        currentQuestion = q;

        // 生成4个选项
        let options = [q.answer];
        while (options.length < 4) {
            const wrong = q.answer + Math.floor(Math.random() * 5) - 2;
            if (wrong >= 0 && wrong !== q.answer && !options.includes(wrong)) {
                options.push(wrong);
            }
        }
        options = options.sort(() => Math.random() - 0.5);

        // 水果视觉
        const fruits = q.op === '+' ? ['🍑', '🍎', '🍇', '🍐', '🍊', '🍌', '🍓'] : ['🍑', '🍎', '🍇', '🍐'];
        const fruit1 = fruits[Math.floor(Math.random() * fruits.length)];
        const fruit2 = fruits[Math.floor(Math.random() * fruits.length)];

        const progress = `${questionIndex + 1}/${totalQuestions}`;

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4B5 0%, #FFA500 100%);">
                <div class="learn-header">
                    <div class="lesson-title">🔢 ${getDifficultyName(difficulty)}</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="App.showScene('menu')" style="background:rgba(255,255,255,0.3);border:none;color:white;font-size:12px;padding:5px 10px;border-radius:14px;font-weight:bold;cursor:pointer;pointer-events:auto;">🏠 回首页</button>
                        <div class="lesson-progress">${progress} ${streak >= 3 ? '🔥' : ''}</div>
                    </div>
                </div>

                <div style="padding: 0 20px;">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(questionIndex / totalQuestions) * 100}%;"></div>
                    </div>
                </div>

                <!-- 悟空陪伴 -->
                <div style="position: absolute; top: 70px; right: 5%; width: 90px; height: 130px; z-index: 5;">
                    ${Characters.wukong({ expression: 'happy' })}
                </div>

                <div class="lesson-content">
                    <div class="math-question">
                        <!-- 水果视觉 -->
                        <div style="display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 4px;">
                            <div class="fruit-row" style="margin: 0;">
                                ${Array(q.a).fill(0).map(() => `<span class="fruit-item">${fruit1}</span>`).join('')}
                            </div>
                            <span style="font-size: 36px; color: #4A90E2; font-weight: bold; margin: 0 8px;">${q.op}</span>
                            <div class="fruit-row" style="margin: 0;">
                                ${Array(q.b).fill(0).map(() => `<span class="fruit-item">${fruit2}</span>`).join('')}
                            </div>
                        </div>

                        <div class="math-expr">
                            <span class="num">${q.a}</span>
                            <span class="op">${q.op}</span>
                            <span class="num">${q.b}</span>
                            <span class="equal">=</span>
                            <span class="question-mark">?</span>
                        </div>

                        <div style="font-size: 16px; color: #888; margin-top: 8px;">一共有多少个？</div>
                    </div>

                    <!-- 数字选项 -->
                    <div class="answer-grid cols-4">
                        ${options.map(opt => `
                            <button class="answer-btn" data-answer="${opt}" style="font-size: 48px; font-weight: bold; color: #FF6B35; padding: 24px 12px;">${opt}</button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', () => handleAnswer(btn, q, difficulty));
        });
    }

    function handleAnswer(btn, q, difficulty) {
        const answer = parseInt(btn.dataset.answer);
        const isCorrect = answer === q.answer;
        questionIndex++;

        if (isCorrect) {
            score++;
            streak++;
            if (streak > bestStreak) bestStreak = streak;
            Storage.addCorrect();
            Storage.addScore(10);
            if (streak === 3) Storage.addScore(20);  // 连击奖励
            if (streak === 5) Storage.addScore(50);

            Audio.playCorrect();
            Audio.playCudgel();  // 答对：金箍棒挥舞
            btn.classList.add('correct');

            collectRandomReward();
            showFeedback(streak >= 3 ? '🔥' : '🎉', () => {
                // 连击5次：悟空连击语音
                if (streak === 5) {
                    setTimeout(() => Audio.speakWukongCombo(), 300);
                } else if (streak === 3) {
                    setTimeout(() => Audio.speakWukongCheer('math'), 400);
                }
                showQuestion(difficulty);
            });
        } else {
            streak = 0;
            Storage.addWrong();
            Audio.playWrong();
            Audio.playMantra();
            btn.classList.add('wrong');

            setTimeout(() => {
                container.querySelectorAll('.answer-btn').forEach(b => {
                    if (parseInt(b.dataset.answer) === q.answer) b.classList.add('correct');
                });
            }, 400);

            setTimeout(() => {
                Audio.speakWukongEncourage();
                showQuestion(difficulty);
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
        const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
        const stars = accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0;

        // 更新最佳连击
        const save = Storage.get('math');
        if (bestStreak > (save.bestStreak || 0)) {
            save.bestStreak = bestStreak;
            Storage.set('math', save);
        }

        if (accuracy >= 80) {
            Storage.addCollected('cudgel');
        }

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4B5 0%, #FFA500 100%);">
                <div class="learn-header">
                    <div class="lesson-title">🔢 数学完成！</div>
                </div>
                <div class="lesson-content" style="text-align: center; padding-top: 60px;">
                    <div style="font-size: 100px; margin-bottom: 16px;">🧮</div>
                    <h2 style="color: #FF6B35; font-size: 32px; margin-bottom: 16px;">了不起！</h2>

                    <div class="star-container">
                        <div class="star ${stars >= 1 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 2 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 3 ? 'show' : ''}">⭐</div>
                    </div>

                    <div style="background: white; border-radius: 16px; padding: 16px; margin: 24px 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                        <div style="font-size: 18px; color: #666;">答对 <span style="color: #FF6B35; font-weight: bold; font-size: 24px;">${score}</span> / ${totalQuestions} 题</div>
                        <div style="font-size: 16px; color: #888; margin-top: 8px;">正确率：${accuracy}%</div>
                        <div style="font-size: 16px; color: #FF8C00; margin-top: 8px;">最高连击：🔥 ${bestStreak}</div>
                        <div style="font-size: 16px; color: #FF8C00;">+${score * 10} 仙桃 🍑</div>
                    </div>

                    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 24px;">
                        <button class="modal-btn" onclick="App.showScene('math')" style="background: linear-gradient(135deg, #4FACFE, #00F2FE);">返回</button>
                        <button class="modal-btn" onclick="MathScene.restart()" style="background: linear-gradient(135deg, #FF6B6B, #FF8E53);">再玩一次</button>
                    </div>
                </div>
            </div>
        `;

        Audio.playReward();
    }

    function restart() {
        startGame('medium');
    }

    function getDifficultyName(d) {
        return d === 'easy' ? '简单' : d === 'medium' ? '中等' : '困难';
    }

    function collectRandomReward() {
        const rewards = GameData.rewards.items;
        if (Math.random() < 0.2) {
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
