/**
 * 扶阳医学脉法诊断数据库
 * 基于中医经典脉学理论和中原扶阳派临床经验
 */

const pulseTypes = [
    // ========== 浮沉类（脉位） ==========
    {
        id: 'pulse-01',
        name: '浮脉',
        category: '浮沉类',
        position: '浮',
        description: '轻按即得，重按反减',
        characteristic: '脉位表浅，如水漂木',
        clinicalMeaning: '主表证、虚证',
        relatedSyndromes: ['阳虚证', '表寒证'],
        relatedTongue: ['舌淡白', '舌体胖'],
        treatment: '桂枝法',
        precaution: '浮而无力为阳虚，浮而有力为表实'
    },
    {
        id: 'pulse-02',
        name: '沉脉',
        category: '浮沉类',
        position: '沉',
        description: '轻按不应，重按始得',
        characteristic: '脉位深沉，如石沉水',
        clinicalMeaning: '主里证、阳虚',
        relatedSyndromes: ['阳虚证', '肾阳虚衰', '阳虚水泛'],
        relatedTongue: ['舌淡胖', '舌苔白滑'],
        treatment: '附子法',
        precaution: '沉而无力为阳虚，沉而有力为里实'
    },
    {
        id: 'pulse-03',
        name: '迟脉',
        category: '迟数类',
        rate: '迟',
        description: '一息不足四至（每分钟少于60次）',
        characteristic: '脉来缓慢，如流水徐行',
        clinicalMeaning: '主寒证、阳虚',
        relatedSyndromes: ['阳虚证', '阳虚阴盛', '阴寒内盛'],
        relatedTongue: ['舌淡白', '舌苔白厚'],
        treatment: '附子法',
        precaution: '迟而有力为寒实，迟而无力为阳虚'
    },
    {
        id: 'pulse-04',
        name: '数脉',
        category: '迟数类',
        rate: '数',
        description: '一息五至以上（每分钟90-120次）',
        characteristic: '脉来急促，如疾步快走',
        clinicalMeaning: '主热证、阴虚阳浮',
        relatedSyndromes: ['阴虚阳浮', '上热下寒', '离火不降'],
        relatedTongue: ['舌红', '舌苔黄'],
        treatment: '非附桂法',
        precaution: '数而有力为实热，数而无力为虚热'
    },

    // ========== 虚实类（脉力） ==========
    {
        id: 'pulse-05',
        name: '虚脉',
        category: '虚实类',
        strength: '虚',
        description: '三部脉举按均无力',
        characteristic: '脉形虚软，按之空虚',
        clinicalMeaning: '主气血两虚、阳虚',
        relatedSyndromes: ['气血两虚证', '阳虚证', '精亏阳弱'],
        relatedTongue: ['舌淡白', '舌体瘦薄'],
        treatment: '附子法',
        precaution: '虚脉常见于久病体弱、失血过多'
    },
    {
        id: 'pulse-06',
        name: '实脉',
        category: '虚实类',
        strength: '实',
        description: '三部脉举按均有力',
        characteristic: '脉形充实，按之有力',
        clinicalMeaning: '主实证、邪盛正实',
        relatedSyndromes: ['阴盛格阳', '阳明不降'],
        relatedTongue: ['舌苔厚腻', '舌体壮'],
        treatment: '桂枝法或非附桂法',
        precaution: '实脉需辨虚实，防止实中夹虚'
    },
    {
        id: 'pulse-07',
        name: '洪脉',
        category: '虚实类',
        strength: '实',
        description: '脉来极大，如波涛汹涌',
        characteristic: '来盛去衰，指下满溢',
        clinicalMeaning: '主热盛、虚阳外越',
        relatedSyndromes: ['阴虚伴虚阳外越', '离火不降'],
        relatedTongue: ['舌红', '舌苔黄干'],
        treatment: '非附桂法',
        precaution: '洪而有力为实热，洪而无根为虚阳浮越'
    },
    {
        id: 'pulse-08',
        name: '细脉',
        category: '虚实类',
        strength: '虚',
        description: '脉细如线，应指明显',
        characteristic: '脉形细小，如线如丝',
        clinicalMeaning: '主气血不足、阳虚',
        relatedSyndromes: ['气血两虚证', '阳虚证', '精亏阳弱'],
        relatedTongue: ['舌淡', '舌体瘦'],
        treatment: '附子法',
        precaution: '细脉多见于虚证，需补养气血'
    },
    {
        id: 'pulse-09',
        name: '微脉',
        category: '虚实类',
        strength: '虚',
        description: '极细极软，若有若无',
        characteristic: '似有似无，欲绝非绝',
        clinicalMeaning: '主阳气衰微、气血大虚',
        relatedSyndromes: ['心阳虚衰', '阳虚证', '精亏阳弱'],
        relatedTongue: ['舌淡白', '舌体胖大'],
        treatment: '附子法',
        precaution: '危重脉象，需回阳救逆'
    },

    // ========== 长短类（脉的长度） ==========
    {
        id: 'pulse-10',
        name: '长脉',
        category: '长短类',
        description: '脉动应指的范围超过寸关尺三部',
        characteristic: '首尾端直，如按琴弦',
        clinicalMeaning: '主阳气有余、肝气偏旺',
        relatedSyndromes: ['肝气不畅', '阳明不降'],
        relatedTongue: ['舌红', '舌边红'],
        treatment: '桂枝法',
        precaution: '长而和缓为正常，长而弦硬为病脉'
    },
    {
        id: 'pulse-11',
        name: '短脉',
        category: '长短类',
        description: '脉动应指的范围不足寸关尺三部',
        characteristic: '首尾俱短，不能满部',
        clinicalMeaning: '主气虚、气滞',
        relatedSyndromes: ['阳虚证', '气血两虚证'],
        relatedTongue: ['舌淡', '舌体小'],
        treatment: '附子法',
        precaution: '短脉多主虚证，需补气温阳'
    },

    // ========== 滑涩类（脉的流利度） ==========
    {
        id: 'pulse-12',
        name: '滑脉',
        category: '滑涩类',
        description: '往来流利，如盘走珠',
        characteristic: '应指圆滑，如珠滚玉盘',
        clinicalMeaning: '主痰湿、食积、实热',
        relatedSyndromes: ['阳虚阴盛，痰湿淤堵', '中焦不运'],
        relatedTongue: ['舌苔厚腻', '舌体胖'],
        treatment: '桂枝法或附子法',
        precaution: '滑脉在孕妇为正常，在病人为痰湿'
    },
    {
        id: 'pulse-13',
        name: '涩脉',
        category: '滑涩类',
        description: '往来艰涩不畅，如轻刀刮竹',
        characteristic: '细而迟，往来艰难',
        clinicalMeaning: '主血虚、气滞、血瘀',
        relatedSyndromes: ['气血两虚证', '阳虚阴盛，血脉瘀滞'],
        relatedTongue: ['舌淡紫', '舌有瘀斑'],
        treatment: '附子法',
        precaution: '涩脉多见于瘀血、精伤'
    },

    // ========== 弦紧类 ==========
    {
        id: 'pulse-14',
        name: '弦脉',
        category: '弦紧类',
        description: '端直以长，如按琴弦',
        characteristic: '脉体强劲，如按弓弦',
        clinicalMeaning: '主肝胆病、痛证、痰饮',
        relatedSyndromes: ['肝气不畅', '阳虚阴盛', '心肾不交'],
        relatedTongue: ['舌红', '舌边红'],
        treatment: '桂枝法',
        precaution: '弦脉多见于肝病、疼痛'
    },
    {
        id: 'pulse-15',
        name: '紧脉',
        category: '弦紧类',
        description: '脉来绷急，如转绳索',
        characteristic: '左右弹指，如绞绳',
        clinicalMeaning: '主寒证、痛证',
        relatedSyndromes: ['阴寒内盛，经络不畅', '阳虚阴盛'],
        relatedTongue: ['舌淡白', '舌苔白'],
        treatment: '附子法',
        precaution: '紧脉主寒主痛，需温阳散寒'
    },

    // ========== 濡弱类 ==========
    {
        id: 'pulse-16',
        name: '濡脉',
        category: '濡弱类',
        strength: '虚',
        position: '浮',
        description: '浮而细软，如絮浮水',
        characteristic: '轻按即得，重按不足',
        clinicalMeaning: '主虚证、湿困',
        relatedSyndromes: ['气血两虚证', '阳虚水泛'],
        relatedTongue: ['舌淡胖', '舌苔白滑'],
        treatment: '附子法',
        precaution: '濡脉多见于虚弱、湿邪'
    },
    {
        id: 'pulse-17',
        name: '弱脉',
        category: '濡弱类',
        strength: '虚',
        position: '沉',
        description: '沉而细软，重按无力',
        characteristic: '沉细无力，极软',
        clinicalMeaning: '主气血不足、阳虚',
        relatedSyndromes: ['阳虚证', '气血两虚证', '肾阳虚衰'],
        relatedTongue: ['舌淡白', '舌体瘦'],
        treatment: '附子法',
        precaution: '弱脉为虚证，需大补元阳'
    },

    // ========== 革芤类 ==========
    {
        id: 'pulse-18',
        name: '革脉',
        category: '革芤类',
        description: '浮大中空，如按鼓皮',
        characteristic: '外急内虚，弦而搏指',
        clinicalMeaning: '主亡血、失精、半产',
        relatedSyndromes: ['精亏阳弱', '气血两虚证'],
        relatedTongue: ['舌淡', '舌体瘦'],
        treatment: '附子法',
        precaution: '革脉多见于失血、精伤'
    },
    {
        id: 'pulse-19',
        name: '芤脉',
        category: '革芤类',
        description: '浮大中空，如按葱管',
        characteristic: '两边实中间空',
        clinicalMeaning: '主失血、伤阴',
        relatedSyndromes: ['气血两虚证', '阴虚证'],
        relatedTongue: ['舌淡', '舌体瘦'],
        treatment: '非附桂法',
        precaution: '芤脉主失血，需养血滋阴'
    },

    // ========== 动促结代类（节律异常） ==========
    {
        id: 'pulse-20',
        name: '动脉',
        category: '动促结代类',
        description: '脉短而滑，厥厥动摇',
        characteristic: '如豆在关上跳动',
        clinicalMeaning: '主惊恐、痛证',
        relatedSyndromes: ['心肾不交', '肝气不畅'],
        relatedTongue: ['舌尖红', '舌质红'],
        treatment: '桂枝法',
        precaution: '动脉多见于惊恐、疼痛'
    },
    {
        id: 'pulse-21',
        name: '促脉',
        category: '动促结代类',
        rate: '数',
        description: '脉来数而时有一止，止无定数',
        characteristic: '数中时止，不能自还',
        clinicalMeaning: '主阳盛实热、气血瘀滞',
        relatedSyndromes: ['阴虚伴虚阳外越', '离火不降'],
        relatedTongue: ['舌红', '舌苔黄'],
        treatment: '非附桂法',
        precaution: '促脉主热主瘀，需清热活血'
    },
    {
        id: 'pulse-22',
        name: '结脉',
        category: '动促结代类',
        rate: '迟',
        description: '脉来缓而时有一止，止无定数',
        characteristic: '缓中时止，不能自还',
        clinicalMeaning: '主阴盛气结、寒痰血瘀',
        relatedSyndromes: ['阳虚阴盛', '阴寒内盛'],
        relatedTongue: ['舌淡紫', '舌苔白厚'],
        treatment: '附子法',
        precaution: '结脉主寒主瘀，需温阳化瘀'
    },
    {
        id: 'pulse-23',
        name: '代脉',
        category: '动促结代类',
        description: '脉来一止，止有定数，良久复来',
        characteristic: '缓而中止，不能自还，止有定数',
        clinicalMeaning: '主脏气衰微、跌打损伤',
        relatedSyndromes: ['心阳虚衰', '阳虚证'],
        relatedTongue: ['舌淡白', '舌体胖'],
        treatment: '附子法',
        precaution: '代脉为危重脉象，需回阳救逆'
    },

    // ========== 散疾类 ==========
    {
        id: 'pulse-24',
        name: '散脉',
        category: '散疾类',
        description: '浮散无根，至数不齐',
        characteristic: '浮而散漫，按之无力',
        clinicalMeaning: '主元气离散、脏气将绝',
        relatedSyndromes: ['心阳虚衰', '肾阳虚衰', '精亏阳弱'],
        relatedTongue: ['舌淡白', '舌体瘦'],
        treatment: '附子法',
        precaution: '散脉为危重脉象，元气欲脱'
    },
    {
        id: 'pulse-25',
        name: '疾脉',
        category: '散疾类',
        rate: '数',
        description: '脉来急疾，一息七八至',
        characteristic: '脉来极快，如疾风骤雨',
        clinicalMeaning: '主阳极阴竭、虚阳浮越',
        relatedSyndromes: ['阴虚伴虚阳外越'],
        relatedTongue: ['舌红绛', '舌少苔'],
        treatment: '非附桂法',
        precaution: '疾脉为危重脉象，阴阳离决'
    },

    // ========== 牢伏类 ==========
    {
        id: 'pulse-26',
        name: '牢脉',
        category: '牢伏类',
        position: '沉',
        strength: '实',
        description: '沉而实大弦长，坚牢不移',
        characteristic: '脉沉而有力，按之不移',
        clinicalMeaning: '主阴寒内实、疝气积聚',
        relatedSyndromes: ['阴盛格阳', '阴寒内盛'],
        relatedTongue: ['舌淡紫', '舌苔白厚'],
        treatment: '附子法',
        precaution: '牢脉主阴寒内盛'
    },
    {
        id: 'pulse-27',
        name: '伏脉',
        category: '牢伏类',
        position: '沉',
        description: '重按推筋至骨始得',
        characteristic: '脉伏于筋下，推筋着骨始得',
        clinicalMeaning: '主邪闭、厥证',
        relatedSyndromes: ['阳虚证', '阴盛格阳'],
        relatedTongue: ['舌淡白', '舌体胖'],
        treatment: '附子法',
        precaution: '伏脉主邪盛内闭或阳气衰微'
    },

    // ========== 濡脉（补充） ==========
    {
        id: 'pulse-28',
        name: '缓脉',
        category: '和缓类',
        rate: '正常',
        description: '一息四至，往来和缓',
        characteristic: '不疾不徐，从容和缓',
        clinicalMeaning: '主平脉、脾虚湿盛',
        relatedSyndromes: ['正常脉象（无病）', '中焦不运（有病时）'],
        relatedTongue: ['舌淡红', '舌苔薄白'],
        treatment: '桂枝法',
        precaution: '缓脉无病为平脉，有病主脾虚湿盛'
    }
];

// 常见脉象组合及其临床意义
const pulseCombo = [
    {
        name: '浮数脉',
        pulses: ['浮脉', '数脉'],
        meaning: '表热证',
        syndromes: ['上热下寒'],
        treatment: '桂枝法或非附桂法',
        precaution: '需辨虚实，防止误用'
    },
    {
        name: '浮迟脉',
        pulses: ['浮脉', '迟脉'],
        meaning: '表寒证',
        syndromes: ['阳虚证', '表寒证'],
        treatment: '桂枝法',
        precaution: '温阳解表'
    },
    {
        name: '沉迟脉',
        pulses: ['沉脉', '迟脉'],
        meaning: '里寒证、阳虚',
        syndromes: ['阳虚证', '肾阳虚衰', '阴寒内盛'],
        treatment: '附子法',
        precaution: '大补元阳，回阳救逆'
    },
    {
        name: '沉细脉',
        pulses: ['沉脉', '细脉'],
        meaning: '阳虚、气血不足',
        syndromes: ['阳虚证', '气血两虚证'],
        treatment: '附子法',
        precaution: '温阳补气血'
    },
    {
        name: '沉弱脉',
        pulses: ['沉脉', '弱脉'],
        meaning: '阳虚、肾虚',
        syndromes: ['肾阳虚衰', '阳虚证'],
        treatment: '附子法',
        precaution: '温补肾阳'
    },
    {
        name: '弦细脉',
        pulses: ['弦脉', '细脉'],
        meaning: '肝郁血虚',
        syndromes: ['肝气不畅', '气血两虚证'],
        treatment: '桂枝法',
        precaution: '疏肝养血'
    },
    {
        name: '弦数脉',
        pulses: ['弦脉', '数脉'],
        meaning: '肝火、肝阳上亢',
        syndromes: ['离火不降', '上热下寒'],
        treatment: '非附桂法',
        precaution: '平肝降火'
    },
    {
        name: '滑数脉',
        pulses: ['滑脉', '数脉'],
        meaning: '痰热、食积化热',
        syndromes: ['中焦不运', '阳明不降'],
        treatment: '桂枝法或非附桂法',
        precaution: '化痰清热'
    },
    {
        name: '细数脉',
        pulses: ['细脉', '数脉'],
        meaning: '阴虚内热',
        syndromes: ['阴虚证', '阴虚伴虚阳外越'],
        treatment: '非附桂法',
        precaution: '滋阴降火'
    },
    {
        name: '沉紧脉',
        pulses: ['沉脉', '紧脉'],
        meaning: '里寒痛证',
        syndromes: ['阴寒内盛', '阳虚阴盛'],
        treatment: '附子法',
        precaution: '温里散寒止痛'
    }
];

// 危重脉象（真脏脉）
const criticalPulses = [
    {
        name: '雀啄脉',
        description: '连续急促三五至，随后一止，如雀啄食',
        danger: '极危重',
        meaning: '胃气将绝',
        treatment: '急需回阳救逆',
        formula: '附子法'
    },
    {
        name: '屋漏脉',
        description: '脉来极慢，良久一至，如屋漏水滴',
        danger: '极危重',
        meaning: '肾气将绝',
        treatment: '急需回阳救逆',
        formula: '附子法'
    },
    {
        name: '弹石脉',
        description: '脉来坚硬，如弹石',
        danger: '极危重',
        meaning: '肾精将绝',
        treatment: '急需回阳救逆',
        formula: '附子法'
    },
    {
        name: '解索脉',
        description: '脉来散乱无序，如解乱绳',
        danger: '极危重',
        meaning: '脏气离散',
        treatment: '急需回阳救逆',
        formula: '附子法'
    },
    {
        name: '虾游脉',
        description: '脉来如虾游走，忽然一跃而去',
        danger: '极危重',
        meaning: '肝气将绝',
        treatment: '急需回阳救逆',
        formula: '附子法'
    },
    {
        name: '鱼翔脉',
        description: '脉来如鱼在水中游动，头尾摇摆',
        danger: '极危重',
        meaning: '肾气将绝',
        treatment: '急需回阳救逆',
        formula: '附子法'
    }
];

// 脉象与24种证型的对应关系
const pulseToSyndrome = {
    '阳虚证': ['沉脉', '迟脉', '细脉', '弱脉', '微脉', '沉迟', '沉弱', '沉细'],
    '阴虚证': ['细数', '数脉', '细脉'],
    '阴阳两虚证': ['沉细', '细弱', '虚脉'],
    '气血两虚证': ['细脉', '虚脉', '濡脉', '弱脉', '涩脉'],
    '阴盛阳衰': ['沉迟', '沉脉', '迟脉'],
    '阴寒内盛，经络不畅': ['紧脉', '沉紧', '弦紧'],
    '阳虚阴盛，痰湿淤堵': ['滑脉', '沉滑', '弦滑'],
    '阳虚水泛': ['沉脉', '濡脉', '沉迟'],
    '阳虚阴盛，血脉瘀滞': ['涩脉', '弦涩', '沉涩'],
    '阳虚阴盛，气化失调': ['弦脉', '沉弦'],
    '上热下寒': ['浮数', '数脉'],
    '心肾不交': ['数脉', '弦数', '细数'],
    '阴虚伴虚阳外越': ['洪数', '数脉', '细数'],
    '中焦不运': ['滑脉', '缓脉', '弦滑'],
    '阴盛格阳': ['沉伏', '牢脉'],
    '肝气不畅': ['弦脉', '弦细'],
    '离火不降': ['弦数', '数脉'],
    '阳明不降': ['滑数', '洪数', '实脉'],
    '心阳虚衰': ['微脉', '代脉', '结脉'],
    '肺气不降': ['浮数', '浮脉'],
    '肾阳虚衰': ['沉弱', '沉细', '沉迟'],
    '阳不入阴': ['弦数', '数脉'],
    '精亏阳弱': ['细脉', '弱脉', '微脉', '革脉'],
    '阴阳两虚': ['沉细', '细弱', '虚脉']
};

// 根据脉象名称获取详细信息
function getPulseByName(pulseName) {
    return pulseTypes.find(p => p.name === pulseName);
}

// 根据脉象ID获取详细信息
function getPulseById(pulseId) {
    return pulseTypes.find(p => p.id === pulseId);
}

// 根据类别获取脉象
function getPulsesByCategory(category) {
    return pulseTypes.filter(p => p.category === category);
}

// 获取所有脉象
function getAllPulses() {
    return pulseTypes;
}

// 获取所有脉象类别
function getPulseCategories() {
    const categories = [...new Set(pulseTypes.map(p => p.category))];
    return categories;
}

// 搜索脉象
function searchPulses(keyword) {
    return pulseTypes.filter(p =>
        p.name.includes(keyword) ||
        p.description.includes(keyword) ||
        p.clinicalMeaning.includes(keyword)
    );
}

// 根据证型推荐脉象
function getPulsesBySyndrome(syndrome) {
    const pulseNames = pulseToSyndrome[syndrome] || [];
    return pulseNames.map(name => getPulseByName(name)).filter(p => p !== undefined);
}

// 根据脉象组合推荐证型
function getSyndromesByPulses(selectedPulses) {
    const matchedSyndromes = [];

    for (const [syndrome, pulses] of Object.entries(pulseToSyndrome)) {
        const hasMatch = pulses.some(pulse => {
            return selectedPulses.some(selected =>
                pulse === selected || pulse.includes(selected) || selected.includes(pulse)
            );
        });

        if (hasMatch) {
            matchedSyndromes.push(syndrome);
        }
    }

    return matchedSyndromes;
}

// 获取脉象组合信息
function getPulseComboInfo(pulse1, pulse2) {
    const comboName1 = `${pulse1}${pulse2}`;
    const comboName2 = `${pulse2}${pulse1}`;

    return pulseCombo.find(c =>
        c.name.includes(pulse1) && c.name.includes(pulse2)
    );
}

// 检查是否为危重脉象
function checkCriticalPulse(pulseName) {
    const dangerousPulses = ['散脉', '疾脉', '代脉', '微脉'];
    const isCritical = dangerousPulses.includes(pulseName);

    if (isCritical) {
        return {
            critical: true,
            warning: `${pulseName}为危重脉象，提示元气衰微或脏气将绝，需立即回阳救逆！`,
            treatment: '附子法',
            urgency: 'high'
        };
    }

    return { critical: false };
}

// 获取所有常见脉象组合
function getAllPulseCombos() {
    return pulseCombo;
}

// 获取所有危重脉象
function getCriticalPulses() {
    return criticalPulses;
}
