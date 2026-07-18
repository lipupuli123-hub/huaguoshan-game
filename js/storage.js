// ==================== 存档管理 ====================
window.Storage = (function() {
    const KEY = 'huaguoshan_game_save_v1';

    const defaultSave = {
        score: 0,           // 总分（桃子）
        totalCorrect: 0,    // 答对总数
        totalQuestions: 0,  // 答题总数
        chinese: {
            unlockedCategories: ['fruit'],
            masteredChars: []  // 已掌握的字
        },
        english: {
            unlockedCategories: ['animals'],
            masteredWords: []
        },
        math: {
            bestStreak: 0
        },
        poetry: {
            unlockedPoems: ['1']
        },
        collected: [],     // 已收集的西游宝物
        achievements: [],  // 成就
        soundOn: true,
        lastPlayDate: null,
        totalDays: 1
    };

    let saveData = null;

    function load() {
        try {
            const raw = localStorage.getItem(KEY);
            if (raw) {
                saveData = JSON.parse(raw);
                // 合并默认值（处理新增字段）
                saveData = mergeDefaults(saveData, defaultSave);
            } else {
                saveData = JSON.parse(JSON.stringify(defaultSave));
            }
        } catch (e) {
            console.warn('存档加载失败，使用默认数据', e);
            saveData = JSON.parse(JSON.stringify(defaultSave));
        }
        return saveData;
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify(saveData));
        } catch (e) {
            console.warn('存档保存失败', e);
        }
    }

    function mergeDefaults(obj, defaults) {
        if (typeof defaults !== 'object' || defaults === null) return obj;
        if (typeof obj !== 'object' || obj === null) obj = {};

        for (const key in defaults) {
            if (typeof defaults[key] === 'object' && defaults[key] !== null && !Array.isArray(defaults[key])) {
                obj[key] = mergeDefaults(obj[key] || {}, defaults[key]);
            } else if (!(key in obj)) {
                obj[key] = Array.isArray(defaults[key]) ? [...defaults[key]] : defaults[key];
            }
        }
        return obj;
    }

    function get(key) {
        if (!saveData) load();
        return key ? saveData[key] : saveData;
    }

    function set(key, value) {
        if (!saveData) load();
        saveData[key] = value;
        save();
    }

    function addScore(n) {
        if (!saveData) load();
        saveData.score = Math.max(0, saveData.score + n);
        save();
        return saveData.score;
    }

    function addCorrect() {
        if (!saveData) load();
        saveData.totalCorrect = (saveData.totalCorrect || 0) + 1;
        saveData.totalQuestions = (saveData.totalQuestions || 0) + 1;
        save();
    }

    function addWrong() {
        if (!saveData) load();
        saveData.totalQuestions = (saveData.totalQuestions || 0) + 1;
        save();
    }

    function addCollected(itemId) {
        if (!saveData) load();
        if (!saveData.collected.includes(itemId)) {
            saveData.collected.push(itemId);
            save();
            return true;
        }
        return false;
    }

    function hasCollected(itemId) {
        if (!saveData) load();
        return saveData.collected.includes(itemId);
    }

    function addAchievement(id) {
        if (!saveData) load();
        if (!saveData.achievements.includes(id)) {
            saveData.achievements.push(id);
            save();
            return true;
        }
        return false;
    }

    function reset() {
        saveData = JSON.parse(JSON.stringify(defaultSave));
        save();
    }

    return {
        load, save, get, set,
        addScore, addCorrect, addWrong,
        addCollected, hasCollected, addAchievement,
        reset
    };
})();
