/**
 * 扶阳医学外治法处方数据库
 * 基于中原火神平台修改意见203.docx
 */

const externalTreatments = [
    {
        id: 'ext-01',
        symptom: '苹果舌',
        method: '剪舌系韧带，开背通督脉',
        techniques: ['剪舌系韧带', '开背通督脉'],
        indication: '先天性不足，舌系短缩',
        precaution: '需专业医师操作'
    },
    {
        id: 'ext-02',
        symptom: '舌中线弯曲',
        method: '需要正骨，调整脊柱',
        techniques: ['正骨', '调整脊柱'],
        indication: '脊柱侧弯，气血不畅',
        precaution: '正骨需专业正骨师'
    },
    {
        id: 'ext-03',
        symptom: '骨盆左右旋转',
        method: '正骨或帮助练习压腿',
        techniques: ['正骨', '压腿训练'],
        indication: '骨盆旋转，下肢不等长',
        precaution: '可配合功能锻炼'
    },
    {
        id: 'ext-04',
        symptom: '骨盆前倾',
        method: '练仰卧起坐',
        techniques: ['仰卧起坐', '腹肌训练'],
        indication: '骨盆前倾，腰椎过伸',
        precaution: '循序渐进，避免腰部损伤'
    },
    {
        id: 'ext-05',
        symptom: '骨盆后倾',
        method: '练燕飞动作',
        techniques: ['燕飞', '腰背肌训练'],
        indication: '骨盆后倾，腰背无力',
        precaution: '动作标准，避免颈部过伸'
    },
    {
        id: 'ext-06',
        symptom: '寒湿体质',
        method: '艾灸扶阳',
        techniques: ['艾灸'],
        indication: '阳虚寒湿，畏寒肢冷',
        acupoints: ['神阙', '关元', '命门', '足三里', '三阴交'],
        precaution: '注意防烫，孕妇慎用'
    },
    {
        id: 'ext-07',
        symptom: '舌中线有横纹',
        method: '督脉刮痧、艾灸疏通督脉、八卦挑针、打水针',
        techniques: ['督脉刮痧', '艾灸疏通督脉', '八卦挑针', '打水针'],
        indication: '督脉不通，气机不畅',
        acupoints: ['大椎', '至阳', '命门', '腰阳关'],
        precaution: '刮痧力度适中，水针需无菌操作'
    },
    {
        id: 'ext-08',
        symptom: '布袋舌',
        method: '八卦挑针、打开长强穴',
        techniques: ['八卦挑针', '长强穴治疗'],
        indication: '能量聚集头部，下焦瘀滞',
        acupoints: ['长强', '百会'],
        precaution: '挑针需专业医师，注意消毒'
    },
    {
        id: 'ext-09',
        symptom: '三角舌',
        method: '疏通任督二脉，后面大椎，前面膻中，右胛骨部',
        techniques: ['疏通任督二脉', '刮痧', '按摩'],
        indication: '气机聚集头顶无法下降',
        acupoints: ['大椎', '膻中', '右侧肩胛骨周围'],
        precaution: '配合呼吸引导'
    },
    {
        id: 'ext-10',
        symptom: '下焦隆起',
        method: '疏通长强穴，艾灸会阴或八髎穴',
        techniques: ['艾灸'],
        indication: '下焦气滞，小腹隆起',
        acupoints: ['会阴', '八髎穴'],
        precaution: '会阴部位艾灸需注意温度'
    },
    {
        id: 'ext-11',
        symptom: '下焦凹陷明显',
        method: '注射鹿茸精、胎盘',
        techniques: ['穴位注射'],
        indication: '下焦虚寒，精气不足',
        acupoints: ['关元', '气海', '肾俞'],
        precaution: '需医师执业资质，严格无菌'
    }
];

// 根据症状获取外治法
function getExternalTreatmentBySymptom(symptom) {
    return externalTreatments.find(t => t.symptom === symptom);
}

// 根据ID获取外治法
function getExternalTreatmentById(id) {
    return externalTreatments.find(t => t.id === id);
}

// 搜索外治法
function searchExternalTreatments(keyword) {
    return externalTreatments.filter(t =>
        t.symptom.includes(keyword) ||
        t.method.includes(keyword) ||
        t.indication.includes(keyword)
    );
}

// 获取所有外治法
function getAllExternalTreatments() {
    return externalTreatments;
}
