// ==================== 真实孙悟空卡通角色库 ====================
// 86版《西游记》孙悟空形象 + 师徒四人
// 使用AI生成的卡通版（凤翅紫金冠、虎皮裙、金箍棒）

window.Characters = (function() {

    const IMG_BASE = 'assets/characters/';
    const SCENE_BASE = 'assets/scenes/';

    // ============================================================
    // 角色图库（AI生成的86版西游记卡通形象）
    // ============================================================
    const IMAGES = {
        wukong: {
            stand:  'wukong-stand.png',   // 标准站姿（白底）
            wave:   'wukong-wave.png',    // 招手
            fight:  'wukong-fight.png',   // 战斗姿态
            cloud:  'wukong-cloud.png',   // 筋斗云飞行
            peach:  'wukong-peach.png'    // 吃仙桃
        },
        bajie:  { stand: 'bajie.png' },
        tangseng: { stand: 'tangseng.png' },
        shaseng:  { stand: 'shaseng.png' }
    };

    // 表情 -> 姿态映射（保持向后兼容）
    const EXPRESSION_TO_POSE = {
        happy:     'wave',     // 开心 = 招手
        proud:     'stand',    // 自豪 = 标准站姿
        thinking:  'stand',    // 思考 = 标准站姿
        fighting:  'fight',    // 战斗 = 战斗姿态
        angry:     'fight',    // 愤怒 = 战斗姿态
        surprised: 'cloud',    // 惊讶 = 飞云
        default:   'wave'
    };

    // ============================================================
    // 通用：生成角色图片HTML
    // ============================================================
    function renderImage(src, opts = {}) {
        const cls = 'character-img' + (opts.className ? ' ' + opts.className : '');
        const style = opts.style || '';
        const alt = opts.alt || '孙悟空';
        // 显式指定 width/height 让图片自适应容器
        const widthAttr = opts.width ? ` width="${opts.width}"` : '';
        const heightAttr = opts.height ? ` height="${opts.height}"` : '';
        return `<img src="${src}" alt="${alt}" class="${cls}"${widthAttr}${heightAttr} style="${style};object-fit:contain;display:block;">`;
    }

    // ============================================================
    // 主角：孙悟空
    // ============================================================
    function wukong(opts = {}) {
        const o = Object.assign({
            pose: null,           // 直接指定姿态
            expression: 'happy',  // 兼容旧API
            width: null,
            height: null,
            className: '',
            style: '',
            alt: '齐天大圣孙悟空'
        }, opts);

        // 决定用哪张图
        let pose = o.pose || EXPRESSION_TO_POSE[o.expression] || 'wave';
        if (!IMAGES.wukong[pose]) pose = 'wave';
        const src = IMG_BASE + IMAGES.wukong[pose];

        return renderImage(src, {
            className: 'wukong wukong-' + pose + ' ' + o.className,
            style: o.style,
            alt: o.alt,
            width: o.width,
            height: o.height
        });
    }

    // ============================================================
    // 猪八戒
    // ============================================================
    function bajie(opts = {}) {
        const o = Object.assign({
            expression: 'happy',
            width: null,
            height: null,
            className: '',
            style: '',
            alt: '猪八戒'
        }, opts);

        return renderImage(IMG_BASE + IMAGES.bajie.stand, {
            className: 'bajie ' + o.className,
            style: o.style,
            alt: o.alt,
            width: o.width,
            height: o.height
        });
    }

    // ============================================================
    // 唐僧
    // ============================================================
    function tangseng(opts = {}) {
        const o = Object.assign({
            expression: 'happy',
            width: null,
            height: null,
            className: '',
            style: '',
            alt: '唐僧'
        }, opts);

        return renderImage(IMG_BASE + IMAGES.tangseng.stand, {
            className: 'tangseng ' + o.className,
            style: o.style,
            alt: o.alt,
            width: o.width,
            height: o.height
        });
    }

    // ============================================================
    // 沙僧
    // ============================================================
    function shaseng(opts = {}) {
        const o = Object.assign({
            expression: 'happy',
            width: null,
            height: null,
            className: '',
            style: '',
            alt: '沙僧'
        }, opts);

        return renderImage(IMG_BASE + IMAGES.shaseng.stand, {
            className: 'shaseng ' + o.className,
            style: o.style,
            alt: o.alt,
            width: o.width,
            height: o.height
        });
    }

    // ============================================================
    // 通用角色渲染（用于故事场景）
    // ============================================================
    function render(name, opts) {
        switch (name) {
            case 'wukong':
            case '悟空':
                return wukong(opts);
            case 'bajie':
            case '八戒':
                return bajie(opts);
            case 'tangseng':
            case '唐僧':
            case 'master':
            case '师父':
                return tangseng(opts);
            case 'shaseng':
            case '沙僧':
            case 'sandy':
                return shaseng(opts);
            default:
                return wukong(opts);
        }
    }

    // ============================================================
    // 场景：花果山背景
    // ============================================================
    function mountainBg() {
        return `<img src="${SCENE_BASE}mount-huaguo.png" alt="花果山" class="scene-bg"
            style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:0;">`;
    }

    // ============================================================
    // 装饰：筋斗云（SVG，体积小）
    // ============================================================
    function cloud() {
        return `<svg viewBox="0 0 100 40" xmlns="http://www.w3.org/2000/svg" class="cloud-svg"
            style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.15));">
            <ellipse cx="50" cy="25" rx="38" ry="13" fill="#fff"/>
            <ellipse cx="32" cy="20" rx="18" ry="11" fill="#fff"/>
            <ellipse cx="68" cy="20" rx="22" ry="13" fill="#fff"/>
            <ellipse cx="50" cy="32" rx="32" ry="8" fill="#fff" opacity="0.6"/>
            <ellipse cx="50" cy="25" rx="40" ry="14" fill="none" stroke="#D0E8FF" stroke-width="1"/>
        </svg>`;
    }

    // ============================================================
    // 装饰：仙桃（奖励物品）
    // ============================================================
    function peach() {
        return `<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg" class="peach-svg"
            style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));">
            <defs>
                <radialGradient id="peachG" cx="35%" cy="35%">
                    <stop offset="0%" stop-color="#FFC4D6"/>
                    <stop offset="60%" stop-color="#FF8FAB"/>
                    <stop offset="100%" stop-color="#E91E63"/>
                </radialGradient>
            </defs>
            <path d="M 30 10 Q 8 18 8 38 Q 8 56 30 56 Q 52 56 52 38 Q 52 18 30 10 Z" fill="url(#peachG)"/>
            <path d="M 30 8 Q 32 4 36 6" stroke="#5D4037" stroke-width="2" fill="none"/>
            <ellipse cx="26" cy="12" rx="3" ry="2" fill="#4CAF50"/>
            <ellipse cx="34" cy="11" rx="3" ry="2" fill="#66BB6A"/>
            <ellipse cx="20" cy="28" rx="6" ry="4" fill="#FFB3C6" opacity="0.7"/>
        </svg>`;
    }

    // ============================================================
    // 宝物插图（真实感SVG）
    // ============================================================

    /** 仙桃 —— 粉嫩饱满，绿叶点缀 */
    function treasurePeach(size) {
        const s = size || 100;
        return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">
            <defs>
                <radialGradient id="tpG" cx="35%" cy="30%">
                    <stop offset="0%" stop-color="#FFF0F5"/>
                    <stop offset="30%" stop-color="#FFB6C1"/>
                    <stop offset="65%" stop-color="#FF6B81"/>
                    <stop offset="100%" stop-color="#E91E63"/>
                </radialGradient>
                <radialGradient id="tpShine" cx="30%" cy="25%">
                    <stop offset="0%" stop-color="rgba(255,255,255,0.8)"/>
                    <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
                </radialGradient>
                <filter id="tpShadow"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#C2185B" flood-opacity="0.3"/></filter>
            </defs>
            <ellipse cx="${s*0.42}" cy="${s*0.55}" rx="${s*0.35}" ry="${s*0.38}" fill="url(#tpG)" filter="url(#tpShadow)"/>
            <ellipse cx="${s*0.5}" cy="${s*0.5}" rx="${s*0.35}" ry="${s*0.38}" fill="url(#tpShine)"/>
            <path d="M ${s*0.38} ${s*0.2} Q ${s*0.45} ${s*0.02} ${s*0.5} ${s*0.15}" stroke="#4CAF50" stroke-width="${s*0.03}" fill="none" stroke-linecap="round"/>
            <ellipse cx="${s*0.54}" cy="${s*0.13}" rx="${s*0.08}" ry="${s*0.06}" fill="#66BB6A" transform="rotate(-15,${s*0.54},${s*0.13})"/>
            <ellipse cx="${s*0.35}" cy="${s*0.4}" rx="${s*0.08}" ry="${s*0.05}" fill="#FFD1DC" opacity="0.7"/>
        </svg>`;
    }

    /** 仙丹 —— 葫芦状，金光闪烁 */
    function treasurePill(size) {
        const s = size || 100;
        return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">
            <defs>
                <radialGradient id="tpilG" cx="40%" cy="35%">
                    <stop offset="0%" stop-color="#FFF9C4"/>
                    <stop offset="40%" stop-color="#FFD54F"/>
                    <stop offset="75%" stop-color="#FF8F00"/>
                    <stop offset="100%" stop-color="#E65100"/>
                </radialGradient>
                <filter id="tpilGlow"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <ellipse cx="${s*0.38}" cy="${s*0.3}" rx="${s*0.22}" ry="${s*0.28}" fill="url(#tpilG)" filter="url(#tpilGlow)"/>
            <ellipse cx="${s*0.5}" cy="${s*0.5}" rx="${s*0.2}" ry="${s*0.24}" fill="url(#tpilG)"/>
            <ellipse cx="${s*0.62}" cy="${s*0.7}" rx="${s*0.14}" ry="${s*0.16}" fill="url(#tpilG)"/>
            <circle cx="${s*0.35}" cy="${s*0.22}" r="${s*0.04}" fill="white" opacity="0.7"/>
            <line x1="${s*0.2}" y1="${s*0.2}" x2="${s*0.28}" y2="${s*0.28}" stroke="#FFD54F" stroke-width="${s*0.02}" stroke-linecap="round"/>
            <line x1="${s*0.72}" y1="${s*0.2}" x2="${s*0.8}" y2="${s*0.28}" stroke="#FFD54F" stroke-width="${s*0.02}" stroke-linecap="round"/>
            <line x1="${s*0.2}" y1="${s*0.5}" x2="${s*0.28}" y2="${s*0.55}" stroke="#FFD54F" stroke-width="${s*0.02}" stroke-linecap="round"/>
            <line x1="${s*0.74}" y1="${s*0.55}" x2="${s*0.82}" y2="${s*0.6}" stroke="#FFD54F" stroke-width="${s*0.02}" stroke-linecap="round"/>
        </svg>`;
    }

    /** 筋斗云 —— 金色祥云 */
    function treasureCloud(size) {
        const s = size || 100;
        return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">
            <defs>
                <linearGradient id="tcG" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#FFF9C4"/>
                    <stop offset="30%" stop-color="#FFE082"/>
                    <stop offset="70%" stop-color="#FFB300"/>
                    <stop offset="100%" stop-color="#FF8F00"/>
                </linearGradient>
                <filter id="tcGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <ellipse cx="${s*0.42}" cy="${s*0.45}" rx="${s*0.28}" ry="${s*0.18}" fill="url(#tcG)" filter="url(#tcGlow)"/>
            <ellipse cx="${s*0.28}" cy="${s*0.4}" rx="${s*0.18}" ry="${s*0.14}" fill="url(#tcG)"/>
            <ellipse cx="${s*0.58}" cy="${s*0.4}" rx="${s*0.2}" ry="${s*0.15}" fill="url(#tcG)"/>
            <ellipse cx="${s*0.48}" cy="${s*0.52}" rx="${s*0.32}" ry="${s*0.1}" fill="#FFE082" opacity="0.5"/>
            <ellipse cx="${s*0.42}" cy="${s*0.42}" rx="${s*0.3}" ry="${s*0.16}" fill="none" stroke="#FF8F00" stroke-width="${s*0.01}" stroke-dasharray="${s*0.04},${s*0.04}"/>
            ${[0,1,2,3,4].map(i => {
                const angle = i * 72 + 20;
                const rad = angle * Math.PI / 180;
                const cx = s*0.42 + Math.cos(rad) * s*0.2;
                const cy = s*0.45 + Math.sin(rad) * s*0.1;
                return `<circle cx="${cx}" cy="${cy}" r="${s*0.02}" fill="#FFF9C4" opacity="0.8">
                    <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.5s" repeatCount="indefinite"/>
                </circle>`;
            }).join('')}
        </svg>`;
    }

    /** 金箍棒 —— 红色棒身，金色箍环 */
    function treasureCudgel(size) {
        const s = size || 100;
        return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">
            <defs>
                <linearGradient id="tcuG" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#D32F2F"/>
                    <stop offset="30%" stop-color="#F44336"/>
                    <stop offset="50%" stop-color="#EF5350"/>
                    <stop offset="70%" stop-color="#F44336"/>
                    <stop offset="100%" stop-color="#B71C1C"/>
                </linearGradient>
                <linearGradient id="tcuGold" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FFD700"/>
                    <stop offset="50%" stop-color="#FFF176"/>
                    <stop offset="100%" stop-color="#FFA000"/>
                </linearGradient>
                <filter id="tcuShadow"><feDropShadow dx="2" dy="2" stdDeviation="4" flood-color="#000" flood-opacity="0.25"/></filter>
            </defs>
            <g transform="rotate(30,${s*0.5},${s*0.5})" filter="url(#tcuShadow)">
                <rect x="${s*0.08}" y="${s*0.12}" width="${s*0.12}" height="${s*0.76}" rx="${s*0.04}" fill="url(#tcuGold)"/>
                <rect x="${s*0.12}" y="${s*0.16}" width="${s*0.04}" height="${s*0.68}" rx="${s*0.02}" fill="url(#tcuG)"/>
                <rect x="${s*0.08}" y="${s*0.82}" width="${s*0.12}" height="${s*0.06}" rx="${s*0.03}" fill="url(#tcuGold)"/>
            </g>
            ${[0,1,2,3].map(i => {
                const y = s*0.25 + i * s*0.18;
                return `<ellipse cx="${s*0.2 + i*2}" cy="${y}" rx="${s*0.03}" ry="${s*0.02}" fill="#FFD700" opacity="0.6">
                    <animate attributeName="opacity" values="0.6;0.1;0.6" dur="2s" begin="${i*0.3}s" repeatCount="indefinite"/>
                </ellipse>`;
            }).join('')}
        </svg>`;
    }

    /** 紧箍咒 —— 金色头环 */
    function treasureBand(size) {
        const s = size || 100;
        return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">
            <defs>
                <linearGradient id="tbG" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stop-color="#FFE082"/>
                    <stop offset="30%" stop-color="#FFD700"/>
                    <stop offset="60%" stop-color="#FFC107"/>
                    <stop offset="100%" stop-color="#FF8F00"/>
                </linearGradient>
                <filter id="tbGlow"><feGaussianBlur stdDeviation="3" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
                <filter id="tbShadow"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#E65100" flood-opacity="0.35"/></filter>
            </defs>
            <circle cx="${s*0.5}" cy="${s*0.52}" r="${s*0.35}" fill="none" stroke="url(#tbG)" stroke-width="${s*0.08}" filter="url(#tbShadow)"/>
            <circle cx="${s*0.5}" cy="${s*0.52}" r="${s*0.35}" fill="none" stroke="#FFF9C4" stroke-width="${s*0.02}" filter="url(#tbGlow)" opacity="0.7"/>
            <circle cx="${s*0.62}" cy="${s*0.3}" r="${s*0.06}" fill="#FFD700" filter="url(#tbGlow)"/>
            <circle cx="${s*0.62}" cy="${s*0.3}" r="${s*0.03}" fill="#FFF9C4"/>
            <!-- 字符/符文 -->
            <text x="${s*0.5}" y="${s*0.56}" text-anchor="middle" font-size="${s*0.12}" fill="#B71C1C" font-weight="bold" font-family="serif">唵</text>
            ${[0,1,2,3,4,5].map(i => {
                const angle = i * 60 - 90;
                const rad = angle * Math.PI / 180;
                const r = s*0.31;
                const cx = s*0.5 + Math.cos(rad) * r;
                const cy = s*0.52 + Math.sin(rad) * r;
                return `<circle cx="${cx}" cy="${cy}" r="${s*0.018}" fill="#FFE082"><animate attributeName="opacity" values="1;0.3;1" dur="2s" begin="${i*0.2}s" repeatCount="indefinite"/></circle>`;
            }).join('')}
        </svg>`;
    }

    /** 毫毛 —— 三根金色毛发 */
    function treasureHair(size) {
        const s = size || 100;
        return `<svg viewBox="0 0 ${s} ${s}" xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}">
            <defs>
                <linearGradient id="thG1" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#FFF9C4"/>
                    <stop offset="100%" stop-color="#FF8F00"/>
                </linearGradient>
                <filter id="thGlow"><feGaussianBlur stdDeviation="2.5" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            ${[{x:0.28,y:0.15,curve:0.05,delay:0},{x:0.48,y:0.1,curve:-0.08,delay:0.3},{x:0.65,y:0.18,curve:0.03,delay:0.6}].map((h,i) => `
            <g>
                <path d="M ${s*h.x} ${s*0.85} Q ${s*(h.x+h.curve)} ${s*0.5} ${s*h.x} ${s*h.y}" stroke="url(#thG1)" stroke-width="${s*0.025}" fill="none" stroke-linecap="round" filter="url(#thGlow)"/>
                <path d="M ${s*h.x} ${s*0.85} Q ${s*(h.x+h.curve)} ${s*0.5} ${s*h.x} ${s*h.y}" stroke="#FFF9C4" stroke-width="${s*0.01}" fill="none" stroke-linecap="round" opacity="0.6"/>
            </g>
            `).join('')}
            ${[0,1,2,3,4,5,6,7].map(i => {
                const x = (Math.random() * 0.6 + 0.2) * s;
                const y = (Math.random() * 0.4 + 0.1) * s;
                return `<circle cx="${x}" cy="${y}" r="${s*0.015}" fill="#FFD700" opacity="0">
                    <animate attributeName="opacity" values="0;0.8;0" dur="2s" begin="${i*0.35}s" repeatCount="indefinite"/>
                    <animate attributeName="cy" values="${y};${y-s*0.1}" dur="2s" begin="${i*0.35}s" repeatCount="indefinite"/>
                </circle>`;
            }).join('')}
        </svg>`;
    }

    /** 根据宝物ID获取SVG */
    function treasureSVG(itemId, size) {
        const map = {
            peach: treasurePeach(size),
            pills: treasurePill(size),
            cloud: treasureCloud(size),
            cudgel: treasureCudgel(size),
            band: treasureBand(size),
            hair: treasureHair(size)
        };
        return map[itemId] || `<span style="font-size:${(size||100)/2}px;">🎁</span>`;
    }

    return {
        wukong: wukong,
        bajie: bajie,
        tangseng: tangseng,
        shaseng: shaseng,
        render: render,
        mountainBg: mountainBg,
        cloud: cloud,
        peach: peach,
        treasureSVG: treasureSVG
    };
})();
