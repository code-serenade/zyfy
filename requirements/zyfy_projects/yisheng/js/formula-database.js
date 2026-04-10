/**
 * 扶阳派方剂数据库
 * 包含妇科三法、男性扶阳三法、更年期三法
 * 基于中原火神平台修改意见203.docx
 */

// 妇科三法 - 系列1（体重指数【身高－100＝标准体重】范围内，血压、心律正常者）
const gynecologySeries1 = {
    name: '妇科三法（标准体重系列）',
    description: '适用于体重指数【身高－100＝标准体重】范围内，血压、心律正常者',
    formulas: [
        {
            id: 'fuke-s1-f1',
            name: '月经前期方',
            indication: '月经前期调理',
            note: '如果睡眠不佳可调为硃茯神法，胃不好调为四合汤法',
            medicines: [
                { name: '桂枝', dose: '15g', role: '君' },
                { name: '苍术', dose: '15g', role: '臣' },
                { name: '生姜', dose: '30g', role: '臣' },
                { name: '小茴香', dose: '15g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '陈皮', dose: '15g', role: '佐' },
                { name: '法半夏', dose: '20g', role: '佐' },
                { name: '硃茯神', dose: '30g', role: '臣' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '白芷', dose: '15g', role: '佐' },
                { name: '茵陈', dose: '30g', role: '佐' }
            ]
        },
        {
            id: 'fuke-s1-f2',
            name: '月经期方（向下疏通）',
            indication: '月经期，向下疏通',
            note: '根据情况调整君药，或者其他用药',
            medicines: [
                { name: '桂枝', dose: '15g', role: '君' },
                { name: '制川乌', dose: '15g', role: '君', precaution: '先煎' },
                { name: '炮姜', dose: '30g', role: '臣' },
                { name: '小茴香', dose: '20g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '青皮', dose: '10g', role: '佐' },
                { name: '杜仲', dose: '15g', role: '佐' },
                { name: '当归', dose: '15g', role: '臣' },
                { name: '川芎', dose: '15g', role: '佐' },
                { name: '吴茱萸', dose: '10g', role: '佐' },
                { name: '香附', dose: '15g', role: '佐' },
                { name: '郁金', dose: '15g', role: '佐' },
                { name: '怀牛膝', dose: '20g', role: '佐' },
                { name: '仙鹤草', dose: '20g', role: '佐' },
                { name: '乌药', dose: '15g', role: '佐' }
            ]
        },
        {
            id: 'fuke-s1-f3',
            name: '月经后期川乌法',
            indication: '月经后期调理',
            note: '前两味药先煎1小时',
            medicines: [
                { name: '制川乌', dose: '20g', role: '君', precaution: '先煎1小时' },
                { name: '制附片', dose: '20g', role: '君', precaution: '先煎1小时' },
                { name: '生黄芪', dose: '45g', role: '臣' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '丹参', dose: '20g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '杜仲', dose: '15g', role: '佐' },
                { name: '松节', dose: '15g', role: '佐' },
                { name: '天花粉', dose: '15g', role: '佐' },
                { name: '瞿麦', dose: '15g', role: '佐' },
                { name: '羌活', dose: '15g', role: '佐' },
                { name: '紫石英', dose: '45g', role: '佐' },
                { name: '石菖蒲', dose: '15g', role: '佐' },
                { name: '独活', dose: '15g', role: '佐' },
                { name: '蒲公英', dose: '10g', role: '佐' }
            ]
        },
        {
            id: 'fuke-s1-f4',
            name: '月经后期大补气血方',
            indication: '月经后期，大补气血',
            note: '根据患者体质可以调整君药',
            medicines: [
                { name: '制附片', dose: '30g', role: '君', precaution: '先煎一小时' },
                { name: '桂技', dose: '15g', role: '臣' },
                { name: '生白术', dose: '15g', role: '臣' },
                { name: '仙灵脾', dose: '20g', role: '佐' },
                { name: '生姜', dose: '30g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '陈皮', dose: '15g', role: '佐' },
                { name: '法半夏', dose: '20g', role: '佐' },
                { name: '硃茯神', dose: '30g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '瓜蒌壳', dose: '30g', role: '佐' },
                { name: '薤白', dose: '15g', role: '佐' },
                { name: '丹参', dose: '30g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '鹿角片', dose: '30g', role: '佐' }
            ]
        }
    ]
};

// 妇科三法 - 系列2（肥胖、失眠、高血压等虚阳外越患者）
const gynecologySeries2 = {
    name: '妇科三法（虚阳外越系列）',
    description: '适用于肥胖、失眠、高血压等虚阳外越的患者',
    formulas: [
        {
            id: 'fuke-s2-f1',
            name: '月经前期方',
            indication: '月经前期调理（虚阳外越）',
            medicines: [
                { name: '丹参', dose: '20g', role: '君' },
                { name: '檀香', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '生姜', dose: '30g', role: '臣' },
                { name: '百合', dose: '15g', role: '佐' },
                { name: '乌药', dose: '15g', role: '佐' },
                { name: '良姜', dose: '15g', role: '佐' },
                { name: '香附', dose: '15g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '臣' },
                { name: '瓜蒌皮', dose: '15g', role: '佐' },
                { name: '薤白', dose: '15g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '生铁落', dose: '30g', role: '佐' }
            ]
        },
        {
            id: 'fuke-s2-f2',
            name: '月经期方',
            indication: '月经期调理（虚阳外越）',
            medicines: [
                { name: '朱茯神', dose: '30g', role: '君' },
                { name: '制川乌', dose: '15g', role: '臣', precaution: '先煎' },
                { name: '生姜', dose: '30g', role: '臣' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '小茴香', dose: '20g', role: '佐' },
                { name: '杜仲', dose: '20g', role: '佐' },
                { name: '当归', dose: '15g', role: '佐' },
                { name: '川芎', dose: '10g', role: '佐' },
                { name: '吴茱萸', dose: '10g', role: '佐' },
                { name: '郁金', dose: '15g', role: '佐' },
                { name: '重楼', dose: '15g', role: '佐' },
                { name: '硫黄', dose: '15g', role: '佐' },
                { name: '怀牛膝', dose: '10g', role: '佐' },
                { name: '仙鹤草', dose: '15g', role: '佐' },
                { name: '蛇床子', dose: '15g', role: '佐' }
            ]
        },
        {
            id: 'fuke-s2-f3',
            name: '月经后期处方1',
            indication: '月经后期调理方案1',
            medicines: [
                { name: '制川乌', dose: '15g', role: '君', precaution: '先煎' },
                { name: '制附子', dose: '15g', role: '君', precaution: '先煎' },
                { name: '黄芪', dose: '40g', role: '臣' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '益母草', dose: '15g', role: '佐' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '威灵仙', dose: '15g', role: '佐' },
                { name: '茵陈', dose: '30g', role: '佐' },
                { name: '酒大黄', dose: '30g', role: '佐' },
                { name: '硫黄', dose: '30g', role: '佐' },
                { name: '朱茯神', dose: '30g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '生铁落', dose: '40g', role: '佐' }
            ]
        },
        {
            id: 'fuke-s2-f4',
            name: '月经后期处方2',
            indication: '月经后期调理方案2',
            medicines: [
                { name: '生附子', dose: '45g', role: '君', precaution: '先煎' },
                { name: '制川乌', dose: '15g', role: '君', precaution: '先煎' },
                { name: '硫黄', dose: '30g', role: '佐' },
                { name: '生姜', dose: '50g', role: '臣' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '山萸肉', dose: '20g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '全瓜蒌', dose: '30g', role: '佐' },
                { name: '薤白', dose: '15g', role: '佐' },
                { name: '阿胶', dose: '10g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '黄芪', dose: '40g', role: '臣' },
                { name: '生铁落', dose: '45g', role: '佐' },
                { name: '木蝴蝶', dose: '20g', role: '佐' }
            ]
        }
    ]
};

// 男性扶阳三法 - 系列1（标准体重，血压心律正常）
const maleSeries1 = {
    name: '男性扶阳三法（标准体重系列）',
    description: '适用于体重指数【身高－100＝标准体重】范围内，血压、心律正常者',
    formulas: [
        {
            id: 'male-s1-f1',
            name: '桂技法调肺气',
            indication: '调理肺气',
            medicines: [
                { name: '桂枝', dose: '15g', role: '君' },
                { name: '苍术', dose: '15g', role: '臣' },
                { name: '生姜', dose: '30g', role: '臣' },
                { name: '南山楂', dose: '20g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '陈皮', dose: '15g', role: '佐' },
                { name: '法半夏', dose: '20g', role: '佐' },
                { name: '硃茯神', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '石菖蒲', dose: '20g', role: '佐' },
                { name: '广紫苑', dose: '15g', role: '佐' }
            ]
        },
        {
            id: 'male-s1-f2',
            name: '桂技法调肝气',
            indication: '调理肝气',
            medicines: [
                { name: '桂枝', dose: '15g', role: '君' },
                { name: '生白术', dose: '15g', role: '臣' },
                { name: '生姜', dose: '30g', role: '臣' },
                { name: '小茴香', dose: '15g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '青皮', dose: '10g', role: '佐' },
                { name: '法半夏', dose: '20g', role: '佐' },
                { name: '硃茯神', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '吴茱萸', dose: '10g', role: '佐' },
                { name: '茵陈', dose: '20g', role: '佐' }
            ]
        },
        {
            id: 'male-s1-f3',
            name: '附子桂枝法调心脏',
            indication: '调理心脏功能',
            medicines: [
                { name: '制附子', dose: '30g', role: '君', precaution: '先煎一小时' },
                { name: '桂技', dose: '15g', role: '臣' },
                { name: '生白术', dose: '15g', role: '臣' },
                { name: '仙灵脾', dose: '20g', role: '佐' },
                { name: '生姜', dose: '30g', role: '佐' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '陈皮', dose: '15g', role: '佐' },
                { name: '法半夏', dose: '20g', role: '佐' },
                { name: '硃茯神', dose: '30g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '瓜蒌', dose: '30g', role: '佐' },
                { name: '薤白', dose: '15g', role: '佐' },
                { name: '三七', dose: '15g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '鹿角片', dose: '30g', role: '佐' }
            ]
        },
        {
            id: 'male-s1-f4',
            name: '新川乌法',
            indication: '温阳散寒',
            medicines: [
                { name: '制川乌', dose: '20g', role: '君', precaution: '先煎一小时' },
                { name: '小茴香', dose: '20g', role: '佐' },
                { name: '生白术', dose: '15g', role: '臣' },
                { name: '仙灵脾', dose: '40g', role: '臣' },
                { name: '生姜', dose: '40g', role: '臣' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '刺五加', dose: '15g', role: '佐' },
                { name: '川芎', dose: '15g', role: '佐' },
                { name: '吴茱萸', dose: '10g', role: '佐' },
                { name: '茵陈', dose: '30g', role: '佐' },
                { name: '酒大黄', dose: '15g', role: '佐' },
                { name: '硫磺', dose: '15g', role: '佐' },
                { name: '荜茇', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '硃茯神', dose: '30g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' }
            ]
        },
        {
            id: 'male-s1-f5',
            name: '附子川乌填精法',
            indication: '填精补肾',
            medicines: [
                { name: '制附片', dose: '30g', role: '君', precaution: '先煎1小时' },
                { name: '制川乌', dose: '15g', role: '君', precaution: '先煎1小时' },
                { name: '筠姜', dose: '30g', role: '臣' },
                { name: '炙甘草', dose: '10g', role: '使' },
                { name: '肉桂', dose: '20g', role: '佐' },
                { name: '山萸肉', dose: '20g', role: '佐' },
                { name: '鹿角片', dose: '30g', role: '佐' },
                { name: '龟板', dose: '20g', role: '佐' },
                { name: '全瓜蒌', dose: '40g', role: '佐' },
                { name: '薤白', dose: '15g', role: '佐' },
                { name: '丹参', dose: '20g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '生黄芪', dose: '45g', role: '臣' },
                { name: '荜茇', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' }
            ]
        }
    ]
};

// 男性扶阳三法 - 系列2（肥胖、高血压、失眠伴虚阳外越）
const maleSeries2 = {
    name: '男性三法（虚阳外越系列）',
    description: '适用于肥胖、高血压、失眠伴虚阳外越的患者',
    formulas: [
        {
            id: 'male-s2-f1',
            name: '四合汤法',
            indication: '调理气血，安神',
            medicines: [
                { name: '丹参', dose: '20g', role: '君' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '檀香', dose: '15g', role: '佐' },
                { name: '三七', dose: '15g', role: '佐' },
                { name: '百合', dose: '15g', role: '佐' },
                { name: '乌药', dose: '15g', role: '佐' },
                { name: '良姜', dose: '15g', role: '佐' },
                { name: '香附', dose: '15g', role: '佐' },
                { name: '五灵脂', dose: '15g', role: '佐' },
                { name: '海螵蛸', dose: '15g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '臣' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '鹿角霜', dose: '40g', role: '佐' }
            ]
        },
        {
            id: 'male-s2-f2',
            name: '朱茯神法',
            indication: '安神宁心',
            medicines: [
                { name: '朱茯神', dose: '15g', role: '君' },
                { name: '柏子仁', dose: '20g', role: '臣' },
                { name: '远志', dose: '15g', role: '佐' },
                { name: '石菖蒲', dose: '20g', role: '佐' },
                { name: '良姜', dose: '15g', role: '佐' },
                { name: '肉桂', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '广紫菀', dose: '15g', role: '佐' },
                { name: '浙贝母', dose: '15g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '鹿角霜', dose: '40g', role: '佐' }
            ]
        },
        {
            id: 'male-s2-f3',
            name: '四逆封髓丹法',
            indication: '回阳救逆，封髓',
            medicines: [
                { name: '制附片', dose: '60g', role: '君', precaution: '先煎2小时' },
                { name: '制川乌', dose: '15g', role: '君', precaution: '先煎2小时' },
                { name: '生姜', dose: '50g', role: '臣' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '淫羊藿', dose: '20g', role: '佐' },
                { name: '黄柏', dose: '18g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '肉桂', dose: '20g', role: '佐' },
                { name: '生龙牡各', dose: '45g', role: '佐' },
                { name: '生铁落', dose: '60g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '朱茯神', dose: '30g', role: '佐' },
                { name: '灶心土', dose: '50g', role: '佐' }
            ]
        },
        {
            id: 'male-s2-f4',
            name: '川乌法',
            indication: '温阳散寒，化痰',
            medicines: [
                { name: '制川乌', dose: '15g', role: '君', precaution: '先煎2小时' },
                { name: '制附片', dose: '15g', role: '君', precaution: '先煎2小时' },
                { name: '生黄芪', dose: '40g', role: '臣' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '益母草', dose: '15g', role: '佐' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '夜交藤', dose: '15g', role: '佐' },
                { name: '柏子仁', dose: '20g', role: '佐' },
                { name: '威灵仙', dose: '15g', role: '佐' },
                { name: '茵陈', dose: '30g', role: '佐' },
                { name: '山萸肉', dose: '20g', role: '佐' },
                { name: '硫黄', dose: '30g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '灶心土', dose: '100g', role: '佐' }
            ]
        },
        {
            id: 'male-s2-f5',
            name: '白通汤法',
            indication: '回阳通脉',
            medicines: [
                { name: '生附子', dose: '45g', role: '君', precaution: '高压先煎2小时' },
                { name: '制川乌', dose: '20g', role: '君', precaution: '高压先煎2小时' },
                { name: '硫黄', dose: '30g', role: '佐' },
                { name: '生姜', dose: '50g', role: '臣' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '肉桂', dose: '20g', role: '佐' },
                { name: '山萸肉', dose: '20g', role: '佐' },
                { name: '瓜蒌壳', dose: '15g', role: '佐' },
                { name: '薤白', dose: '15g', role: '佐' },
                { name: '三七', dose: '15g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '生黄芪', dose: '40g', role: '臣' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '生龙牡各', dose: '40g', role: '佐' }
            ]
        }
    ]
};

// 更年期三法
const menopauseSeries = {
    name: '更年期三法',
    description: '适用于更年期综合征患者',
    formulas: [
        {
            id: 'menopause-f1',
            name: '四合汤法',
            indication: '更年期调理',
            medicines: [
                { name: '丹参', dose: '20g', role: '君' },
                { name: '檀香', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '生姜', dose: '30g', role: '臣' },
                { name: '百合', dose: '15g', role: '佐' },
                { name: '乌药', dose: '15g', role: '佐' },
                { name: '良姜', dose: '15g', role: '佐' },
                { name: '香附', dose: '15g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '臣' },
                { name: '琥珀', dose: '15g', role: '佐' },
                { name: '硫黄', dose: '10g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '生铁落', dose: '30g', role: '佐' }
            ]
        },
        {
            id: 'menopause-f2',
            name: '平巽大法',
            indication: '平肝潜阳',
            medicines: [
                { name: '朱茯神', dose: '30g', role: '君' },
                { name: '柏子仁', dose: '20g', role: '臣' },
                { name: '远志', dose: '15g', role: '佐' },
                { name: '石菖蒲', dose: '20g', role: '佐' },
                { name: '良姜', dose: '15g', role: '佐' },
                { name: '肉桂', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '广紫菀', dose: '15g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' },
                { name: '琥珀', dose: '15g', role: '佐' },
                { name: '硫黄', dose: '15g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '生铁落', dose: '30g', role: '佐' }
            ]
        },
        {
            id: 'menopause-f3',
            name: '潜阳封髓法',
            indication: '潜阳封髓，镇静安神',
            medicines: [
                { name: '制附片', dose: '45g', role: '君', precaution: '先煎2小时' },
                { name: '制川乌', dose: '25g', role: '君', precaution: '先煎2小时' },
                { name: '生姜', dose: '50g', role: '臣' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '淫羊藿', dose: '40g', role: '臣' },
                { name: '黄柏', dose: '15g', role: '佐' },
                { name: '砂仁', dose: '15g', role: '佐' },
                { name: '肉桂', dose: '15g', role: '佐' },
                { name: '生龙牡各', dose: '30g', role: '佐' },
                { name: '生铁落', dose: '40g', role: '佐' },
                { name: '琥珀', dose: '15g', role: '佐' },
                { name: '硫黄', dose: '15g', role: '佐' },
                { name: '朱茯神', dose: '30g', role: '佐' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' }
            ]
        },
        {
            id: 'menopause-f4',
            name: '生附子回阳填精',
            indication: '回阳填精',
            medicines: [
                { name: '生附子', dose: '45g', role: '君', precaution: '高压煮2小时' },
                { name: '制川乌', dose: '25g', role: '君', precaution: '高压煮2小时' },
                { name: '硫黄', dose: '30g', role: '佐' },
                { name: '生姜', dose: '50g', role: '臣' },
                { name: '炙甘草', dose: '5g', role: '使' },
                { name: '淫羊藿', dose: '20g', role: '佐' },
                { name: '生铁落', dose: '45g', role: '佐' },
                { name: '朱茯神', dose: '30g', role: '佐' },
                { name: '琥珀', dose: '15g', role: '佐' },
                { name: '杭巴戟', dose: '20g', role: '佐' },
                { name: '菟丝子', dose: '20g', role: '佐' },
                { name: '党参', dose: '30g', role: '臣' },
                { name: '黄芪', dose: '40g', role: '臣' },
                { name: '荜拔', dose: '15g', role: '佐' },
                { name: '瓦楞子', dose: '30g', role: '佐' }
            ]
        }
    ]
};

// 导出所有方剂系列
const formulaDatabase = {
    gynecologySeries1,
    gynecologySeries2,
    maleSeries1,
    maleSeries2,
    menopauseSeries
};

// 获取所有方剂系列
function getAllFormulaSeries() {
    return [
        gynecologySeries1,
        gynecologySeries2,
        maleSeries1,
        maleSeries2,
        menopauseSeries
    ];
}

// 根据ID获取处方
function getFormulaById(formulaId) {
    const allSeries = getAllFormulaSeries();
    for (const series of allSeries) {
        const formula = series.formulas.find(f => f.id === formulaId);
        if (formula) {
            return formula;
        }
    }
    return null;
}

// 根据关键词搜索处方
function searchFormulas(keyword) {
    const allSeries = getAllFormulaSeries();
    const results = [];

    for (const series of allSeries) {
        for (const formula of series.formulas) {
            if (formula.name.includes(keyword) ||
                formula.indication.includes(keyword) ||
                series.name.includes(keyword)) {
                results.push({
                    series: series.name,
                    formula: formula
                });
            }
        }
    }

    return results;
}
