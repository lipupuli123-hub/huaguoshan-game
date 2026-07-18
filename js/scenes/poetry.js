// ==================== 唐诗学习场景 ====================

window.PoetryScene = (function() {
    let container = null;
    let currentPoem = null;
    let currentLine = 0;
    let totalScore = 0;

    function render() {
        showPoemList();
    }

    function showPoemList() {
        const poems = GameData.poetry;
        const save = Storage.get('poetry') || { unlockedPoems: ['1'] };

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFF8DC 0%, #DEB887 100%);">
                <div class="learn-header">
                    <div class="lesson-title">📜 读唐诗</div>
                    <div class="lesson-progress">选一首诗</div>
                </div>

                <div style="position: absolute; top: 80px; right: 10px; width: 100px; height: 140px; z-index: 10;">
                    ${Characters.wukong({ expression: 'happy' })}
                </div>
                <div style="position: absolute; top: 90px; right: 120px; max-width: 200px; background: white; border-radius: 16px; padding: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-size: 14px; z-index: 10;">
                    唐诗三百首，跟着老孙读起来~📖
                </div>

                <div class="lesson-content" style="padding-top: 80px;">
                    <div style="display: grid; grid-template-columns: 1fr; gap: 12px;">
                        ${poems.map(poem => {
                            const unlocked = save.unlockedPoems.includes(poem.id);
                            return `
                                <div class="poem-card-item" data-poem="${poem.id}" style="
                                    background: white;
                                    border-radius: 16px;
                                    padding: 16px;
                                    display: flex;
                                    align-items: center;
                                    gap: 12px;
                                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                                    cursor: ${unlocked ? 'pointer' : 'not-allowed'};
                                    opacity: ${unlocked ? 1 : 0.5};
                                    position: relative;
                                ">
                                    <div style="font-size: 50px;">${poem.icon}</div>
                                    <div style="flex: 1;">
                                        <div style="font-size: 22px; font-weight: bold; color: #8B0000;">${poem.title}</div>
                                        <div style="font-size: 14px; color: #666; margin-top: 4px;">${poem.author}</div>
                                    </div>
                                    ${!unlocked ? '<div style="font-size: 24px;">🔒</div>' : '<div style="font-size: 24px; color: #DAA520;">▶</div>'}
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('.poem-card-item').forEach(card => {
            const pid = card.dataset.poem;
            const unlocked = save.unlockedPoems.includes(pid);
            if (unlocked) {
                card.addEventListener('click', () => {
                    Audio.playFlip();
                    startPoem(pid);
                });
            } else {
                card.addEventListener('click', () => App.showToast('先读完前面的诗哦~'));
            }
        });
    }

    function startPoem(poemId) {
        currentPoem = GameData.poetry.find(p => p.id === poemId);
        currentLine = 0;
        totalScore = 0;
        showPoem();
    }

    function showPoem() {
        // 先展示整首诗
        const poem = currentPoem;
        const linesHtml = poem.lines.map((line, i) => `
            <div class="poem-line" style="animation: charPop 0.5s ease-out ${i * 0.2}s both;">${line.text}</div>
        `).join('');

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFF8DC 0%, #DEB887 100%);">
                <div class="learn-header">
                    <div class="lesson-title">${poem.icon} ${poem.title}</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="App.showScene('menu')" style="background:rgba(255,255,255,0.3);border:none;color:white;font-size:12px;padding:5px 10px;border-radius:14px;font-weight:bold;cursor:pointer;pointer-events:auto;">🏠 回首页</button>
                        <div class="lesson-progress">${poem.author}</div>
                    </div>
                </div>

                <div style="position: absolute; top: 80px; right: 10px; width: 100px; height: 140px; z-index: 5;">
                    ${Characters.wukong({ expression: 'thinking' })}
                </div>

                <div class="lesson-content">
                    <div class="poem-card">
                        <div class="poem-title">${poem.title}</div>
                        <div class="poem-author">${poem.author}</div>
                        ${linesHtml}
                    </div>

                    <div style="background: rgba(255,255,255,0.9); border-radius: 12px; padding: 12px; margin: 16px 0; font-size: 14px; color: #666; line-height: 1.6;">
                        <div style="font-weight: bold; color: #8B4513; margin-bottom: 4px;">💡 意思：</div>
                        ${poem.meaning}
                        <div style="margin-top: 8px; color: #E74C3C;">${poem.tip}</div>
                    </div>

                    <div style="display: flex; gap: 12px; justify-content: center; margin: 20px 0;">
                        <button class="speak-btn" data-speak="${poem.title}">
                            <span>🔊</span> 读题目
                        </button>
                        <button class="speak-btn" data-speak="${poem.lines.map(l => l.text).join('')}" style="background: linear-gradient(135deg, #4FACFE, #00F2FE);">
                            <span>🔊</span> 朗读全诗
                        </button>
                    </div>

                    <div style="text-align: center; margin-top: 20px;">
                        <button class="modal-btn" id="start-fill">开始填空 ✏️</button>
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('[data-speak]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                // 唐诗用悟空语气朗读
                Audio.speakWukong(btn.dataset.speak, { prefix: false });
                Audio.playClick();
            });
        });

        document.getElementById('start-fill').onclick = () => {
            Audio.playClick();
            Audio.speakWukong('好！跟老孙一起背诗！', { prefix: false });
            startFillBlanks();
        };

        // 自动朗读一次（悟空语气）
        setTimeout(() => Audio.speakWukong(poem.lines.map(l => l.text).join(''), { prefix: false }), 500);
    }

    function startFillBlanks() {
        const poem = currentPoem;
        currentLine = 0;

        // 为每行选择1-2个关键字作为填空
        const linesWithBlanks = poem.lines.map((line, lineIdx) => {
            const chars = line.text.replace(/[，。、？！,.\?!]/g, '').split('');
            // 选 1-2 个字作空
            const blankCount = chars.length >= 5 ? 2 : 1;
            const blankPositions = [];
            while (blankPositions.length < blankCount && blankPositions.length < chars.length) {
                const pos = Math.floor(Math.random() * chars.length);
                if (!blankPositions.includes(pos)) blankPositions.push(pos);
            }
            blankPositions.sort((a, b) => a - b);

            return {
                lineIdx,
                text: line.text,
                full: line.full,
                chars: chars,
                blanks: blankPositions,
                answered: 0
            };
        });

        currentPoem.fillData = linesWithBlanks;
        showFillQuestion();
    }

    function showFillQuestion() {
        const poem = currentPoem;
        if (currentLine >= poem.fillData.length) {
            showResult();
            return;
        }

        const lineData = poem.fillData[currentLine];

        // 构造显示 - 已答的填充，未答的显示空
        const displayHtml = lineData.chars.map((c, i) => {
            if (i < lineData.answered && lineData.filledChars && lineData.filledChars[i]) {
                return `<span style="color: #E74C3C; font-weight: bold; animation: fillIn 0.4s;">${lineData.filledChars[i]}</span>`;
            } else if (lineData.blanks.includes(i)) {
                return `<span class="blank" data-pos="${i}">${c}</span>`;
            } else {
                return c;
            }
        }).join('');

        // 收集所有空缺的字
        const missingChars = lineData.blanks.map(i => lineData.chars[i]);
        // 加上干扰字
        const allChars = poem.lines.join('').replace(/[，。、？！,.\?!]/g, '').split('');
        const distractors = [...new Set(allChars)].filter(c => !missingChars.includes(c));
        const distractorSample = [...distractors].sort(() => Math.random() - 0.5).slice(0, 6 - missingChars.length);
        const options = [...missingChars, ...distractorSample].sort(() => Math.random() - 0.5);

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFF8DC 0%, #DEB887 100%);">
                <div class="learn-header">
                    <div class="lesson-title">✏️ 填空 (${currentLine + 1}/${poem.fillData.length})</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="App.showScene('menu')" style="background:rgba(255,255,255,0.3);border:none;color:white;font-size:12px;padding:5px 10px;border-radius:14px;font-weight:bold;cursor:pointer;pointer-events:auto;">🏠 回首页</button>
                        <div class="lesson-progress">${poem.title}</div>
                    </div>
                </div>

                <div style="padding: 0 20px;">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(currentLine / poem.fillData.length) * 100}%;"></div>
                    </div>
                </div>

                <div style="position: absolute; top: 100px; right: 5%; width: 100px; height: 140px; z-index: 5;">
                    ${Characters.wukong({ expression: 'thinking' })}
                </div>

                <div class="lesson-content">
                    <div class="question-card">
                        <div>
                            <div class="question-prompt">点击正确的字填到诗里</div>
                            <div class="poem-line" style="font-size: 28px; margin: 16px 0;">
                                ${displayHtml}
                            </div>
                            <button class="speak-btn" data-speak="${lineData.full}" style="margin-top: 8px;">
                                <span>🔊</span> 听一听
                            </button>
                        </div>
                    </div>

                    <div class="answer-grid cols-3" style="margin-top: 16px;">
                        ${options.map(c => `
                            <button class="answer-btn" data-char="${c}" style="font-size: 36px; font-family: 'KaiTi', serif; padding: 18px 8px;">${c}</button>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('[data-speak]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                Audio.speakWukong(btn.dataset.speak, { prefix: false });
            });
        });

        container.querySelectorAll('.answer-btn').forEach(btn => {
            btn.addEventListener('click', () => handleFillAnswer(btn, lineData));
        });

        setTimeout(() => Audio.speakWukong(lineData.full, { prefix: false }), 300);
    }

    function handleFillAnswer(btn, lineData) {
        const char = btn.dataset.char;
        const expectedChar = lineData.chars[lineData.blanks[lineData.answered]];

        if (char === expectedChar) {
            Audio.playCorrect();
            Audio.playPickPeach();  // 摘仙桃的音效
            btn.classList.add('correct');
            Storage.addCorrect();
            Storage.addScore(5);
            totalScore++;

            if (!lineData.filledChars) lineData.filledChars = [];
            lineData.filledChars[lineData.blanks[lineData.answered]] = char;
            lineData.answered++;

            setTimeout(() => {
                if (lineData.answered >= lineData.blanks.length) {
                    // 本行完成
                    collectRandomReward();
                    currentLine++;
                    setTimeout(() => showFillQuestion(), 800);
                } else {
                    // 继续本行
                    showFillQuestion();
                }
            }, 600);
        } else {
            Audio.playWrong();
            Audio.playMantra();
            btn.classList.add('wrong');
            Storage.addWrong();

            setTimeout(() => {
                btn.classList.remove('wrong');
            }, 600);
        }
    }

    function showResult() {
        // 解锁下一首
        const save = Storage.get('poetry');
        const allPoems = GameData.poetry;
        const idx = allPoems.findIndex(p => p.id === currentPoem.id);
        if (idx + 1 < allPoems.length) {
            const next = allPoems[idx + 1];
            if (!save.unlockedPoems.includes(next.id)) {
                save.unlockedPoems.push(next.id);
                Storage.set('poetry', save);
                Storage.addCollected('band');
            }
        }

        const stars = totalScore >= 8 ? 3 : totalScore >= 5 ? 2 : totalScore >= 2 ? 1 : 0;

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFF8DC 0%, #DEB887 100%);">
                <div class="learn-header">
                    <div class="lesson-title">📜 ${currentPoem.title}</div>
                </div>
                <div class="lesson-content" style="text-align: center; padding-top: 60px;">
                    <div style="font-size: 100px; margin-bottom: 16px;">${currentPoem.icon}</div>
                    <h2 style="color: #8B0000; font-size: 32px; margin-bottom: 16px;">会背啦！</h2>

                    <div class="star-container">
                        <div class="star ${stars >= 1 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 2 ? 'show' : ''}">⭐</div>
                        <div class="star ${stars >= 3 ? 'show' : ''}">⭐</div>
                    </div>

                    <div class="poem-card" style="margin: 20px auto; text-align: left;">
                        <div class="poem-title">${currentPoem.title}</div>
                        <div class="poem-author">${currentPoem.author}</div>
                        ${currentPoem.lines.map(l => `<div class="poem-line" style="font-size: 20px;">${l.text}</div>`).join('')}
                    </div>

                    <div style="background: white; border-radius: 16px; padding: 16px; margin: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
                        <div style="font-size: 16px; color: #666;">答对 <span style="color: #8B0000; font-weight: bold; font-size: 24px;">${totalScore}</span> 个字</div>
                        <div style="font-size: 16px; color: #FF8C00; margin-top: 8px;">+${totalScore * 5} 仙桃 🍑</div>
                    </div>

                    ${idx + 1 < allPoems.length ? `
                        <div style="background: linear-gradient(135deg, #FFD700, #FFA500); color: white; padding: 12px 16px; border-radius: 12px; margin: 16px; font-size: 16px;">
                            🎁 新诗解锁：${allPoems[idx + 1].title}
                        </div>
                    ` : `
                        <div style="background: linear-gradient(135deg, #FFD700, #FFA500); color: white; padding: 12px 16px; border-radius: 12px; margin: 16px; font-size: 16px;">
                            🎊 所有诗都学完啦！真厉害！
                        </div>
                    `}

                    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 24px;">
                        <button class="modal-btn" onclick="App.showScene('poetry')" style="background: linear-gradient(135deg, #4FACFE, #00F2FE);">返回</button>
                        <button class="modal-btn" onclick="PoetryScene.restart()" style="background: linear-gradient(135deg, #FF6B6B, #FF8E53);">再读一遍</button>
                    </div>
                </div>
            </div>
        `;

        Audio.playReward();
    }

    function restart() {
        if (currentPoem) startPoem(currentPoem.id);
    }

    function collectRandomReward() {
        const rewards = GameData.rewards.items;
        if (Math.random() < 0.2) {
            const unrewarded = rewards.filter(r => !Storage.hasCollected(r.id));
            if (unrewarded.length > 0) {
                const item = unrewarded[Math.floor(Math.random() * unrewarded.length)];
                if (Storage.addCollected(item.id)) {
                    setTimeout(() => App.showReward(item), 1000);
                }
            }
        }
    }

    function init(containerEl) {
        container = containerEl;
    }

    return { init, render, restart };
})();
