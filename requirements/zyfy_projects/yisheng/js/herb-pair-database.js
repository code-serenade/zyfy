/**
 * 扶阳派基本药对数据库
 * 基于中原火神平台修改意见203.docx
 * 包含80+组常用配伍
 */

// 基本药对
const basicPairs = [
    {
        id: 'basic-01',
        medicines: ['陈皮', '法半夏', '茯苓'],
        alternatives: '硃茯神、土茯苓',
        category: '基本药对',
        function: '健脾化痰，理气和胃',
        indication: '痰湿内阻，脾胃不和'
    },
    {
        id: 'basic-02',
        medicines: ['陈皮', '砂仁', '茯苓'],
        alternatives: '广木香',
        category: '基本药对',
        function: '理气健脾，化湿和胃',
        indication: '脾胃气滞，湿浊内停'
    },
    {
        id: 'basic-03',
        medicines: ['附子', '肉桂'],
        category: '基本药对',
        function: '温阳散寒，回阳救逆',
        indication: '阳虚欲脱，四肢厥冷'
    },
    {
        id: 'basic-04',
        medicines: ['干姜', '炙甘草'],
        category: '基本药对',
        function: '温中补虚，复脉通阳',
        indication: '脾胃虚寒，心阳不足'
    }
];

// 头目类药对
const headPairs = [
    {
        id: 'head-01',
        medicines: ['黄芩', '木蝴蝶'],
        category: '头目类',
        function: '清热降火，利咽明目',
        indication: '上焦热盛，头目不清'
    },
    {
        id: 'head-02',
        medicines: ['酸枣仁', '柏子仁'],
        category: '头目类',
        function: '养心安神，润肠通便',
        indication: '心神不宁，失眠多梦'
    },
    {
        id: 'head-03',
        medicines: ['生龙骨', '生牡蛎'],
        category: '头目类',
        function: '镇惊安神，平肝潜阳',
        indication: '心神不宁，肝阳上亢'
    },
    {
        id: 'head-04',
        medicines: ['硃茯神', '砂仁'],
        category: '头目类',
        function: '宁心安神，理气和胃',
        indication: '心脾两虚，气滞不舒'
    },
    {
        id: 'head-05',
        medicines: ['硃茯神', '龙骨', '牡蛎'],
        category: '头目类',
        function: '重镇安神，养心定志',
        indication: '心神不宁，惊悸失眠'
    },
    {
        id: 'head-06',
        medicines: ['苍耳子', '辛夷花'],
        category: '头目类',
        function: '散风通窍，宣肺开郁',
        indication: '鼻塞鼻渊，头痛'
    },
    {
        id: 'head-07',
        medicines: ['白芷', '葛根'],
        category: '头目类',
        function: '解肌发表，升阳止痛',
        indication: '头痛，肩背酸痛'
    },
    {
        id: 'head-08',
        medicines: ['广桔梗', '胖大海'],
        category: '头目类',
        function: '宣肺利咽，化痰排脓',
        indication: '咽喉肿痛，痰多咳嗽'
    },
    {
        id: 'head-09',
        medicines: ['知母', '黄柏', '肉桂', '砂仁', '木蝴蝶'],
        category: '头目类',
        function: '引火归元，清热降火',
        indication: '虚火上炎，心烦失眠'
    },
    {
        id: 'head-10',
        medicines: ['天麻', '川芎'],
        category: '头目类',
        function: '平肝息风，活血止痛',
        indication: '肝阳头痛，血瘀头痛'
    }
];

// 肺部药对
const lungPairs = [
    {
        id: 'lung-01',
        medicines: ['广紫菀', '石菖蒲'],
        category: '肺部类',
        function: '化痰止咳，开窍醒神',
        indication: '痰多咳嗽，神志不清'
    },
    {
        id: 'lung-02',
        medicines: ['杏仁', '苏子', '浙贝母'],
        category: '肺部类',
        function: '降气化痰，止咳平喘',
        indication: '咳嗽痰多，气逆喘促'
    },
    {
        id: 'lung-03',
        medicines: ['竹茹', '制南星', '白芥子'],
        category: '肺部类',
        function: '清热化痰，消痰散结',
        indication: '痰热咳嗽，胸闷痰多'
    },
    {
        id: 'lung-04',
        medicines: ['茜草', '白及', '红花'],
        category: '肺部类',
        function: '凉血止血，活血化瘀',
        indication: '咯血，血瘀'
    },
    {
        id: 'lung-05',
        medicines: ['紫苏子', '白芥子', '莱菔子'],
        category: '肺部类',
        function: '降气化痰，消食除胀',
        indication: '痰壅气逆，食积气滞'
    }
];

// 脾胃部药对
const spleenPairs = [
    {
        id: 'spleen-01',
        medicines: ['白蔻仁', '砂仁'],
        category: '脾胃部类',
        function: '化湿行气，温中止呕',
        indication: '脾胃湿滞，气机不畅'
    },
    {
        id: 'spleen-02',
        medicines: ['五灵脂', '海螵蛸'],
        category: '脾胃部类',
        function: '活血止痛，制酸止血',
        indication: '胃脘疼痛，泛酸'
    },
    {
        id: 'spleen-03',
        medicines: ['九香虫', '瓦楞子'],
        category: '脾胃部类',
        function: '理气止痛，消痰化瘀',
        indication: '胃痛，痰瘀互结'
    },
    {
        id: 'spleen-04',
        medicines: ['法半夏', '厚朴', '枳壳'],
        category: '脾胃部类',
        function: '行气化痰，宽中除满',
        indication: '痰气互结，胸腹痞满'
    },
    {
        id: 'spleen-05',
        medicines: ['良姜', '肉桂'],
        category: '脾胃部类',
        function: '温中散寒，暖肾助阳',
        indication: '脾肾阳虚，寒凝气滞'
    },
    {
        id: 'spleen-06',
        medicines: ['大麦芽', '砂仁'],
        category: '脾胃部类',
        function: '消食和胃，行气健脾',
        indication: '食积不化，脾胃气滞'
    },
    {
        id: 'spleen-07',
        medicines: ['厚朴', '枳壳', '大黄', '槟榔'],
        category: '脾胃部类',
        function: '行气导滞，攻下积滞',
        indication: '实热积滞，腹满便秘'
    },
    {
        id: 'spleen-08',
        medicines: ['大腹皮', '马槟仁'],
        category: '脾胃部类',
        function: '行气利水，导滞通便',
        indication: '水湿内停，大便秘结'
    },
    {
        id: 'spleen-09',
        medicines: ['潞党参', '黄芪', '阿胶', '当归', '灵芝'],
        category: '脾胃部类',
        function: '大补气血，健脾益肾',
        indication: '气血两虚，脾肾不足'
    },
    {
        id: 'spleen-10',
        medicines: ['砂仁', '肉桂'],
        category: '脾胃部类',
        function: '温中散寒，纳气归肾',
        indication: '脾肾阳虚，虚寒腹痛'
    },
    {
        id: 'spleen-11',
        medicines: ['大黄', '芒硝'],
        category: '脾胃部类',
        function: '泻热通便，软坚散结',
        indication: '实热便秘，积滞内停'
    },
    {
        id: 'spleen-12',
        medicines: ['茯苓', '泽泻'],
        category: '脾胃部类',
        function: '利水渗湿，健脾化饮',
        indication: '水湿内停，小便不利'
    }
];

// 肝胆部药对
const liverPairs = [
    {
        id: 'liver-01',
        medicines: ['广木香', '佛手'],
        category: '肝胆部类',
        function: '疏肝理气，和胃止痛',
        indication: '肝胃不和，胸胁胀痛'
    },
    {
        id: 'liver-02',
        medicines: ['元胡', '郁金', '鳖甲', '金钱草'],
        category: '肝胆部类',
        function: '活血止痛，疏肝利胆',
        indication: '肝郁血瘀，胁痛胆石'
    },
    {
        id: 'liver-03',
        medicines: ['吴茱萸', '官桂'],
        category: '肝胆部类',
        function: '温肝暖胃，散寒止痛',
        indication: '肝寒气滞，胁腹冷痛'
    },
    {
        id: 'liver-04',
        medicines: ['制香附', '台乌药'],
        category: '肝胆部类',
        function: '疏肝理气，散寒止痛',
        indication: '肝郁气滞，寒凝作痛'
    },
    {
        id: 'liver-05',
        medicines: ['制乳香', '制没药'],
        category: '肝胆部类',
        function: '活血止痛，消肿生肌',
        indication: '瘀血疼痛，跌打损伤'
    },
    {
        id: 'liver-06',
        medicines: ['谷精草', '密蒙花', '木贼', '青箱子'],
        category: '肝胆部类',
        function: '清肝明目，祛风退翳',
        indication: '肝热目疾，视物不清'
    },
    {
        id: 'liver-07',
        medicines: ['丹参', '钩藤', '石决明'],
        category: '肝胆部类',
        function: '活血平肝，潜阳熄风',
        indication: '肝阳上亢，头晕目眩'
    },
    {
        id: 'liver-08',
        medicines: ['青皮', '谷精草', '石决明'],
        category: '肝胆部类',
        function: '疏肝明目，平肝潜阳',
        indication: '肝郁化火，目赤头痛'
    },
    {
        id: 'liver-09',
        medicines: ['杜仲', '松节'],
        category: '肝胆部类',
        function: '补肝肾，强筋骨，祛风湿',
        indication: '肝肾不足，腰膝酸痛'
    },
    {
        id: 'liver-10',
        medicines: ['独活', '石楠藤', '灵仙根', '刺五加'],
        category: '肝胆部类',
        function: '祛风湿，强筋骨',
        indication: '风湿痹痛，筋骨软弱'
    },
    {
        id: 'liver-11',
        medicines: ['橘核', '荔枝核'],
        category: '肝胆部类',
        function: '理气散结，止痛',
        indication: '肝气郁结，疝气睾丸肿痛'
    },
    {
        id: 'liver-12',
        medicines: ['茯苓', '木瓜'],
        category: '肝胆部类',
        function: '健脾利湿，舒筋活络',
        indication: '脾虚湿盛，筋脉拘挛'
    },
    {
        id: 'liver-13',
        medicines: ['川牛膝', '骨碎补'],
        category: '肝胆部类',
        function: '补肝肾，强筋骨，活血通经',
        indication: '肝肾不足，腰膝酸软'
    }
];

// 心肾类药对
const heartKidneyPairs = [
    {
        id: 'heart-01',
        medicines: ['瓜蒌壳', '薤白'],
        category: '心肾类',
        function: '通阳散结，宽胸化痰',
        indication: '胸痹心痛，痰浊阻滞'
    },
    {
        id: 'heart-02',
        medicines: ['上安桂', '葫芦巴'],
        category: '心肾类',
        function: '温肾散寒，引火归元',
        indication: '肾阳不足，虚阳上浮'
    },
    {
        id: 'heart-03',
        medicines: ['潞党参', '白晒参', '黄芪', '阿胶'],
        category: '心肾类',
        function: '大补元气，养血滋阴',
        indication: '气血两虚，体虚乏力'
    },
    {
        id: 'heart-04',
        medicines: ['砂仁', '益智仁'],
        category: '心肾类',
        function: '温脾暖肾，固精缩尿',
        indication: '脾肾阳虚，遗精尿频'
    },
    {
        id: 'heart-05',
        medicines: ['潞党参', '益智仁'],
        category: '心肾类',
        function: '健脾益气，温肾固精',
        indication: '脾肾两虚，神疲乏力'
    },
    {
        id: 'heart-06',
        medicines: ['巴戟天', '菟丝子'],
        category: '心肾类',
        function: '补肾助阳，固精缩尿',
        indication: '肾阳不足，腰膝酸软'
    },
    {
        id: 'heart-07',
        medicines: ['肉苁蓉', '宁枸杞'],
        alternatives: '山萸肉、益智仁、灵芝、黄精、沙苑子',
        category: '心肾类',
        function: '补肾益精，养肝明目',
        indication: '肝肾不足，精血亏虚'
    },
    {
        id: 'heart-08',
        medicines: ['熟地黄', '山萸肉'],
        category: '心肾类',
        function: '补肾填精，滋阴养血',
        indication: '肝肾阴虚，腰膝酸软'
    }
];

// 其它类药对
const otherPairs = [
    {
        id: 'other-01',
        medicines: ['白鲜皮', '地肤子'],
        category: '其它类',
        function: '清热燥湿，祛风止痒',
        indication: '湿热皮肤病，瘙痒'
    },
    {
        id: 'other-02',
        medicines: ['太子参', '北沙参'],
        alternatives: '知母、天花粉、生地黄',
        category: '其它类',
        function: '益气养阴，生津润燥',
        indication: '气阴两虚，口干咽燥'
    },
    {
        id: 'other-03',
        medicines: ['生蒲黄', '血余炭'],
        alternatives: '侧柏叶、白茅根',
        category: '其它类',
        function: '凉血止血，化瘀',
        indication: '血热出血，瘀血内停'
    },
    {
        id: 'other-04',
        medicines: ['金钱草', '海金沙', '车前子'],
        alternatives: '石韦、瞿麦',
        category: '其它类',
        function: '清热利湿，通淋排石',
        indication: '湿热淋证，结石'
    },
    {
        id: 'other-05',
        medicines: ['大泡参', '上安桂', '补骨脂'],
        category: '其它类',
        function: '补肾壮阳，温中止泻',
        indication: '肾阳不足，五更泄泻'
    },
    {
        id: 'other-06',
        medicines: ['桑螵蛸', '生黄精'],
        category: '其它类',
        function: '固精缩尿，补肾益精',
        indication: '肾虚遗精，小便频数'
    },
    {
        id: 'other-07',
        medicines: ['白檀香', '陈艾', '地肤子', '扁柏叶'],
        category: '其它类',
        function: '行气止痛，温经止血',
        indication: '寒凝气滞，出血'
    },
    {
        id: 'other-08',
        medicines: ['吴茱萸', '法半夏', '石菖蒲', '青皮'],
        category: '其它类',
        function: '温中降逆，化痰开窍',
        indication: '寒痰上逆，头痛呕吐'
    },
    {
        id: 'other-09',
        medicines: ['石菖蒲', '法半夏', '淫羊藿'],
        category: '其它类',
        function: '化痰开窍，温肾助阳',
        indication: '痰蒙心窍，肾阳不足'
    },
    {
        id: 'other-10',
        medicines: ['天花粉', '瞿麦', '羌活', '紫石英'],
        category: '其它类',
        function: '清热生津，祛风利湿',
        indication: '热盛津伤，风湿痹痛'
    },
    {
        id: 'other-11',
        medicines: ['参类', '天花粉', '瞿麦', '茯苓'],
        category: '其它类',
        function: '益气生津，利水渗湿',
        indication: '气虚津伤，水湿内停'
    },
    {
        id: 'other-12',
        medicines: ['制白附子', '京半夏', '浙贝母'],
        category: '其它类',
        function: '祛风化痰，散结止痛',
        indication: '风痰阻络，痰核瘰疬'
    },
    {
        id: 'other-13',
        medicines: ['桂枝', '官桂'],
        category: '其它类',
        function: '温经通阳，散寒止痛',
        indication: '阳虚寒凝，经脉不通'
    },
    {
        id: 'other-14',
        medicines: ['桂枝', '白茵陈'],
        category: '其它类',
        function: '温经解表，清热利湿',
        indication: '表里同病，湿热黄疸'
    },
    {
        id: 'other-15',
        medicines: ['桂枝', '官桂', '马槟仁'],
        category: '其它类',
        function: '温阳通脉，润肠通便',
        indication: '阳虚便秘'
    },
    {
        id: 'other-16',
        medicines: ['当归', '川芎'],
        category: '其它类',
        function: '活血行气，养血和血',
        indication: '血虚血瘀，月经不调'
    },
    {
        id: 'other-17',
        medicines: ['黄芪', '防风', '白术'],
        category: '其它类',
        function: '益气固表，健脾祛湿',
        indication: '气虚自汗，表虚易感'
    }
];

// 川乌法专用药对
const chuanwuPairs = [
    {
        id: 'chuanwu-01',
        medicines: ['杜仲', '松节', '狗脊'],
        category: '川乌法药对',
        function: '补肝肾，强筋骨，祛风湿',
        indication: '肝肾不足，风寒湿痹'
    },
    {
        id: 'chuanwu-02',
        medicines: ['陈皮', '法半夏', '土茯苓'],
        category: '川乌法药对',
        function: '健脾化痰，解毒除湿',
        indication: '脾虚痰湿，湿毒内蕴'
    },
    {
        id: 'chuanwu-03',
        medicines: ['清半夏', '硃茯神'],
        category: '川乌法药对',
        function: '化痰降逆，宁心安神',
        indication: '痰浊上扰，心神不宁'
    },
    {
        id: 'chuanwu-04',
        medicines: ['透骨草', '补骨脂', '骨碎补'],
        category: '川乌法药对',
        function: '祛风除湿，补肾壮骨',
        indication: '风湿痹痛，肾虚骨弱'
    },
    {
        id: 'chuanwu-05',
        medicines: ['鹿角片', '水牛角', '肉苁蓉', '紫石英'],
        category: '川乌法药对',
        function: '温阳补肾，镇惊安神',
        indication: '肾阳不足，心神不宁'
    },
    {
        id: 'chuanwu-06',
        medicines: ['石菖蒲', '独活', '蒲公英'],
        category: '川乌法药对',
        function: '化痰开窍，祛风解毒',
        indication: '痰浊蒙窍，风湿热毒'
    },
    {
        id: 'chuanwu-07',
        medicines: ['鹿角片', '龟板'],
        category: '川乌法药对',
        function: '温阳补肾，滋阴潜阳',
        indication: '肾阴阳两虚'
    },
    {
        id: 'chuanwu-08',
        medicines: ['吴茱萸', '茵陈'],
        category: '川乌法药对',
        function: '温肝散寒，清热利湿',
        indication: '肝寒湿热并存'
    },
    {
        id: 'chuanwu-09',
        medicines: ['天花粉', '瞿麦', '升麻', '鳖甲', '硫黄'],
        category: '川乌法药对',
        function: '清热解毒，软坚散结，温肾助阳',
        indication: '热毒瘀结，肾阳不足'
    },
    {
        id: 'chuanwu-10',
        medicines: ['独活', '炒车前子', '云苓'],
        category: '川乌法药对',
        function: '祛风除湿，利水渗湿',
        indication: '风湿水肿'
    },
    {
        id: 'chuanwu-11',
        medicines: ['白芷', '天麻', '徐长卿'],
        category: '川乌法药对',
        function: '祛风止痛，平肝息风',
        indication: '风邪头痛，肝风内动'
    }
];

// 合并所有药对
const allHerbPairs = [
    ...basicPairs,
    ...headPairs,
    ...lungPairs,
    ...spleenPairs,
    ...liverPairs,
    ...heartKidneyPairs,
    ...otherPairs,
    ...chuanwuPairs
];

// 按分类获取药对
function getHerbPairsByCategory(category) {
    return allHerbPairs.filter(pair => pair.category === category);
}

// 根据ID获取药对
function getHerbPairById(id) {
    return allHerbPairs.find(pair => pair.id === id);
}

// 搜索药对（按药名或功效）
function searchHerbPairs(keyword) {
    return allHerbPairs.filter(pair =>
        pair.medicines.some(med => med.includes(keyword)) ||
        pair.function.includes(keyword) ||
        pair.indication.includes(keyword)
    );
}

// 获取所有药对分类
function getAllCategories() {
    return [...new Set(allHerbPairs.map(pair => pair.category))];
}

// 获取所有药对
function getAllHerbPairs() {
    return allHerbPairs;
}

// 导出
const herbPairDatabase = {
    basicPairs,
    headPairs,
    lungPairs,
    spleenPairs,
    liverPairs,
    heartKidneyPairs,
    otherPairs,
    chuanwuPairs,
    allHerbPairs
};
