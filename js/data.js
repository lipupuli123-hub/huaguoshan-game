// ==================== 游戏数据 ====================
// 题库、教育内容、西游故事

window.GameData = {
    // 汉字学习数据 - 适合4-6岁（幼儿高频基础汉字）
    chinese: {
        // 主题分类
        categories: [
            {
                id: 'fruit',
                name: '好吃的水果',
                icon: '🍑',
                desc: '认识好吃的水果',
                chars: [
                    { char: '果', pinyin: 'guǒ', meaning: '水果，好吃的果子', emoji: '🍎' },
                    { char: '瓜', pinyin: 'guā', meaning: '西瓜，圆圆的', emoji: '🍉' },
                    { char: '大', pinyin: 'dà', meaning: '大小的大', emoji: '🐘' },
                    { char: '小', pinyin: 'xiǎo', meaning: '大小的小', emoji: '🐭' },
                    { char: '甜', pinyin: 'tián', meaning: '甜甜的味道', emoji: '🍬' },
                    { char: '红', pinyin: 'hóng', meaning: '红色，红红的', emoji: '🔴' },
                    { char: '香', pinyin: 'xiāng', meaning: '香香的', emoji: '🌸' },
                    { char: '圆', pinyin: 'yuán', meaning: '圆圆的形状', emoji: '⚽' }
                ]
            },
            {
                id: 'animal',
                name: '可爱的动物',
                icon: '🐒',
                desc: '山上的小动物们',
                chars: [
                    { char: '马', pinyin: 'mǎ', meaning: '马儿跑得快', emoji: '🐴' },
                    { char: '牛', pinyin: 'niú', meaning: '老黄牛', emoji: '🐮' },
                    { char: '羊', pinyin: 'yáng', meaning: '小绵羊', emoji: '🐑' },
                    { char: '鸟', pinyin: 'niǎo', meaning: '小鸟天上飞', emoji: '🐦' },
                    { char: '鱼', pinyin: 'yú', meaning: '小鱼水里游', emoji: '🐟' },
                    { char: '虫', pinyin: 'chóng', meaning: '小虫子', emoji: '🐛' },
                    { char: '猫', pinyin: 'māo', meaning: '小猫咪喵喵叫', emoji: '🐱' },
                    { char: '狗', pinyin: 'gǒu', meaning: '小狗汪汪叫', emoji: '🐶' }
                ]
            },
            {
                id: 'nature',
                name: '日月星空',
                icon: '⭐',
                desc: '天与地、日与月',
                chars: [
                    { char: '天', pinyin: 'tiān', meaning: '蓝蓝的天空', emoji: '🌤️' },
                    { char: '地', pinyin: 'dì', meaning: '大地母亲', emoji: '🌍' },
                    { char: '日', pinyin: 'rì', meaning: '太阳公公', emoji: '☀️' },
                    { char: '月', pinyin: 'yuè', meaning: '月亮婆婆', emoji: '🌙' },
                    { char: '山', pinyin: 'shān', meaning: '高高的大山', emoji: '⛰️' },
                    { char: '水', pinyin: 'shuǐ', meaning: '清清的河水', emoji: '💧' },
                    { char: '火', pinyin: 'huǒ', meaning: '红红的火焰', emoji: '🔥' },
                    { char: '石', pinyin: 'shí', meaning: '硬硬的石头', emoji: '🪨' }
                ]
            },
            {
                id: 'body',
                name: '我的身体',
                icon: '👀',
                desc: '认识自己的身体',
                chars: [
                    { char: '人', pinyin: 'rén', meaning: '我们人类', emoji: '🧑' },
                    { char: '口', pinyin: 'kǒu', meaning: '嘴巴吃饭说话', emoji: '👄' },
                    { char: '目', pinyin: 'mù', meaning: '眼睛看世界', emoji: '👀' },
                    { char: '耳', pinyin: 'ěr', meaning: '耳朵听声音', emoji: '👂' },
                    { char: '手', pinyin: 'shǒu', meaning: '小手真能干', emoji: '✋' },
                    { char: '足', pinyin: 'zú', meaning: '小脚走路', emoji: '🦶' },
                    { char: '心', pinyin: 'xīn', meaning: '心里暖暖的', emoji: '❤️' },
                    { char: '头', pinyin: 'tóu', meaning: '聪明的小脑袋', emoji: '🗣️' }
                ]
            }
        ]
    },

    // 英语学习数据
    english: {
        categories: [
            {
                id: 'animals',
                name: 'Animals 动物',
                icon: '🐶',
                items: [
                    { word: 'cat', phonetic: '[kæt]', chinese: '猫', emoji: '🐱' },
                    { word: 'dog', phonetic: '[dɒɡ]', chinese: '狗', emoji: '🐶' },
                    { word: 'monkey', phonetic: '[ˈmʌŋki]', chinese: '猴子', emoji: '🐒' },
                    { word: 'tiger', phonetic: '[ˈtaɪɡə(r)]', chinese: '老虎', emoji: '🐯' },
                    { word: 'rabbit', phonetic: '[ˈræbɪt]', chinese: '兔子', emoji: '🐰' },
                    { word: 'bird', phonetic: '[bɜːd]', chinese: '鸟', emoji: '🐦' },
                    { word: 'fish', phonetic: '[fɪʃ]', chinese: '鱼', emoji: '🐟' },
                    { word: 'horse', phonetic: '[hɔːs]', chinese: '马', emoji: '🐴' }
                ]
            },
            {
                id: 'fruits',
                name: 'Fruits 水果',
                icon: '🍎',
                items: [
                    { word: 'apple', phonetic: '[ˈæpl]', chinese: '苹果', emoji: '🍎' },
                    { word: 'banana', phonetic: '[bəˈnɑːnə]', chinese: '香蕉', emoji: '🍌' },
                    { word: 'peach', phonetic: '[piːtʃ]', chinese: '桃子', emoji: '🍑' },
                    { word: 'grape', phonetic: '[ɡreɪp]', chinese: '葡萄', emoji: '🍇' },
                    { word: 'pear', phonetic: '[peə(r)]', chinese: '梨', emoji: '🍐' },
                    { word: 'orange', phonetic: '[ˈɒrɪndʒ]', chinese: '橙子', emoji: '🍊' },
                    { word: 'watermelon', phonetic: '[ˈwɔːtəmelən]', chinese: '西瓜', emoji: '🍉' },
                    { word: 'strawberry', phonetic: '[ˈstrɔːbəri]', chinese: '草莓', emoji: '🍓' }
                ]
            },
            {
                id: 'colors',
                name: 'Colors 颜色',
                icon: '🌈',
                items: [
                    { word: 'red', phonetic: '[red]', chinese: '红色', emoji: '🔴' },
                    { word: 'yellow', phonetic: '[ˈjeləʊ]', chinese: '黄色', emoji: '🟡' },
                    { word: 'blue', phonetic: '[bluː]', chinese: '蓝色', emoji: '🔵' },
                    { word: 'green', phonetic: '[ɡriːn]', chinese: '绿色', emoji: '🟢' },
                    { word: 'orange', phonetic: '[ˈɒrɪndʒ]', chinese: '橙色', emoji: '🟠' },
                    { word: 'white', phonetic: '[waɪt]', chinese: '白色', emoji: '⚪' },
                    { word: 'black', phonetic: '[blæk]', chinese: '黑色', emoji: '⚫' },
                    { word: 'pink', phonetic: '[pɪŋk]', chinese: '粉色', emoji: '🩷' }
                ]
            },
            {
                id: 'numbers',
                name: 'Numbers 数字',
                icon: '🔢',
                items: [
                    { word: 'one', phonetic: '[wʌn]', chinese: '一', emoji: '1️⃣' },
                    { word: 'two', phonetic: '[tuː]', chinese: '二', emoji: '2️⃣' },
                    { word: 'three', phonetic: '[θriː]', chinese: '三', emoji: '3️⃣' },
                    { word: 'four', phonetic: '[fɔː(r)]', chinese: '四', emoji: '4️⃣' },
                    { word: 'five', phonetic: '[faɪv]', chinese: '五', emoji: '5️⃣' },
                    { word: 'six', phonetic: '[sɪks]', chinese: '六', emoji: '6️⃣' },
                    { word: 'seven', phonetic: '[ˈsevn]', chinese: '七', emoji: '7️⃣' },
                    { word: 'eight', phonetic: '[eɪt]', chinese: '八', emoji: '8️⃣' }
                ]
            }
        ]
    },

    // 数学学习数据
    math: {
        // 1-10以内加减法
        generateAddition: function() {
            const a = Math.floor(Math.random() * 5) + 1;
            const b = Math.floor(Math.random() * 5) + 1;
            return { a, b, op: '+', answer: a + b };
        },
        generateSubtraction: function() {
            const a = Math.floor(Math.random() * 5) + 4;
            const b = Math.floor(Math.random() * (a - 1)) + 1;
            return { a, b, op: '-', answer: a - b };
        },
        generateMixed: function() {
            return Math.random() > 0.5 ? this.generateAddition() : this.generateSubtraction();
        }
    },

    // 唐诗启蒙
    poetry: [
        {
            id: '1',
            title: '咏鹅',
            author: '唐·骆宾王',
            icon: '🦢',
            lines: [
                { text: '鹅，鹅，鹅，', full: '鹅，鹅，鹅，' },
                { text: '曲项向天歌。', full: '曲项向天歌。' },
                { text: '白毛浮绿水，', full: '白毛浮绿水，' },
                { text: '红掌拨清波。', full: '红掌拨清波。' }
            ],
            meaning: '大白鹅啊白鹅，弯曲的脖子对着天空唱着歌。雪白的羽毛漂浮在碧绿的水面上，红色的脚掌轻轻拨动着清清的水波。',
            tip: '小朋友们，跟悟空一起念：鹅鹅鹅~'
        },
        {
            id: '2',
            title: '静夜思',
            author: '唐·李白',
            icon: '🌙',
            lines: [
                { text: '床前明月光，', full: '床前明月光，' },
                { text: '疑是地上霜。', full: '疑是地上霜。' },
                { text: '举头望明月，', full: '举头望明月，' },
                { text: '低头思故乡。', full: '低头思故乡。' }
            ],
            meaning: '明亮的月光洒在床前的窗户纸上，好像地上泛起了一层白霜。我抬起头来，看那天窗外空中的一轮明月，不由得低头沉思，想起远方的家乡。',
            tip: '晚上看着月亮的时候念这首诗哦~'
        },
        {
            id: '3',
            title: '春晓',
            author: '唐·孟浩然',
            icon: '🌸',
            lines: [
                { text: '春眠不觉晓，', full: '春眠不觉晓，' },
                { text: '处处闻啼鸟。', full: '处处闻啼鸟。' },
                { text: '夜来风雨声，', full: '夜来风雨声，' },
                { text: '花落知多少。', full: '花落知多少。' }
            ],
            meaning: '春日里贪睡不知不觉天已破晓，搅乱我酣眠的是那啁啾的小鸟。昨天夜里风声雨声一直不断，那娇美的春花不知被吹落了多少？',
            tip: '春天到了，跟悟空一起听鸟叫吧~'
        },
        {
            id: '4',
            title: '登鹳雀楼',
            author: '唐·王之涣',
            icon: '🏯',
            lines: [
                { text: '白日依山尽，', full: '白日依山尽，' },
                { text: '黄河入海流。', full: '黄河入海流。' },
                { text: '欲穷千里目，', full: '欲穷千里目，' },
                { text: '更上一层楼。', full: '更上一层楼。' }
            ],
            meaning: '夕阳依傍着西山慢慢地沉没，滔滔黄河朝着东海汹涌奔流。若想把千里的风光景物看够，那就要登上更高的一层城楼。',
            tip: '站得高才能看得远！'
        },
        {
            id: '5',
            title: '悯农',
            author: '唐·李绅',
            icon: '🌾',
            lines: [
                { text: '锄禾日当午，', full: '锄禾日当午，' },
                { text: '汗滴禾下土。', full: '汗滴禾下土。' },
                { text: '谁知盘中餐，', full: '谁知盘中餐，' },
                { text: '粒粒皆辛苦。', full: '粒粒皆辛苦。' }
            ],
            meaning: '农民在正午烈日的暴晒下锄禾，汗水从身上滴在禾苗生长的土地上。又有谁知道盘中的饭食，每颗每粒都是农民用辛勤的劳动换来的呢？',
            tip: '吃饭的时候要想到农民的辛苦哦~'
        },
        {
            id: '6',
            title: '草',
            author: '唐·白居易',
            icon: '🌱',
            lines: [
                { text: '离离原上草，', full: '离离原上草，' },
                { text: '一岁一枯荣。', full: '一岁一枯荣。' },
                { text: '野火烧不尽，', full: '野火烧不尽，' },
                { text: '春风吹又生。', full: '春风吹又生。' }
            ],
            meaning: '长长的原上草是多么茂盛，每年秋冬枯黄春来草色浓。无情的野火只能烧掉干叶，春风吹来大地又是绿茸茸。',
            tip: '小草的生命力很顽强！'
        }
    ],

    // 西游故事
    stories: [
        {
            id: 'stone',
            title: '石猴出世',
            icon: '🪨',
            scenes: [
                {
                    character: 'narrator',
                    text: '很久很久以前，在东胜神洲的花果山上，有一块神奇的仙石。'
                },
                {
                    character: 'narrator',
                    text: '这块石头吸收了天地的精华，一日，轰的一声，石头裂开了！'
                },
                {
                    character: 'wukong',
                    text: '哇！我石猴出世啦！'
                },
                {
                    character: 'narrator',
                    text: '只见那石猴眼射金光，射冲斗府，惊动了天上的神仙。'
                },
                {
                    character: 'wukong',
                    text: '我是花果山水帘洞的美猴王！'
                }
            ]
        },
        {
            id: 'sea',
            title: '猴王寻师',
            icon: '🌊',
            scenes: [
                {
                    character: 'narrator',
                    text: '有一天，美猴王想：活着不能长生不老，有什么意思呢？'
                },
                {
                    character: 'wukong',
                    text: '我要出海寻找神仙，学习长生不老的本领！'
                },
                {
                    character: 'narrator',
                    text: '小猴子们做了一个木筏，让猴王出海。'
                },
                {
                    character: 'wukong',
                    text: '等我学会了本领，就回来教你们！'
                },
                {
                    character: 'narrator',
                    text: '猴王乘着木筏，飘洋过海，来到了一座大山前。'
                },
                {
                    character: 'narrong',
                    text: '他遇到了菩提祖师，学到了七十二变和筋斗云！'
                }
            ]
        },
        {
            id: 'palace',
            title: '大闹天宫',
            icon: '☁️',
            scenes: [
                {
                    character: 'narrator',
                    text: '孙悟空被玉皇大帝请到天上，封为"弼马温"，让他看管天马。'
                },
                {
                    character: 'wukong',
                    text: '原来弼马温是个最小的官，不威风！我不干了！'
                },
                {
                    character: 'narrator',
                    text: '悟空回到花果山，自封"齐天大圣"！'
                },
                {
                    character: 'narrator',
                    text: '天兵天将都来抓他，可是都打不过他的金箍棒。'
                },
                {
                    character: 'wukong',
                    text: '哈哈哈，谁也打不过俺老孙！'
                }
            ]
        }
    ],

    // 收集品（奖励）
    rewards: {
        // 西游元素收集
        items: [
            { id: 'peach', name: '仙桃', icon: '🍑', desc: '王母娘娘的仙桃' },
            { id: 'pills', name: '仙丹', icon: '💊', desc: '太上老君的仙丹' },
            { id: 'cloud', name: '筋斗云', icon: '☁️', desc: '一个筋斗十万八千里' },
            { id: 'cudgel', name: '金箍棒', icon: '🪄', desc: '重一万三千五百斤' },
            { id: 'band', name: '紧箍咒', icon: '⭕', desc: '观音菩萨给的宝贝' },
            { id: 'hair', name: '毫毛', icon: '✨', desc: '猴王的救命毫毛' }
        ]
    }
};
