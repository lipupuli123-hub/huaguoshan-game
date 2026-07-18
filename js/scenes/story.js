// ==================== 西游故事场景 ====================

window.StoryScene = (function() {
    let container = null;
    let currentStory = null;
    let currentScene = 0;

    function render() {
        showStoryList();
    }

    function showStoryList() {
        const stories = GameData.stories;

        container.innerHTML = `
            <div class="learn-scene" style="background: linear-gradient(to bottom, #FFE4B5 0%, #FF8C00 50%, #FF6B6B 100%);">
                <div class="learn-header">
                    <div class="lesson-title">📖 西游故事</div>
                    <div class="lesson-progress">听故事</div>
                </div>

                <div style="position: absolute; top: 80px; right: 10px; width: 100px; height: 140px; z-index: 10;">
                    ${Characters.wukong({ expression: 'proud' })}
                </div>
                <div style="position: absolute; top: 90px; right: 120px; max-width: 200px; background: white; border-radius: 16px; padding: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); font-size: 14px; z-index: 10;">
                    小朋友，跟老孙一起听西游记的故事吧！
                </div>

                <div class="lesson-content" style="padding-top: 80px;">
                    <div style="display: flex; flex-direction: column; gap: 14px;">
                        ${stories.map((story, i) => `
                            <div class="story-card" data-story="${story.id}" style="
                                background: white;
                                border-radius: 20px;
                                padding: 20px;
                                box-shadow: 0 6px 16px rgba(0,0,0,0.15);
                                cursor: pointer;
                                display: flex;
                                align-items: center;
                                gap: 16px;
                            ">
                                <div style="font-size: 60px;">${story.icon}</div>
                                <div style="flex: 1;">
                                    <div style="font-size: 20px; font-weight: bold; color: #8B0000;">${i + 1}. ${story.title}</div>
                                    <div style="font-size: 13px; color: #888; margin-top: 4px;">${story.scenes.length} 个场景</div>
                                </div>
                                <div style="font-size: 24px; color: #DAA520;">▶</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;

        container.querySelectorAll('.story-card').forEach(card => {
            card.addEventListener('click', () => {
                const sid = card.dataset.story;
                Audio.playFlip();
                startStory(sid);
            });
        });
    }

    function startStory(storyId) {
        currentStory = GameData.stories.find(s => s.id === storyId);
        currentScene = 0;
        showScene();
    }

    function showScene() {
        if (currentScene >= currentStory.scenes.length) {
            showStoryEnd();
            return;
        }

        const scene = currentStory.scenes[currentScene];
        const total = currentStory.scenes.length;

        // 角色立绘
        let characterHtml = '';
        let characterExpression = 'happy';
        if (scene.character === 'wukong') {
            characterExpression = 'proud';
            characterHtml = `<div style="position: absolute; bottom: 200px; left: 50%; transform: translateX(-50%); width: 150px; height: 200px; z-index: 5;">
                ${Characters.wukong({ expression: 'proud' })}
            </div>`;
        } else {
            // 旁白用悟空作为叙述者
            characterExpression = 'happy';
            characterHtml = `<div style="position: absolute; bottom: 200px; left: 50%; transform: translateX(-50%); width: 150px; height: 200px; z-index: 5;">
                ${Characters.wukong({ expression: 'happy' })}
            </div>`;
        }

        // 背景渐变
        const gradients = [
            'linear-gradient(to bottom, #FFE4B5 0%, #FFA500 100%)',
            'linear-gradient(to bottom, #87CEEB 0%, #4682B4 100%)',
            'linear-gradient(to bottom, #FFB6C1 0%, #FF6B6B 100%)',
            'linear-gradient(to bottom, #98FB98 0%, #228B22 100%)',
            'linear-gradient(to bottom, #DDA0DD 0%, #8B008B 100%)'
        ];
        const bg = gradients[currentScene % gradients.length];

        container.innerHTML = `
            <div class="story-scene" style="background: ${bg};">
                <!-- 花果山背景 -->
                <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; opacity: 0.3; z-index: 0;">
                    ${Characters.mountainBg()}
                </div>
                <div class="learn-header">
                    <div class="lesson-title">${currentStory.icon} ${currentStory.title}</div>
                    <div style="display:flex;align-items:center;gap:8px;">
                        <button onclick="App.showScene('menu')" style="background:rgba(255,255,255,0.3);border:none;color:white;font-size:12px;padding:5px 10px;border-radius:14px;font-weight:bold;cursor:pointer;pointer-events:auto;">🏠 回首页</button>
                        <div class="lesson-progress">${currentScene + 1}/${total}</div>
                    </div>
                </div>

                <div style="padding: 0 20px;">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${(currentScene / total) * 100}%;"></div>
                    </div>
                </div>

                ${characterHtml}

                <!-- 故事文本框 -->
                <div class="story-text-box" id="story-text-box">
                    <div class="story-text">${scene.text}</div>
                    <div style="margin-top: 12px; display: flex; justify-content: space-between; align-items: center;">
                        <button class="speak-btn" id="replay-btn" style="background: linear-gradient(135deg, #4FACFE, #00F2FE); font-size: 14px; padding: 6px 14px;">
                            <span>🔊</span> 再听一遍
                        </button>
                        <span style="font-size: 13px; color: #999;">点击下方继续 ▶</span>
                    </div>
                </div>

                <!-- 继续按钮 -->
                <div style="position: absolute; bottom: 20px; left: 50%; transform: translateX(-50%); z-index: 20;">
                    <button class="modal-btn" id="next-btn">
                        ${currentScene + 1 < total ? '继续 ▶' : '听完啦！'}
                    </button>
                </div>
            </div>
        `;

        // 朗读
        const speakText = scene.text.replace(/<[^>]*>/g, '');
        // 悟空说的用悟空语气，旁白也用悟空讲述
        setTimeout(() => {
            if (scene.character === 'wukong') {
                Audio.speakWukong(speakText, { prefix: false });
            } else {
                // 旁白用"俺老孙给你讲"开头
                Audio.speakWukong(speakText, { prefix: true });
            }
        }, 300);

        document.getElementById('replay-btn').onclick = (e) => {
            e.stopPropagation();
            if (scene.character === 'wukong') {
                Audio.speakWukong(speakText, { prefix: false });
            } else {
                Audio.speakWukong(speakText, { prefix: true });
            }
        };

        document.getElementById('next-btn').onclick = () => {
            Audio.playClick();
            currentScene++;
            if (currentScene >= total) {
                showStoryEnd();
            } else {
                showScene();
            }
        };
    }

    function showStoryEnd() {
        // 完成故事奖励
        const storyIdx = GameData.stories.findIndex(s => s.id === currentStory.id);
        Storage.addScore(30);

        if (storyIdx === 0) {
            Storage.addCollected('hair');
        }

        container.innerHTML = `
            <div class="story-scene" style="background: linear-gradient(to bottom, #FFD700 0%, #FF8C00 50%, #FF6B6B 100%);">
                <div class="learn-header">
                    <div class="lesson-title">${currentStory.icon} ${currentStory.title}</div>
                </div>

                <div style="position: absolute; top: 100px; left: 50%; transform: translateX(-50%); width: 150px; height: 200px; z-index: 5;">
                    ${Characters.wukong({ expression: 'proud' })}
                </div>

                <div class="story-text-box" style="top: 50%; transform: translateY(-50%); bottom: auto; text-align: center; background: rgba(255,255,255,0.95);">
                    <h2 style="color: #8B0000; font-size: 28px; margin-bottom: 16px;">📖 故事听完啦！</h2>
                    <div style="font-size: 18px; color: #666; line-height: 1.6;">
                        听完「${currentStory.title}」的故事，<br/>
                        你又学到了新的知识！
                    </div>
                    <div style="margin-top: 16px; font-size: 16px; color: #FF8C00;">+30 仙桃 🍑</div>
                    <div style="display: flex; gap: 12px; justify-content: center; margin-top: 20px;">
                        <button class="modal-btn" onclick="App.showScene('story')">听别的故事</button>
                        <button class="modal-btn" onclick="App.showScene('menu')" style="background: linear-gradient(135deg, #4FACFE, #00F2FE);">回主页</button>
                    </div>
                </div>
            </div>
        `;

        Audio.playReward();
    }

    function init(containerEl) {
        container = containerEl;
    }

    return { init, render };
})();
