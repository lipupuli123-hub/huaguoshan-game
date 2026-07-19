// ==================== 增强音效系统 v4.0 ====================
// 花果山·水帘洞 沉浸式音频体验
// - 多层BGM（旋律+打击乐+低音+古筝泛音）
// - 环境氛围音（瀑布/鸟鸣/风声/滴水）
// - TTS后回声尾音模拟"水帘洞混响"
// - 50+悟空语音库（按场景分类）
// - 悟空登场招牌BGM + 猴王战吼
// - 共振峰滤波模拟灵长类声道
// - FM合成 + 噪声混合实现逼真猴叫
// - Python辅助合成WAV素材（见tools/synthesize_audio.py）

window.Audio = (function() {
    let audioCtx = null;
    let enabled = true;
    let ctxReady = false;
    let bgmPlaying = false;
    let bgmTimers = [];
    let ambientPlaying = false;
    let ambientTimers = [];
    let echoTimeout = null;
    let voiceSynth = null; // speechSynthesis 引用

    // ==================== 核心引擎 ====================

    function init() {
        try {
            const Ctx = window.AudioContext || window.webkitAudioContext;
            if (Ctx) {
                audioCtx = new Ctx();
                // 监听 AudioContext 状态变化
                audioCtx.addEventListener('statechange', () => {
                    ctxReady = (audioCtx.state === 'running');
                    console.log('[音频] AudioContext 状态:', audioCtx.state);
                });
                ctxReady = (audioCtx.state === 'running');
            }
        } catch (e) {
            console.warn('音频初始化失败', e);
        }
        enabled = Storage.get('soundOn') !== false;
    }

    /**
     * 音频解锁 - 必须在用户手势（点击/触摸）中调用
     * 解决浏览器自动播放策略：AudioContext 和 speechSynthesis 都需要用户手势
     * @returns {Promise<boolean>} 是否解锁成功
     */
    async function unlock() {
        if (!audioCtx) {
            try {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (Ctx) audioCtx = new Ctx();
            } catch (e) {
                console.warn('[音频] 创建 AudioContext 失败', e);
                return false;
            }
        }

        let success = true;

        // 1. 恢复 AudioContext
        if (audioCtx.state === 'suspended') {
            try {
                await audioCtx.resume();
                console.log('[音频] AudioContext 已恢复:', audioCtx.state);
            } catch (e) {
                console.warn('[音频] AudioContext resume 失败', e);
                success = false;
            }
        }

        ctxReady = (audioCtx.state === 'running');

        // 2. 播一个极短的无声buffer来完全解锁音频
        if (audioCtx.state === 'running') {
            try {
                const buf = audioCtx.createBuffer(1, 1, audioCtx.sampleRate);
                const src = audioCtx.createBufferSource();
                src.buffer = buf;
                src.connect(audioCtx.destination);
                src.start(0);
                src.stop(audioCtx.currentTime + 0.001);
                console.log('[音频] 无声解锁音已播放');
            } catch (e) {
                console.warn('[音频] 无声解锁失败', e);
            }
        }

        // 3. 解锁 speechSynthesis（移动端 Safari/Chrome 需要用户手势 + 可听到的声音）
        if ('speechSynthesis' in window) {
            try {
                voiceSynth = window.speechSynthesis;
                // 先加载 voices
                loadVoices();
                if (!voicesLoaded) {
                    // voices 未加载，强制获取
                    availableVoices = voiceSynth.getVoices();
                    voicesLoaded = availableVoices.length > 0;
                }

                // 播放一个短促可听到的声音来真正初始化语音引擎
                // volume=0 在 iOS 上通常无效，需要 > 0
                const unlockUtt = new SpeechSynthesisUtterance('嗯');
                unlockUtt.volume = 0.01;
                unlockUtt.rate = 1.5;
                unlockUtt.pitch = 1.0;
                voiceSynth.speak(unlockUtt);
                console.log('[音频] speechSynthesis 已解锁 (voices=' + availableVoices.length + ')');
            } catch (e) {
                console.warn('[音频] speechSynthesis 解锁失败', e);
            }
        }

        return success;
    }

    function ensureCtx() {
        if (!audioCtx) {
            try {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (Ctx) {
                    audioCtx = new Ctx();
                    audioCtx.addEventListener('statechange', () => {
                        ctxReady = (audioCtx.state === 'running');
                    });
                    ctxReady = (audioCtx.state === 'running');
                }
            } catch (e) {
                return null;
            }
        }
        // 尝试恢复（移动端可能需要用户手势，此调用可能被浏览器忽略）
        if (audioCtx.state === 'suspended') {
            audioCtx.resume().then(() => {
                ctxReady = (audioCtx.state === 'running');
                console.log('[音频] ensureCtx 恢复:', audioCtx.state);
            }).catch(() => {});
        }
        ctxReady = (audioCtx.state === 'running');
        return audioCtx;
    }

    // ==================== 基础音色引擎 ====================

    /** 单音 */
    function playTone(freq, duration, type, volume, delay, detune) {
        if (!enabled) return;
        const ctx = ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + (delay || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, t);
        if (detune) osc.detune.setValueAtTime(detune, t);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume || 0.3, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.05);
    }

    /** 滑音 */
    function playSlide(fromFreq, toFreq, duration, type, volume, delay) {
        if (!enabled) return;
        const ctx = ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + (delay || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(fromFreq, t);
        osc.frequency.exponentialRampToValueAtTime(toFreq, t + duration);
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume || 0.2, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.05);
    }

    /** 噪音（用于风声/瀑布等环境音） */
    function playNoise(duration, volume, filterFreq, filterQ, delay) {
        if (!enabled) return;
        const ctx = ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + (delay || 0);
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(filterFreq || 1000, t);
        filter.Q.setValueAtTime(filterQ || 1, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume || 0.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(t);
        source.stop(t + duration + 0.05);
    }

    /** 噪声滑音（风声） */
    function playNoiseSlide(duration, volume, fromFreq, toFreq, delay) {
        if (!enabled) return;
        const ctx = ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + (delay || 0);
        const bufferSize = ctx.sampleRate * duration;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(fromFreq || 200, t);
        filter.frequency.exponentialRampToValueAtTime(toFreq || 2000, t + duration);
        filter.Q.setValueAtTime(3, t);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume || 0.1, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        source.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        source.start(t);
        source.stop(t + duration + 0.05);
    }

    /** 混响尾音（模拟水帘洞回声） */
    function playReverbTail(baseFreq, duration, volume, delay) {
        if (!enabled) return;
        const t = (ensureCtx() || {}).currentTime;
        if (!t && t !== 0) return;
        const startT = t + (delay || 0);
        // 多层延迟回声
        for (let i = 1; i <= 5; i++) {
            const echoDelay = i * 0.12;
            const echoVol = (volume || 0.08) * Math.pow(0.5, i);
            if (echoVol < 0.002) break;
            playTone(
                baseFreq * (1 - i * 0.03),
                duration * 0.6,
                'sine',
                echoVol,
                delay + echoDelay
            );
            // 高频回声（泛音）
            playTone(
                baseFreq * 2.1 * (1 - i * 0.02),
                duration * 0.4,
                'triangle',
                echoVol * 0.5,
                delay + echoDelay + 0.03
            );
        }
        // 低频嗡鸣（洞穴感）
        playTone(baseFreq * 0.5, duration * 1.2, 'sine', (volume || 0.08) * 0.5, delay + 0.1);
    }

    // ==================== 进阶合成引擎 ====================

    /** 创建共振峰滤波器链（模拟灵长类声道） */
    function createFormantChain(ctx, formants, bandwidths) {
        const filters = [];
        let prevNode = null;

        for (let i = 0; i < formants.length; i++) {
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = formants[i];
            filter.Q.value = formants[i] / (bandwidths[i] || 200);

            if (prevNode) {
                prevNode.connect(filter);
            }
            filters.push(filter);
            prevNode = filter;
        }

        return {
            input: filters[0],
            output: filters[filters.length - 1],
            filters: filters
        };
    }

    /** 带共振峰的滑音 - 模拟动物叫声 */
    function playFormantSlide(fromFreq, toFreq, duration, formants, bandwidths, type, volume, delay) {
        if (!enabled) return;
        const ctx = ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + (delay || 0);

        // 主振荡器（FM风格 - 调制产生更丰富的谐波）
        const osc = ctx.createOscillator();
        const modOsc = ctx.createOscillator();
        const modGain = ctx.createGain();

        osc.type = type || 'sawtooth';
        modOsc.type = 'sine';
        modOsc.frequency.value = fromFreq * 1.5;
        modGain.gain.value = fromFreq * 0.3;

        modOsc.connect(modGain);
        modGain.connect(osc.frequency);

        // 频率滑动
        osc.frequency.setValueAtTime(fromFreq, t);
        osc.frequency.exponentialRampToValueAtTime(Math.max(toFreq, 20), t + duration);

        // 共振峰链
        const chain = createFormantChain(ctx, formants, bandwidths);

        // 增益包络
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(volume || 0.25, t + 0.005);
        gain.gain.setValueAtTime(volume || 0.25, t + duration * 0.6);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        // 连接: osc → formant chain → gain → destination
        osc.connect(chain.input);
        chain.output.connect(gain);
        gain.connect(ctx.destination);

        modOsc.start(t);
        modOsc.stop(t + duration + 0.05);
        osc.start(t);
        osc.stop(t + duration + 0.05);
    }

    /** 带噪声混合的复合音 - 模拟喉咙气声 */
    function playMixedSound(oscData, noiseData, duration, formants, bandwidths, delay) {
        if (!enabled) return;
        const ctx = ensureCtx();
        if (!ctx) return;
        const t = ctx.currentTime + (delay || 0);

        // 振荡器部分
        const chain = createFormantChain(ctx, formants, bandwidths);

        // 主振荡器
        const osc = ctx.createOscillator();
        osc.type = oscData.type || 'sawtooth';
        osc.frequency.setValueAtTime(oscData.freq || 300, t);
        if (oscData.freqEnd) {
            osc.frequency.exponentialRampToValueAtTime(oscData.freqEnd, t + duration);
        }
        if (oscData.vibrato) {
            osc.frequency.setValueAtTime(oscData.freq, t);
            // 添加颤音
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = oscData.vibrato || 8;
            lfoGain.gain.value = (oscData.freq || 300) * 0.06;
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start(t);
            lfo.stop(t + duration + 0.05);
        }

        // 噪声部分
        const noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
        const noiseData_arr = noiseBuf.getChannelData(0);
        for (let i = 0; i < noiseData_arr.length; i++) {
            noiseData_arr[i] = Math.random() * 2 - 1;
        }
        const noiseSrc = ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;

        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = noiseData.freq || 500;
        noiseFilter.Q.value = noiseData.q || 2;

        // 混音器
        const oscGain = ctx.createGain();
        const noiseGain = ctx.createGain();
        oscGain.gain.setValueAtTime(0, t);
        oscGain.gain.linearRampToValueAtTime(oscData.volume || 0.2, t + 0.005);
        oscGain.gain.exponentialRampToValueAtTime(0.001, t + duration);
        noiseGain.gain.setValueAtTime(0, t);
        noiseGain.gain.linearRampToValueAtTime(noiseData.volume || 0.08, t + 0.01);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        const mixer = ctx.createGain();
        mixer.gain.value = 1.0;

        osc.connect(chain.input);
        chain.output.connect(oscGain);
        oscGain.connect(mixer);

        noiseSrc.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(mixer);

        mixer.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + duration + 0.05);
        noiseSrc.start(t);
        noiseSrc.stop(t + duration + 0.05);
    }

    /** 快速啁啾 - 短促高频滑音（模拟猴叫） */
    function playChirp(fromFreq, toFreq, duration, volume, delay, formants) {
        if (!enabled) return;
        playFormantSlide(
            fromFreq, toFreq, duration,
            formants || [500, 1500, 3000, 5000],
            [200, 300, 500, 800],
            'sawtooth',
            volume || 0.15,
            delay || 0
        );
    }

    // ==================== 游戏音效 ====================

    /** 答对：中国风上行彩铃 */
    function playCorrect() {
        if (!enabled) return;
        // 五声音阶上行：C5 D5 E5 G5 A5 C6
        const notes = [523, 587, 659, 784, 880, 1047];
        notes.forEach((freq, i) => {
            playTone(freq, 0.18, 'sine', 0.25, i * 0.07);
            playTone(freq * 2, 0.18, 'triangle', 0.08, i * 0.07, 5);
        });
        // 尾音延音
        playTone(1047, 0.5, 'sine', 0.15, notes.length * 0.07);
    }

    /** 答错：低沉叹息 */
    function playWrong() {
        if (!enabled) return;
        playTone(200, 0.2, 'sawtooth', 0.15, 0);
        playTone(180, 0.35, 'sawtooth', 0.12, 0.18);
        playTone(140, 0.4, 'triangle', 0.1, 0.3);
    }

    /** 点击 */
    function playClick() {
        if (!enabled) return;
        playTone(880, 0.04, 'square', 0.08);
        playTone(1320, 0.04, 'sine', 0.06, 0.02);
    }

    /** 奖励：金色彩铃（仿编钟） */
    function playReward() {
        if (!enabled) return;
        // 仿编钟音色：明亮正弦+泛音
        const melody = [523, 659, 784, 1047, 1319, 1568];
        melody.forEach((freq, i) => {
            playTone(freq, 0.2, 'sine', 0.22, i * 0.08);
            playTone(freq * 3, 0.2, 'triangle', 0.06, i * 0.08, -3);
            playTone(freq * 5, 0.15, 'sine', 0.03, i * 0.08);
        });
    }

    /** 翻牌 */
    function playFlip() {
        if (!enabled) return;
        playTone(440, 0.05, 'sine', 0.12);
        playTone(587, 0.05, 'triangle', 0.1, 0.04);
        playTone(880, 0.06, 'sine', 0.08, 0.08);
    }

    /** 金箍棒挥舞（嗖—铛！） */
    function playCudgel() {
        if (!enabled) return;
        // 破空声
        playNoiseSlide(0.18, 0.15, 300, 2000, 0);
        playSlide(180, 800, 0.18, 'sawtooth', 0.2, 0);
        // 砸地
        playTone(60, 0.2, 'square', 0.35, 0.18);
        playTone(100, 0.25, 'sawtooth', 0.25, 0.22);
        playNoise(0.15, 0.2, 200, 5, 0.2);
        // 金属余音
        playTone(120, 0.8, 'sine', 0.1, 0.3);
        playTone(240, 0.6, 'triangle', 0.05, 0.3);
    }

    /** 跳跃 */
    function playJump() {
        if (!enabled) return;
        playSlide(220, 660, 0.15, 'sine', 0.15, 0);
        playSlide(440, 1320, 0.15, 'triangle', 0.08, 0.02);
    }

    /** 七十二变 */
    function playTransform() {
        if (!enabled) return;
        // 七彩音阶急速上行
        for (let i = 0; i < 12; i++) {
            playTone(200 + i * 80, 0.08, 'triangle', 0.18, i * 0.04);
            playTone(400 + i * 160, 0.08, 'sine', 0.1, i * 0.04 + 0.02);
        }
        // 闪烁星光
        for (let i = 0; i < 6; i++) {
            playTone(2000 + i * 200, 0.04, 'sine', 0.12, 0.6 + i * 0.1);
        }
    }

    // ==================== 孙悟空专属音效 v4.0 ====================
    // 使用共振峰滤波 + FM合成 + 噪声混合，模拟灵长类动物叫声

    /** 猴王战吼 —— 多层合成：主吼 + 高频尖叫 + 喉音 + 气声 */
    function playWukongRoar() {
        if (!enabled) return;

        // 第1层：主吼 (200Hz→600Hz 上行，厚实的吼叫)
        playFormantSlide(
            200, 550, 0.45,
            [350, 900, 2200, 3800],  // 猴类声道共振峰
            [180, 300, 450, 600],
            'sawtooth', 0.35, 0
        );

        // 第2层：高频泛音尖叫（增加野性）
        playFormantSlide(
            400, 1100, 0.4,
            [1200, 2800, 4500],
            [350, 500, 700],
            'square', 0.13, 0.04
        );

        // 第3层：喉音振动（低频隆隆感）
        playMixedSound(
            { freq: 120, freqEnd: 80, type: 'sawtooth', volume: 0.15, vibrato: 5 },
            { freq: 250, q: 3, volume: 0.06 },
            0.55,
            [200, 500, 1000],
            [120, 250, 400],
            0.05
        );

        // 第4层：尾声低沉吼叫
        playFormantSlide(
            180, 60, 0.5,
            [200, 600, 1500],
            [150, 300, 500],
            'sawtooth', 0.12, 0.2
        );

        // 回声尾音
        playReverbTail(250, 0.5, 0.06, 0.25);
    }

    /** 猴群叽喳 —— 快速连续的短促叫声 */
    function playMonkeyChatter() {
        if (!enabled) return;
        const chirps = [
            [500, 800, 0.07, 0.0],
            [650, 1000, 0.06, 0.12],
            [450, 750, 0.08, 0.22],
            [750, 1100, 0.05, 0.32],
            [550, 900, 0.07, 0.4],
            [700, 1050, 0.06, 0.5],
            [500, 850, 0.07, 0.6],
            [600, 950, 0.06, 0.7],
            [450, 800, 0.07, 0.82],
            [700, 1150, 0.06, 0.9]
        ];
        chirps.forEach(([f0, f1, dur, delay]) => {
            playChirp(f0, f1, dur, 0.12, delay);
        });
    }

    /** 紧箍咒（嗡嘛呢叭咪吽） —— 保持但增强低频 */
    function playMantra() {
        if (!enabled) return;
        const mantra = [196, 220, 247, 262, 294, 262, 247, 220];
        mantra.forEach((freq, i) => {
            playTone(freq, 0.2, 'sine', 0.18, i * 0.12);
            playTone(freq * 1.5, 0.2, 'triangle', 0.08, i * 0.12);
        });
        // 低频嗡鸣增强
        playTone(55, 2.0, 'sine', 0.15);
        playTone(82, 2.0, 'sine', 0.08);
        playTone(110, 2.0, 'triangle', 0.06);
        // 回声
        playReverbTail(200, 1.0, 0.04, 0.5);
    }

    /** 筋斗云飞天 —— 增强版 */
    function playSomersault() {
        if (!enabled) return;
        // 蓄力：低频嗡鸣
        playTone(60, 0.3, 'sine', 0.15, 0);
        playTone(90, 0.28, 'triangle', 0.1, 0.03);
        // 发射：呼啸上行 + 噪声
        playNoiseSlide(0.5, 0.2, 100, 3000, 0.2);
        playFormantSlide(150, 1800, 0.45,
            [300, 800, 2000],
            [200, 400, 600],
            'sine', 0.25, 0.2);
        playSlide(300, 3000, 0.5, 'triangle', 0.12, 0.23);
        // 音爆
        playTone(200, 0.15, 'sawtooth', 0.2, 0.6);
        playNoise(0.15, 0.15, 2000, 1, 0.6);
        // 远去（多普勒效应）
        playSlide(2000, 300, 0.8, 'sine', 0.08, 0.75);
        playSlide(1000, 200, 0.7, 'triangle', 0.05, 0.8);
    }

    /** 摘仙桃（叮咚——水花回声） */
    function playPickPeach() {
        if (!enabled) return;
        // 清脆摘取声
        playTone(660, 0.06, 'sine', 0.2);
        playTone(1320, 0.05, 'sine', 0.14, 0.02);
        playTone(880, 0.1, 'triangle', 0.15, 0.05);
        // 落入水中
        playTone(440, 0.35, 'sine', 0.08, 0.12);
        playReverbTail(500, 0.25, 0.04, 0.08);
        // 水滴飞溅
        playNoise(0.08, 0.06, 3000, 3, 0.12);
    }

    /** 悟空登场BGM片段（仿86版云锣开场） */
    function playEntranceFanfare() {
        if (!enabled) return;
        // "噔噔噔噔——" 仿云锣 + 编钟混合
        const fanfare = [
            { n: 784, d: 0.12 }, { n: 784, d: 0.08 }, { n: 0, d: 0.04 },
            { n: 784, d: 0.12 }, { n: 784, d: 0.08 }, { n: 0, d: 0.04 },
            { n: 784, d: 0.12 }, { n: 988, d: 0.1 }, { n: 659, d: 0.1 },
            { n: 784, d: 0.2 }, { n: 0, d: 0.08 },
            { n: 1047, d: 0.25 }, { n: 0, d: 0.05 },
            { n: 1319, d: 0.3 }
        ];
        let time = 0;
        fanfare.forEach(({ n, d }) => {
            if (n > 0) {
                playTone(n, d * 1.2, 'sine', 0.18, time);
                playTone(n * 2, d, 'triangle', 0.06, time + 0.01);
                playTone(n * 3, d * 0.8, 'sine', 0.03, time + 0.02, 3);
            }
            time += d;
        });
        // 尾钹增强
        playNoise(0.35, 0.14, 4000, 2, time);
        playNoise(0.3, 0.1, 6000, 3, time + 0.05);
    }

    /** 欢呼音效 - 替代延迟TTS（iOS兼容） */
    function playCheerFanfare() {
        if (!enabled) return;
        // 欢快上行音阶 + 铃铛
        const notes = [523, 659, 784, 1047];
        notes.forEach((n, i) => {
            playTone(n, 0.15, 'sine', 0.12, i * 0.1);
            playTone(n * 2, 0.1, 'triangle', 0.05, i * 0.1 + 0.02);
        });
        playNoise(0.2, 0.08, 3000, 2, 0.4);
    }

    /** 鼓励音效 - 替代延迟TTS（iOS兼容） */
    function playEncourageSound() {
        if (!enabled) return;
        // 温柔的上升音
        playTone(392, 0.25, 'sine', 0.1, 0);
        playTone(523, 0.25, 'sine', 0.1, 0.25);
        playTone(659, 0.3, 'sine', 0.08, 0.5);
        playTone(523, 0.15, 'triangle', 0.04, 0.45);
    }

    // ==================== 环境氛围音 ====================

    /** 瀑布声（持续白噪声+低频调制） */
    function startWaterfall() {
        if (!enabled || !audioCtx) return;
        const ctx = audioCtx;

        function playCycle() {
            if (!ambientPlaying || !enabled) return;
            // 瀑布：宽带噪音
            playNoise(1.5, 0.08, 600, 0.5, 0);
            playNoise(1.5, 0.06, 300, 0.7, 0.02);
            // 低频隆隆
            playTone(60, 1.5, 'sawtooth', 0.04, 0);
            playTone(90, 1.5, 'triangle', 0.03, 0.05);
            const next = 800 + Math.random() * 400;
            ambientTimers.push(setTimeout(playCycle, next));
        }
        playCycle();
    }

    /** 鸟鸣 */
    function startBirds() {
        if (!enabled || !audioCtx) return;

        function chirp() {
            if (!ambientPlaying || !enabled) return;
            const base = 1200 + Math.random() * 2000;
            // 叽叽喳喳
            playSlide(base, base * 1.4, 0.08, 'sine', 0.06, 0);
            playSlide(base * 1.1, base * 1.5, 0.06, 'triangle', 0.04, 0.02);
            // 偶尔两三声
            if (Math.random() > 0.5) {
                playSlide(base * 0.8, base * 1.2, 0.06, 'sine', 0.05, 0.1);
            }
            const next = 1500 + Math.random() * 4000;
            ambientTimers.push(setTimeout(chirp, next));
        }
        // 多点同时开始
        chirp();
        ambientTimers.push(setTimeout(chirp, 2000));
        ambientTimers.push(setTimeout(chirp, 3500));
    }

    /** 风声（竹林/山谷风） */
    function startWind() {
        if (!enabled || !audioCtx) return;

        function gust() {
            if (!ambientPlaying || !enabled) return;
            // 一阵风
            playNoiseSlide(0.8 + Math.random() * 1.2, 0.04, 200, 800, 0);
            playNoiseSlide(0.6 + Math.random(), 0.03, 300, 1200, 0.1);
            const next = 3000 + Math.random() * 8000;
            ambientTimers.push(setTimeout(gust, next));
        }
        gust();
    }

    /** 水帘洞滴水 */
    function startDrips() {
        if (!enabled || !audioCtx) return;

        function drip() {
            if (!ambientPlaying || !enabled) return;
            const freq = 600 + Math.random() * 800;
            // 水滴
            playTone(freq, 0.06, 'sine', 0.1, 0);
            playTone(freq * 1.5, 0.04, 'sine', 0.05, 0.01);
            // 回声
            playReverbTail(freq * 0.7, 0.15, 0.02, 0.08);
            const next = 2000 + Math.random() * 5000;
            ambientTimers.push(setTimeout(drip, next));
        }
        drip();
        ambientTimers.push(setTimeout(drip, 1500));
    }

    /** 启动所有环境音 */
    function startAmbient() {
        if (ambientPlaying || !enabled) return;
        ambientPlaying = true;
        startWaterfall();
        startBirds();
        startWind();
        startDrips();
    }

    /** 停止所有环境音 */
    function stopAmbient() {
        ambientPlaying = false;
        ambientTimers.forEach(t => clearTimeout(t));
        ambientTimers = [];
    }

    // ==================== 多层BGM ====================
    // 五声音阶：宫(1=C) 商(2=D) 角(3=E) 徵(5=G) 羽(6=A)

    function startBGM() {
        if (!enabled || bgmPlaying) return;
        bgmPlaying = true;
        startAmbient(); // BGM同时启动环境音

        // === 主旋律（仿古筝/琵琶） ===
        const melody = [
            // 段1：引子（西游记风格）
            { n: 0, d: 0.5 },
            { n: 523, d: 0.18 }, { n: 659, d: 0.12 }, { n: 784, d: 0.3 },
            { n: 0, d: 0.1 },
            { n: 784, d: 0.18 }, { n: 988, d: 0.12 }, { n: 1047, d: 0.4 },
            { n: 0, d: 0.15 },
            { n: 1047, d: 0.2 }, { n: 988, d: 0.15 }, { n: 784, d: 0.25 },
            { n: 0, d: 0.1 },
            { n: 659, d: 0.18 }, { n: 784, d: 0.12 }, { n: 523, d: 0.4 },
            { n: 0, d: 0.3 },
            // 段2：欢快
            { n: 523, d: 0.15 }, { n: 587, d: 0.1 }, { n: 659, d: 0.2 },
            { n: 784, d: 0.15 }, { n: 880, d: 0.1 }, { n: 988, d: 0.3 },
            { n: 0, d: 0.1 },
            { n: 880, d: 0.15 }, { n: 784, d: 0.1 }, { n: 659, d: 0.15 },
            { n: 587, d: 0.1 }, { n: 523, d: 0.25 },
            { n: 0, d: 0.1 },
            { n: 440, d: 0.2 }, { n: 523, d: 0.15 }, { n: 587, d: 0.2 },
            { n: 659, d: 0.4 }, { n: 0, d: 0.3 },
            // 段3：激昂上行
            { n: 659, d: 0.15 }, { n: 784, d: 0.1 }, { n: 880, d: 0.15 },
            { n: 988, d: 0.1 }, { n: 1047, d: 0.3 },
            { n: 0, d: 0.1 },
            { n: 988, d: 0.15 }, { n: 1047, d: 0.1 }, { n: 1175, d: 0.15 },
            { n: 1319, d: 0.45 }, { n: 0, d: 0.5 }
        ];

        // === 对位旋律（延迟半拍呼应） ===
        const counter = [
            { n: 0, d: 0.7 },
            { n: 330, d: 0.3 }, { n: 0, d: 0.15 }, { n: 392, d: 0.3 },
            { n: 0, d: 0.15 }, { n: 440, d: 0.3 }, { n: 0, d: 0.15 },
            { n: 392, d: 0.25 }, { n: 0, d: 0.2 }, { n: 330, d: 0.3 },
            { n: 0, d: 0.35 },
            { n: 262, d: 0.2 }, { n: 294, d: 0.15 }, { n: 330, d: 0.2 },
            { n: 392, d: 0.3 }, { n: 0, d: 0.15 },
            { n: 330, d: 0.25 }, { n: 294, d: 0.15 }, { n: 262, d: 0.3 },
            { n: 0, d: 0.4 },
            { n: 392, d: 0.2 }, { n: 440, d: 0.15 }, { n: 523, d: 0.25 },
            { n: 0, d: 0.15 }, { n: 440, d: 0.2 }, { n: 392, d: 0.2 },
            { n: 330, d: 0.5 }
        ];

        // === 低音（大鼓+大锣） ===
        const bass = [
            { n: 131, d: 0.5 }, { n: 131, d: 0.5 },
            { n: 165, d: 0.5 }, { n: 196, d: 0.5 },
            { n: 147, d: 0.5 }, { n: 131, d: 0.5 },
            { n: 110, d: 0.5 }, { n: 98, d: 0.5 },
            { n: 131, d: 0.5 }, { n: 131, d: 0.5 },
            { n: 147, d: 0.5 }, { n: 165, d: 0.5 },
            { n: 131, d: 0.5 }, { n: 110, d: 0.5 },
            { n: 98, d: 0.5 }, { n: 131, d: 0.5 }
        ];

        // === 打击乐（鼓+钹+木鱼） ===
        const percPattern = [
            { d: 0.25, drum: 1, cym: 0, block: 1 },
            { d: 0.25, drum: 0, cym: 0, block: 0 },
            { d: 0.25, drum: 0, cym: 0, block: 1 },
            { d: 0.25, drum: 1, cym: 0, block: 0 },
            { d: 0.25, drum: 0, cym: 0, block: 1 },
            { d: 0.25, drum: 1, cym: 1, block: 0 }, // 每两拍来一下钹
            { d: 0.25, drum: 0, cym: 0, block: 1 },
            { d: 0.25, drum: 1, cym: 0, block: 1 }
        ];

        let melIdx = 0, cntIdx = 0, bassIdx = 0, percIdx = 0;

        function tick() {
            if (!bgmPlaying) return;

            // 主旋律
            const m = melody[melIdx % melody.length];
            if (m.n > 0) {
                playTone(m.n, m.d * 0.85, 'sine', 0.06);
                playTone(m.n * 2, m.d * 0.7, 'triangle', 0.025, 0.01, 3);
                // 模拟古筝泛音
                playTone(m.n * 3, m.d * 0.5, 'sine', 0.015, 0.02);
            }
            melIdx++;

            // 对位旋律
            const c = counter[cntIdx % counter.length];
            if (c.n > 0) {
                playTone(c.n, c.d * 0.8, 'sine', 0.04);
                playTone(c.n * 1.5, c.d * 0.6, 'triangle', 0.02, 0.02);
            }
            cntIdx++;

            // 低音
            const b = bass[bassIdx % bass.length];
            if (b.n > 0) {
                playTone(b.n, b.d * 0.9, 'triangle', 0.05);
                playTone(b.n * 0.5, b.d * 0.7, 'sine', 0.03);
            }
            bassIdx++;

            // 打击乐
            const p = percPattern[percIdx % percPattern.length];
            if (p.drum) {
                // 鼓：低频短促
                playTone(80, 0.08, 'square', 0.2);
                playNoise(0.06, 0.08, 200, 5);
            }
            if (p.cym) {
                // 钹：高频噪音
                playNoise(0.15, 0.1, 5000, 2);
                playTone(3000, 0.1, 'sawtooth', 0.04);
            }
            if (p.block) {
                // 木鱼：清脆短音
                playTone(1200, 0.03, 'sine', 0.12);
                playTone(2400, 0.02, 'square', 0.06, 0.005);
            }
            percIdx++;

            // 下一拍（BPM≈120 → 0.125s/16分音符）
            bgmTimers.push(setTimeout(tick, m.d * 1000));
        }

        tick();
    }

    function stopBGM() {
        bgmPlaying = false;
        bgmTimers.forEach(t => clearTimeout(t));
        bgmTimers = [];
        stopAmbient();
    }

    // ==================== TTS + 回声系统 ====================

    let availableVoices = [];
    let voicesLoaded = false;

    /** 预加载语音列表 */
    function loadVoices() {
        if (!('speechSynthesis' in window)) return;
        availableVoices = window.speechSynthesis.getVoices();
        if (availableVoices.length > 0) {
            voicesLoaded = true;
            console.log('[TTS] 嗓音已加载:', availableVoices.length, '种');
            // 列出中文嗓音
            const zhVoices = availableVoices.filter(v => v.lang.startsWith('zh'));
            if (zhVoices.length > 0) {
                console.log('[TTS] 中文嗓音:', zhVoices.map(v => v.name + '(' + v.lang + ')').join(', '));
            }
        }
    }

    // 预注册 voices 加载事件
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        loadVoices();
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    }

    /** 估算中文文本朗读时长（毫秒） */
    function estimateDuration(text, rate) {
        // 中文大约每个字 250ms（正常语速），乘以 rate 调整
        const charCount = text.replace(/[^\u4e00-\u9fff]/g, '').length;
        return (charCount * 250) / (rate || 0.85);
    }

    /** 播放TTS后添加水帘洞回声尾音 */
    function scheduleEchoTail(text, rate) {
        if (!enabled) return;
        const duration = estimateDuration(text, rate);
        // 回声在语音结束后触发
        if (echoTimeout) clearTimeout(echoTimeout);
        echoTimeout = setTimeout(() => {
            playReverbTail(220, duration * 0.002, 0.06, 0);
            playReverbTail(330, duration * 0.0015, 0.04, 0.15);
            playReverbTail(180, duration * 0.001, 0.03, 0.3);
        }, duration + 200);
    }

    /** 选最佳嗓音 */
    function pickVoice(lang) {
        if (availableVoices.length === 0) return null;

        if (lang && lang.startsWith('zh')) {
            // 优先级：Ting-Ting > 其他中文女声 > 任意中文
            const ting = availableVoices.find(v =>
                v.lang.startsWith('zh') && v.name.toLowerCase().includes('ting')
            );
            if (ting) return ting;

            const female = availableVoices.find(v =>
                v.lang.startsWith('zh') && /female|女|mei|ya/i.test(v.name)
            );
            if (female) return female;

            return availableVoices.find(v => v.lang.startsWith('zh'));
        }

        if (lang && lang.startsWith('en')) {
            // 优先级：英文男声 > 任意英文
            const male = availableVoices.find(v =>
                v.lang.startsWith('en') && /male|男|daniel|tom/i.test(v.name)
            );
            if (male) return male;
            return availableVoices.find(v => v.lang.startsWith('en'));
        }

        return null;
    }

    /** 基础TTS - 必须在用户手势同步调用链中（iOS要求） */
    function speakRaw(text, lang, opts) {
        if (!enabled) return;
        if (!text || !text.trim()) return;

        try {
            if (!('speechSynthesis' in window)) {
                console.warn('[TTS] speechSynthesis 不可用');
                return;
            }

            const synth = window.speechSynthesis;

            // 创建话语
            const utt = new SpeechSynthesisUtterance(text);
            utt.lang = lang || 'zh-CN';
            utt.rate = (opts && opts.rate !== undefined) ? opts.rate : 0.85;
            utt.pitch = (opts && opts.pitch !== undefined) ? opts.pitch : 1.2;
            utt.volume = (opts && opts.volume !== undefined) ? opts.volume : 1.0;

            // 选嗓音
            const voice = pickVoice(lang);
            if (voice) {
                utt.voice = voice;
            }

            // 调试日志
            utt.onstart = () => console.log('[TTS] ▶ 朗读:', text.substring(0, 20));
            utt.onend = () => console.log('[TTS] ✓ 完成:', text.substring(0, 20));
            utt.onerror = (e) => {
                if (e.error !== 'canceled' && e.error !== 'interrupted') {
                    console.warn('[TTS] ✗ 错误:', e.error, '|', text.substring(0, 20));
                }
            };

            // 关键修复：speak() 必须在用户手势的同步调用链中！
            // iOS Safari 会检查并拒绝 setTimeout/Promise.then 中的非用户手势 speak()
            // 不使用 cancel（iOS 上 cancel 有 bug），让语音自然排队
            synth.speak(utt);
            console.log('[TTS] speak() 已调用:', text.substring(0, 15));
        } catch (e) {
            console.warn('[TTS] 朗读异常:', e);
        }
    }

    // ==================== 50+ 悟空语音库 ====================

    /** 打招呼（8种） */
    const GREETINGS = [
        '俺老孙来也！',
        '齐天大圣孙悟空在此！',
        '孩儿们，跟俺老孙长本领啦！',
        '嘿嘿，俺老孙教你！',
        '花果山的小朋友，俺老孙驾到！',
        '俺老孙五百年前大闹天宫，如今来教你认字！',
        '嘿嘿嘿，俺老孙最喜欢聪明的小朋友啦！',
        '齐天大圣驾到，还不快来学本领！'
    ];

    /** 表扬/答对欢呼（12种） */
    const CHEERS = [
        '好！俺老孙喜欢！',
        '妙哉！妙哉！',
        '哈哈哈！答对啦！',
        '孩儿们真聪明！',
        '不愧是花果山的猴子猴孙！',
        '俺老孙就说嘛！',
        '齐天大圣给你点个赞！',
        '好孩儿！真有你的！',
        '对啦对啦！比你八戒叔叔强！',
        '厉害厉害！俺老孙当年也就这样！',
        '嘿嘿！这题难不倒你！',
        '好！俺老孙的火眼金睛都看清楚了，答得漂亮！'
    ];

    /** 鼓励/答错时（8种） */
    const ENCOURAGE = [
        '再来一次！',
        '没关系，再来！',
        '猴儿们别灰心！',
        '俺老孙教你！',
        '想一想，再试试！',
        '错了不怕！俺老孙也犯过很多错！',
        '差一点点！再想想！',
        '俺老孙当年学七十二变也是练了好多遍呢！'
    ];

    /** 汉字场景专用（6种） */
    const CHINESE_LINES = [
        '这个字念什么？俺老孙考考你！',
        '汉字可有意思啦，俺老孙最喜欢写字！',
        '你看这个字，像不像俺老孙的金箍棒？',
        '花果山的石头上也刻着好多字呢！',
        '认识的字越多，本领就越大！',
        '这个字俺老孙五百年前就认识啦！'
    ];

    /** 英语场景专用（6种） */
    const ENGLISH_LINES = [
        '洋人的话也有趣，跟俺老孙学学看！',
        '俺老孙去西天取经的时候也学了番邦话！',
        '这个洋词俺老孙也会说！',
        '学会洋话，走遍天下都不怕！',
        '嘿，洋文也不难嘛！',
        '师父说学海无涯，洋文也得会！'
    ];

    /** 数学场景专用（6种） */
    const MATH_LINES = [
        '数一数，这有几个仙桃？',
        '算算术是俺老孙的拿手好戏！',
        '数清楚了！俺老孙的火眼金睛最准了！',
        '加加减减，就像俺老孙拔毫毛变分身！',
        '嘿嘿，这数字游戏有意思！',
        '会算数了才能分桃子吃！'
    ];

    /** 唐诗场景专用（6种） */
    const POETRY_LINES = [
        '俺老孙也会念诗，听好喽！',
        '唐诗最讲究韵律，俺老孙教你！',
        '师父最爱念诗，你学会了也念给他听！',
        '这首诗歌里藏着故事呢！',
        '读诗要摇头晃脑，有模有样！',
        '会背诗的小朋友最有文化啦！'
    ];

    /** 连击奖励专用（5种） */
    const COMBO_LINES = [
        '厉害！三连击！俺老孙服了！',
        '你这是要超过俺老孙的节奏啊！',
        '连对了！齐天大圣都没你厉害！',
        '好好好！俺要把金箍棒送给你！',
        '不得了啊不得了！小神童！'
    ];

    function _pick(arr) {
        return arr[Math.floor(Math.random() * arr.length)];
    }

    /** 悟空语气TTS */
    function speakWukong(text, opts) {
        if (!enabled) return;
        const prefix = opts && opts.prefix !== false ? '俺老孙说，' : '';
        const rate = (opts && opts.rate) || 0.78;
        const pitch = (opts && opts.pitch) || 0.88;
        const fullText = prefix + text;
        speakRaw(fullText, 'zh-CN', { rate, pitch, volume: 1.0 });
        scheduleEchoTail(fullText, rate);
    }

    function speakWukongGreeting() {
        const text = _pick(GREETINGS);
        speakWukong(text, { prefix: false });
        // 出场音效
        playEntranceFanfare();
        setTimeout(() => playWukongRoar(), 800);
    }

    function speakWukongCheer(scene) {
        let text;
        // 场景特定 + 通用混合
        if (scene === 'math' && Math.random() < 0.3) {
            text = _pick([...CHEERS, ...MATH_LINES]);
        } else if (scene === 'chinese' && Math.random() < 0.3) {
            text = _pick([...CHEERS, ...CHINESE_LINES]);
        } else {
            text = _pick(CHEERS);
        }
        speakWukong(text, { prefix: false });
    }

    function speakWukongEncourage(scene) {
        const text = _pick(ENCOURAGE);
        speakWukong(text, { prefix: false });
    }

    function speakWukongCombo() {
        const text = _pick(COMBO_LINES);
        speakWukong(text, { prefix: false });
    }

    /** 场景开场语 */
    function speakSceneIntro(scene) {
        let text;
        switch (scene) {
            case 'chinese': text = _pick(CHINESE_LINES); break;
            case 'english': text = _pick(ENGLISH_LINES); break;
            case 'math': text = _pick(MATH_LINES); break;
            case 'poetry': text = _pick(POETRY_LINES); break;
            default: text = _pick(GREETINGS);
        }
        speakWukong(text, { prefix: false });
    }

    /** 英文单词朗读 */
    function speakEnglish(text) {
        if (!enabled) return;
        speakRaw(text, 'en-US', { rate: 0.7, pitch: 1.0, volume: 1.0 });
    }

    /** 中文朗读（普通NPC/旁白） */
    function speakChinese(text) {
        if (!enabled) return;
        speakRaw(text, 'zh-CN', { rate: 0.85, pitch: 1.1, volume: 1.0 });
    }

    // ==================== 开关控制 ====================

    function setEnabled(on) {
        enabled = on;
        Storage.set('soundOn', on);
        if (!on) {
            stopBGM();
        } else {
            startBGM();
        }
    }

    function isEnabled() {
        return enabled;
    }

    // ==================== 公开API ====================

    return {
        // 生命周期
        init, unlock, setEnabled, isEnabled,

        // 游戏音效
        playCorrect, playWrong, playClick, playReward,
        playFlip, playCudgel, playJump, playTransform,

        // 悟空专属
        playWukongRoar, playMonkeyChatter, playMantra,
        playSomersault, playPickPeach, playEntranceFanfare,
        playCheerFanfare, playEncourageSound,

        // 环境音
        startAmbient, stopAmbient,

        // BGM
        startBGM, stopBGM,

        // 语音（TTS）
        speakRaw,
        speakWukong, speakWukongGreeting, speakWukongCheer,
        speakWukongEncourage, speakWukongCombo, speakSceneIntro,
        speakEnglish, speakChinese
    };
})();
