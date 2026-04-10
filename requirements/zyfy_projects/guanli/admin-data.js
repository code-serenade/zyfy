// 管理后台数据源 - 整合医生端和患者端数据
// 中原火神诊疗工具管理系统

// ==================== 患者数据 ====================
const PATIENTS_DATA = [
    // 患者1: 郑某某 - 慢性肾炎(来自患者端数据)
    {
        id: 1001,
        name: "郑某某",
        gender: "female",
        age: 48,
        phone: "138****2001",
        contact: "138****2001",
        address: "河南省郑州市",
        status: "completed",
        consultationMode: "offline",
        registrationDate: "2007-01-18",
        courses: [{
            courseId: 1,
            disease: "慢性肾炎",
            status: "healed",
            mode: "offline",
            startDate: "2007-01-18",
            endDate: "2007-04-30",
            initialSymptoms: "慢性肾炎病史3年,双下肢水肿,面色晦暗,腰膝酸软,畏寒肢冷,神疲乏力,头晕头痛,失眠多梦,舌苔腻厚。患者长期服药治疗效果不佳,近期水肿加重,遂来求诊。",
            consultations: [
                {
                    date: "2007-01-18",
                    type: "initial",
                    diagnosis: "慢性肾炎,证属脾肾阳虚,水湿内停",
                    method: "桂枝法合二陈汤,温阳健脾,化湿利水",
                    prescription: "桂枝尖15g,苍术15g,法半夏20g,石菖蒲20g,硃茯神15g,陈皮15g,南山楂20g,白芷15g,木蝴蝶20g,炙甘草5g,生姜30g",
                    doses: "3剂,日一剂,水煎服"
                },
                {
                    date: "2007-01-21",
                    type: "follow_up",
                    diagnosis: "表症渐解,脾肾阳虚仍在",
                    method: "党参黄芪法合填精法,大补元气,益肾填精",
                    prescription: "潞党参30g,白术15g,杭巴戟20g,菟丝子20g,黄芪40g,砂仁15g,肉苁蓉20g,陈皮15g,茯苓15g,炙杜仲15g,木蝴蝶20g,炙甘草5g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2007-02-15",
                    type: "follow_up",
                    diagnosis: "肾阳渐复,继续温阳填精",
                    method: "党参黄芪法合肉桂,温肾助阳",
                    prescription: "潞党参30g,白术15g,杭巴戟20g,菟丝子20g,黄芪40g,砂仁15g,肉苁蓉20g,陈皮15g,炙杜仲15g,木蝴蝶20g,肉桂15g,硃茯神15g,炙甘草5g,生姜30g",
                    doses: "21剂,日一剂,水煎服"
                },
                {
                    date: "2007-03-20",
                    type: "follow_up",
                    diagnosis: "症状明显好转,水肿基本消退",
                    method: "继续前法,巩固疗效",
                    prescription: "潞党参30g,白术15g,杭巴戟20g,菟丝子20g,黄芪40g,砂仁15g,肉苁蓉20g,陈皮15g,茯苓15g,炙杜仲15g,肉桂15g,炙甘草5g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2007-04-10",
                    type: "follow_up",
                    diagnosis: "诸症改善,精神好转",
                    method: "继续温阳填精,调理善后",
                    prescription: "潞党参30g,白术15g,杭巴戟20g,菟丝子20g,黄芪35g,砂仁15g,肉苁蓉20g,茯苓15g,炙杜仲15g,肉桂12g,炙甘草5g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2007-04-30",
                    type: "follow_up",
                    diagnosis: "病情稳定,水肿消失,精神饱满",
                    method: "停药观察,注意保养",
                    prescription: "无",
                    doses: "嘱咐患者注意休息,避免劳累,忌食生冷"
                }
            ],
            communications: [
                {
                    date: "2007-01-25",
                    time: "14:30",
                    sender: "patient",
                    message: "张医生,服药后感觉好多了,水肿有所减轻,但还是觉得有点累,这正常吗?"
                },
                {
                    date: "2007-01-25",
                    time: "15:10",
                    sender: "doctor",
                    message: "这是正常现象。您的病程较长,身体虚弱,恢复需要一个过程。继续服药,注意休息,避免劳累。饮食上要清淡,少盐,多吃温补食物。"
                },
                {
                    date: "2007-02-20",
                    time: "10:20",
                    sender: "patient",
                    message: "张医生,我这次服药感觉手脚暖和了很多,睡眠也好了,但偶尔还会腰酸,需要调整药方吗?"
                },
                {
                    date: "2007-02-20",
                    time: "16:45",
                    sender: "doctor",
                    message: "很好!说明肾阳在逐渐恢复。腰为肾之府,肾虚则腰酸,这需要一段时间调理。目前的方子已经在温肾助阳,继续服用即可。平时可以做做腰部按摩,有助于缓解。"
                },
                {
                    date: "2007-03-25",
                    time: "09:15",
                    sender: "patient",
                    message: "张医生,今天去医院复查,医生说各项指标都有明显改善,真的太感谢您了!我现在气色好多了,家人都说我像换了个人。"
                },
                {
                    date: "2007-03-25",
                    time: "11:30",
                    sender: "doctor",
                    message: "这是好消息!说明治疗方向是对的,您的身体正在恢复。但要注意,肾病调理需要较长时间,不能掉以轻心。继续服药,保持良好的生活习惯,定期复查。"
                },
                {
                    date: "2007-04-15",
                    time: "19:40",
                    sender: "patient",
                    message: "医生,我现在基本没什么不舒服了,是不是可以停药了?还需要继续吃吗?"
                },
                {
                    date: "2007-04-16",
                    time: "08:20",
                    sender: "doctor",
                    message: "症状消失不代表完全康复,目前正是巩固疗效的关键时期。建议您再服用一段时间进行调理,待身体完全恢复稳定后再逐渐停药。切不可因症状改善就擅自停药,以免反复。"
                }
            ]
        }],
        deliveryOrders: [
            {
                orderId: 'PH2025001',
                prescriptionId: 'RX2025001',
                consultationId: 10011,
                type: 'pharmacy',
                patientName: '郑某某',
                patientPhone: '138****2001',
                orderDate: '2007-01-18',
                status: 'received',
                shippingAddress: '河南省郑州市金水区建设路123号',
                shippingPhone: '138****2001',
                receiverName: '郑某某',
                trackingNumber: 'SF1234567890',
                courier: '顺丰速运',
                estimatedDelivery: '2007-01-21',
                actualDelivery: '2007-01-20',
                receivedDate: '2007-01-20',
                statusHistory: [
                    {status: 'pending', time: '2007-01-18 10:00', note: '订单已提交到药房'},
                    {status: 'processing', time: '2007-01-18 14:00', note: '药房开始煎制药物'},
                    {status: 'completed', time: '2007-01-19 10:00', note: '药物煎制完成，已包装'},
                    {status: 'shipped', time: '2007-01-19 15:00', note: '已通过顺丰快递发出'},
                    {status: 'received', time: '2007-01-20 16:30', note: '患者已签收'}
                ],
                prescription: {
                    diagnosis: '水肿（肾阳虚证）',
                    method: '桂枝法合二陈汤',
                    medicines: '桂枝尖15g,苍术15g,茯苓30g,泽泻30g,猪苓30g,半夏15g,陈皮15g,炙甘草10g,生姜30g,大枣10枚',
                    doses: '3剂,日一剂,水煎服'
                }
            },
            {
                orderId: 'PH2025002',
                prescriptionId: 'RX2025002',
                consultationId: 10012,
                type: 'pharmacy',
                patientName: '郑某某',
                patientPhone: '138****2001',
                orderDate: '2007-01-25',
                status: 'received',
                shippingAddress: '河南省郑州市金水区建设路123号',
                shippingPhone: '138****2001',
                receiverName: '郑某某',
                trackingNumber: 'SF2234567891',
                courier: '顺丰速运',
                estimatedDelivery: '2007-01-28',
                actualDelivery: '2007-01-27',
                receivedDate: '2007-01-27',
                statusHistory: [
                    {status: 'pending', time: '2007-01-25 10:30', note: '订单已提交到药房'},
                    {status: 'processing', time: '2007-01-25 14:30', note: '药房开始煎制药物'},
                    {status: 'completed', time: '2007-01-26 11:00', note: '药物煎制完成，已包装'},
                    {status: 'shipped', time: '2007-01-26 16:00', note: '已通过顺丰快递发出'},
                    {status: 'received', time: '2007-01-27 15:20', note: '患者已签收'}
                ],
                prescription: {
                    diagnosis: '水肿（肾阳虚证）',
                    method: '桂枝法合真武汤加减',
                    medicines: '桂枝尖15g,制附片60g(先煎2小时),白术20g,茯苓30g,泽泻30g,猪苓30g,生姜60g,炙甘草10g',
                    doses: '7剂,日一剂,水煎服'
                }
            },
            {
                orderId: 'DS2025001',
                prescriptionId: 'RX2025010',
                consultationId: null,
                type: 'drugstore',
                patientName: '郑某某',
                patientPhone: '138****2001',
                orderDate: '2007-03-15',
                status: 'shipped',
                shippingAddress: '河南省郑州市金水区建设路123号',
                shippingPhone: '138****2001',
                receiverName: '郑某某',
                trackingNumber: 'YTO9876543210',
                courier: '圆通速运',
                estimatedDelivery: '2007-03-18',
                actualDelivery: null,
                receivedDate: null,
                statusHistory: [
                    {status: 'pending', time: '2007-03-15 09:00', note: '订单已提交到药店'},
                    {status: 'processing', time: '2007-03-15 10:30', note: '药店开始配药'},
                    {status: 'completed', time: '2007-03-15 15:00', note: '配药完成，已包装'},
                    {status: 'shipped', time: '2007-03-15 17:00', note: '已通过圆通快递发出'}
                ],
                prescription: {
                    diagnosis: '肾阳虚证（巩固期）',
                    method: '中成药调理',
                    medicines: '金匮肾气丸 9g×10袋×3盒，桂附地黄丸 200丸/瓶×2瓶',
                    doses: '按说明书服用'
                }
            }
        ]
    },

    // 患者2: 程某某 - 手臂牛皮癣(来自医生端数据)
    {
        id: 1002,
        name: "程某某",
        gender: "female",
        age: 29,
        phone: "139****2002",
        contact: "139****2002",
        address: "河南省洛阳市",
        status: "completed",
        consultationMode: "offline",
        registrationDate: "2010-06-09",
        courses: [{
            courseId: 2,
            disease: "手臂牛皮癣",
            status: "healed",
            mode: "offline",
            startDate: "2010-06-09",
            endDate: "2010-08-20",
            initialSymptoms: "双手臂牛皮癣2年余,皮损呈银白色鳞屑状,伴瘙痒,夜间尤甚。患者常感疲乏,汗出较多,睡眠不佳,多梦易醒。曾用多种外用药物治疗,效果不显。脉沉而弱,舌淡苔白。",
            consultations: [
                {
                    date: "2010-06-09",
                    type: "initial",
                    diagnosis: "牛皮癣,证属里阳虚,气血不足",
                    method: "附子法,温阳益气,调和水火",
                    prescription: "制附片60g(先煎2小时),白术15g,炙升麻15g,陈皮15g,潞党参30g,黄芪30g,木蝴蝶20g,砂仁15g,柏子仁20g,熟枣仁15g,硃茯神15g,炙甘草5g,生姜45g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-06-16",
                    type: "follow_up",
                    diagnosis: "睡眠仍差,加强潜阳安神",
                    method: "附子法合龙牡,重镇安神",
                    prescription: "制附片60g(先煎2小时),白术15g,炙升麻15g,砂仁15g,潞党参30g,黄芪30g,柏子仁20g,熟枣仁15g,硃茯神15g,生龙骨30g,生牡蛎30g,炙甘草5g,生姜45g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-06-21",
                    type: "follow_up",
                    diagnosis: "睡眠好转,加强化痰散结",
                    method: "附子法合法半夏,化痰散结",
                    prescription: "制附片60g(先煎2小时),白术15g,炙升麻15g,砂仁15g,潞党参30g,黄芪30g,硃茯神15g,生龙骨30g,生牡蛎30g,木蝴蝶20g,陈皮15g,炙甘草5g,生姜45g。法半夏20g,另包配3付,先用",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-07-05",
                    type: "follow_up",
                    diagnosis: "皮损开始好转,继续前法",
                    method: "继续温阳益气,化痰散结",
                    prescription: "制附片60g(先煎2小时),白术15g,炙升麻15g,砂仁15g,潞党参30g,黄芪30g,硃茯神15g,生龙骨30g,生牡蛎30g,木蝴蝶20g,陈皮15g,法半夏20g,炙甘草5g,生姜45g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2010-07-22",
                    type: "follow_up",
                    diagnosis: "皮损明显减轻,鳞屑减少",
                    method: "继续前法,巩固疗效",
                    prescription: "制附片60g(先煎2小时),白术15g,炙升麻15g,砂仁15g,潞党参30g,黄芪30g,硃茯神15g,生龙骨30g,生牡蛎30g,木蝴蝶20g,陈皮15g,法半夏20g,炙甘草5g,生姜45g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2010-08-10",
                    type: "follow_up",
                    diagnosis: "皮损基本消退,睡眠良好",
                    method: "减量巩固",
                    prescription: "制附片45g(先煎2小时),白术15g,潞党参25g,黄芪25g,硃茯神15g,陈皮15g,法半夏15g,炙甘草5g,生姜30g",
                    doses: "10剂,日一剂,水煎服"
                },
                {
                    date: "2010-08-20",
                    type: "follow_up",
                    diagnosis: "痊愈",
                    method: "停药观察",
                    prescription: "无",
                    doses: "嘱患者注意保暖,避免受寒,定期复查"
                }
            ],
            communications: [
                {
                    date: "2010-06-12",
                    time: "15:20",
                    sender: "patient",
                    message: "张医生,吃了3天药,睡眠有点好转,但皮损还没什么变化,正常吗?"
                },
                {
                    date: "2010-06-12",
                    time: "16:40",
                    sender: "doctor",
                    message: "正常。牛皮癣的治疗需要一个过程,先调理脏腑,再改善皮损。继续服药,会逐渐好转的。"
                },
                {
                    date: "2010-07-10",
                    time: "10:30",
                    sender: "patient",
                    message: "张医生,最近皮损明显减轻了,鳞屑少了很多,太高兴了!"
                },
                {
                    date: "2010-07-10",
                    time: "14:15",
                    sender: "doctor",
                    message: "很好!说明治疗有效。继续坚持服药,注意保暖,避免熬夜,饮食清淡。"
                }
            ]
        }]
    },

    // 患者3: 李某某 - 慢性胃炎
    {
        id: 1003,
        name: "李某某",
        gender: "male",
        age: 42,
        phone: "137****2003",
        contact: "137****2003",
        address: "河南省开封市",
        status: "active",
        consultationMode: "online",
        registrationDate: "2024-11-01",
        courses: [{
            courseId: 3,
            disease: "慢性胃炎",
            status: "ongoing",
            mode: "online",
            startDate: "2024-11-01",
            endDate: null,
            initialSymptoms: "胃脘隐痛3年,遇寒加重,喜温喜按,泛吐清水,食欲不振,神疲乏力,大便溏薄,舌淡苔白,脉沉细。",
            consultations: [
                {
                    date: "2024-11-01",
                    type: "initial",
                    diagnosis: "慢性胃炎,证属脾胃虚寒",
                    method: "附子理中汤,温中健脾",
                    prescription: "制附片45g(先煎2小时),党参20g,白术15g,干姜15g,炙甘草10g,生姜30g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2024-11-10",
                    type: "follow_up",
                    diagnosis: "胃痛减轻,食欲好转",
                    method: "继续温中健脾",
                    prescription: "制附片45g(先煎2小时),党参20g,白术15g,干姜15g,炙甘草10g,陈皮10g,砂仁10g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                }
            ],
            communications: [
                {
                    date: "2024-11-05",
                    time: "09:30",
                    sender: "patient",
                    message: "张医生,服药后胃痛明显减轻,但还是有点怕冷。"
                },
                {
                    date: "2024-11-05",
                    time: "10:15",
                    sender: "doctor",
                    message: "很好,继续服药。怕冷是阳虚的表现,会慢慢改善的。注意保暖,多喝温水。"
                }
            ]
        }]
    },

    // 患者4: 王某某 - 月经不调
    {
        id: 1004,
        name: "王某某",
        gender: "female",
        age: 32,
        phone: "136****2004",
        contact: "136****2004",
        address: "河南省新乡市",
        status: "active",
        consultationMode: "online",
        registrationDate: "2024-10-15",
        courses: [{
            courseId: 4,
            disease: "月经不调",
            status: "ongoing",
            mode: "online",
            startDate: "2024-10-15",
            endDate: null,
            initialSymptoms: "月经后期量少,色淡质稀,伴小腹冷痛,腰膝酸软,畏寒肢冷,舌淡苔白,脉沉细。",
            consultations: [
                {
                    date: "2024-10-15",
                    type: "initial",
                    diagnosis: "月经后期,证属肾阳虚,胞宫失于温煦",
                    method: "附子法合温经汤",
                    prescription: "制附片60g(先煎2小时),肉桂10g(后下),当归15g,白芍15g,川芎10g,吴茱萸6g,半夏10g,党参15g,炙甘草10g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2024-11-05",
                    type: "follow_up",
                    diagnosis: "月经来潮,量较前增多",
                    method: "继续温肾暖宫",
                    prescription: "制附片60g(先煎2小时),肉桂10g(后下),当归15g,熟地黄20g,巴戟天15g,菟丝子15g,杜仲15g,艾叶10g,炙甘草10g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2024-11-20",
                    type: "follow_up",
                    diagnosis: "月经周期渐规律",
                    method: "继续调理",
                    prescription: "制附片60g(先煎2小时),肉桂10g(后下),当归15g,熟地黄20g,巴戟天15g,菟丝子15g,杜仲15g,艾叶10g,炙甘草10g,生姜30g",
                    doses: "14剂,日一剂,水煎服"
                }
            ],
            communications: [
                {
                    date: "2024-10-25",
                    time: "14:20",
                    sender: "patient",
                    message: "张医生,服药后感觉手脚暖和了一些,小腹也不那么冷了。"
                },
                {
                    date: "2024-10-25",
                    time: "15:30",
                    sender: "doctor",
                    message: "很好,说明阳气在恢复。继续服药,注意保暖,避免受寒。"
                },
                {
                    date: "2024-11-08",
                    time: "09:45",
                    sender: "patient",
                    message: "张医生,这次月经来了,量比以前多了,颜色也正常了些。"
                },
                {
                    date: "2024-11-08",
                    time: "10:20",
                    sender: "doctor",
                    message: "太好了!说明治疗方向正确。继续坚持,会越来越好的。"
                }
            ]
        }]
    },

    // 患者5: 赵某某 - 失眠
    {
        id: 1005,
        name: "赵某某",
        gender: "female",
        age: 55,
        phone: "135****2005",
        contact: "135****2005",
        address: "河南省安阳市",
        status: "completed",
        consultationMode: "offline",
        registrationDate: "2024-09-10",
        courses: [{
            courseId: 5,
            disease: "失眠",
            status: "healed",
            startDate: "2024-09-10",
            endDate: "2024-11-15",
            mode: "offline",
            initialSymptoms: "失眠多梦2年,夜间难以入睡,多梦易醒,伴心悸,健忘,神疲乏力,舌淡苔薄白,脉细弱。",
            consultations: [
                {
                    date: "2024-09-10",
                    type: "initial",
                    diagnosis: "不寐,证属心脾两虚",
                    method: "桂枝法合归脾汤",
                    prescription: "桂枝15g,党参20g,白术15g,黄芪30g,当归10g,龙眼肉15g,酸枣仁30g,茯神20g,远志10g,炙甘草10g,木香6g,生姜15g,大枣10枚",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2024-09-25",
                    type: "follow_up",
                    diagnosis: "睡眠有所改善",
                    method: "继续养心安神",
                    prescription: "桂枝15g,党参20g,白术15g,黄芪30g,当归10g,龙眼肉15g,酸枣仁30g,茯神20g,柏子仁15g,炙甘草10g,生姜15g,大枣10枚",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2024-10-15",
                    type: "follow_up",
                    diagnosis: "睡眠明显好转",
                    method: "继续调理,巩固疗效",
                    prescription: "党参15g,白术15g,黄芪25g,当归10g,龙眼肉15g,酸枣仁25g,茯神15g,柏子仁15g,炙甘草10g,大枣10枚",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2024-11-15",
                    type: "follow_up",
                    diagnosis: "睡眠正常,精神好转",
                    method: "停药观察",
                    prescription: "无",
                    doses: "注意保持良好作息,避免熬夜"
                }
            ],
            communications: [
                {
                    date: "2024-09-20",
                    time: "21:30",
                    sender: "patient",
                    message: "张医生,最近睡眠好了一些,但还是会半夜醒。"
                },
                {
                    date: "2024-09-21",
                    time: "09:15",
                    sender: "doctor",
                    message: "这是好现象,说明药物在起作用。继续服药,保持规律作息。"
                },
                {
                    date: "2024-10-20",
                    time: "08:30",
                    sender: "patient",
                    message: "张医生,现在睡眠好多了,基本能睡6-7个小时,谢谢!"
                },
                {
                    date: "2024-10-20",
                    time: "09:45",
                    sender: "doctor",
                    message: "很好!继续坚持,争取完全恢复正常睡眠。"
                }
            ]
        }]
    },

    // 患者6: 杨某某 - 慢性胃炎(来自卢氏临证案例2)
    {
        id: 1006,
        name: "杨某某",
        gender: "female",
        age: 39,
        phone: "134****2006",
        status: "completed",
        consultationMode: "offline",
        contact: "134****2006",
        address: "河南省郑州市",
        registrationDate: "2010-09-01",
        courses: [{
            courseId: 6,
            disease: "胆汁返流性胃炎",
            status: "healed",
            mode: "offline",
            startDate: "2010-09-01",
            endDate: "2010-09-22",
            initialSymptoms: "胆汁返流性胃炎2年,睡眠很差,有时整个夜晚睡不着,脘腹胀满不适,嗳气反酸,食欲不振。表里阳虚,中宫湿滞,胃气上逆。",
            consultations: [
                {
                    date: "2010-09-01",
                    type: "initial",
                    diagnosis: "胆汁返流性胃炎,证属表里阳虚,中宫湿滞",
                    method: "附子桂枝法,加二陈汤化湿理气",
                    prescription: "制附片60g(先煎2小时),苍术15g,砂仁15g,法半夏20g,陈皮15g,五灵脂10g,海螵蛸15g,桂枝尖25g,白蔻仁15g,茯苓20g,广木香15g,厚朴15g,枳壳15g,生姜60g",
                    doses: "14剂,日一剂,水煎服。另配生蒲黄15g配5付月经期用"
                },
                {
                    date: "2010-09-15",
                    type: "follow_up",
                    diagnosis: "胃脘症状好转,睡眠仍差",
                    method: "附子法合水火立极,调治失眠",
                    prescription: "制附片60g(先煎2小时),白术15g,陈皮15g,生龙牡各30g,砂仁15g,柏子仁20g,明天麻15g,硃茯神15g,酸枣仁15g,生姜60g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-09-22",
                    type: "follow_up",
                    diagnosis: "睡眠改善,胃脘舒适",
                    method: "停药观察",
                    prescription: "无",
                    doses: "嘱患者继续保持规律作息,饮食清淡"
                }
            ],
            communications: []
        }]
    },

    // 患者7: 袁某某 - 痹症(来自卢氏临证案例1)
    {
        id: 1007,
        name: "袁某某",
        gender: "male",
        age: 26,
        phone: "133****2007",
        status: "completed",
        consultationMode: "offline",
        contact: "133****2007",
        address: "河南省洛阳市",
        registrationDate: "2010-09-08",
        courses: [{
            courseId: 7,
            disease: "痹症",
            status: "healed",
            mode: "offline",
            startDate: "2010-09-08",
            endDate: "2010-09-22",
            initialSymptoms: "全身关节疼痛,遇寒加重,伴浮肿,无汗,畏寒肢冷,表里皆虚,肾阳虚。脉沉弱,舌淡苔白腻。",
            consultations: [
                {
                    date: "2010-09-08",
                    type: "initial",
                    diagnosis: "痹症,证属表里皆虚,肾阳虚,寒湿痹阻",
                    method: "附子桂枝法,加祛风除湿通络止痛药",
                    prescription: "制附片60g(先煎2小时),苍术15g,石楠藤25g,松节15g,桂枝尖30g,独活15g,灵仙根25g,刺五加15g,小茴香20g,茯苓15g,木瓜20g,杜仲15g,淫羊藿25g,炙甘草5g,干姜60g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-09-15",
                    type: "follow_up",
                    diagnosis: "疼痛减轻,浮肿好转",
                    method: "继续前法,巩固疗效",
                    prescription: "制附片60g(先煎2小时),苍术15g,石楠藤25g,松节15g,桂枝尖30g,独活15g,灵仙根25g,刺五加15g,小茴香20g,茯苓15g,木瓜20g,杜仲15g,淫羊藿25g,炙甘草5g,干姜60g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-09-22",
                    type: "follow_up",
                    diagnosis: "症状基本消失",
                    method: "停药观察",
                    prescription: "无",
                    doses: "嘱患者注意保暖,避免受寒湿"
                }
            ],
            communications: []
        }]
    },

    // 患者8: 万某某 - 慢性胃炎(来自卢氏临证案例3)
    {
        id: 1008,
        name: "万某某",
        gender: "male",
        age: 36,
        phone: "132****2008",
        status: "completed",
        consultationMode: "offline",
        contact: "132****2008",
        address: "河南省开封市",
        registrationDate: "2010-09-08",
        courses: [{
            courseId: 8,
            disease: "胃肠病",
            status: "healed",
            mode: "offline",
            startDate: "2010-09-08",
            endDate: "2010-09-15",
            initialSymptoms: "胃肠病半年多,已基本痊愈,右胁下隐痛,脾胃虚弱,肝气不畅。表里症皆阳虚,脾胃脉弱。",
            consultations: [
                {
                    date: "2010-09-08",
                    type: "initial",
                    diagnosis: "慢性胃肠炎,证属表里阳虚,脾胃虚弱,肝气不畅",
                    method: "附子桂枝法,加健脾疏肝止痛药",
                    prescription: "制附片60g(先煎2小时),桂枝尖20g,干姜60g,潞党参30g,白术15g,茯苓15g,炙甘草5g,陈皮15g,益智仁20g,炒麦芽20g,小茴香20g,吴茱萸15g,上安桂15g",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2010-09-15",
                    type: "follow_up",
                    diagnosis: "症状消失,痊愈",
                    method: "停药观察",
                    prescription: "无",
                    doses: "嘱患者注意饮食,避免生冷辛辣"
                }
            ],
            communications: []
        }]
    },

    // 患者9: 林某某 - 前列腺炎(来自卢氏临证案例24)
    {
        id: 1009,
        name: "林某某",
        gender: "male",
        age: 25,
        phone: "131****2009",
        status: "completed",
        consultationMode: "offline",
        contact: "131****2009",
        address: "河南省南阳市",
        registrationDate: "2011-03-19",
        courses: [{
            courseId: 9,
            disease: "前列腺炎",
            status: "healed",
            mode: "offline",
            startDate: "2011-03-19",
            endDate: "2011-04-02",
            initialSymptoms: "小便排泄不畅,有灼热感,尿频尿痛,会阴部不适,表里症皆阳虚。脉沉弱,舌淡苔白。",
            consultations: [
                {
                    date: "2011-03-19",
                    type: "initial",
                    diagnosis: "前列腺炎,证属表里阳虚,湿热下注",
                    method: "附子桂枝法,加化湿清热通淋药",
                    prescription: "制附片60g(先煎2小时),白术15g,茯苓20g,泽泻15g,桂枝尖15g,荔枝核15g,生黄柏15g,广木香15g,炙香附15g,郁金15g,元胡15g,陈皮15g,炙甘草5g,生姜50g,车前子30g(包煎),海金沙30g(包煎)",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2011-03-26",
                    type: "follow_up",
                    diagnosis: "症状减轻,继续通淋化湿",
                    method: "附子桂枝法,加强通淋清热",
                    prescription: "制附片60g(先煎2小时),白术30g,茯苓20g,泽泻15g,桂枝尖15g,荔枝核15g,生黄柏15g,金钱草30g,橘核15g,瞿麦20g,陈皮15g,炙甘草5g,生姜50g,车前子30g(包煎),海金沙30g(包煎)",
                    doses: "7剂,日一剂,水煎服"
                },
                {
                    date: "2011-04-02",
                    type: "follow_up",
                    diagnosis: "诸症消失,痊愈",
                    method: "停药观察",
                    prescription: "无",
                    doses: "嘱患者注意个人卫生,避免久坐"
                }
            ],
            communications: []
        }]
    },

    // 患者10: 郭某某 - 痹症(来自卢氏临证案例19)
    {
        id: 1010,
        name: "郭某某",
        gender: "male",
        age: 36,
        phone: "130****2010",
        status: "completed",
        consultationMode: "offline",
        contact: "130****2010",
        address: "河南省许昌市",
        registrationDate: "2010-11-20",
        courses: [{
            courseId: 10,
            disease: "痹症",
            status: "healed",
            mode: "offline",
            startDate: "2010-11-20",
            endDate: "2010-12-21",
            initialSymptoms: "全身关节疼痛,气短乏力,消化不良,汗多,畏寒肢冷。表里症皆阳虚,脾胃虚弱。脉沉弱,舌淡苔白。",
            consultations: [
                {
                    date: "2010-11-20",
                    type: "initial",
                    diagnosis: "痹症,证属表里阳虚,脾胃虚弱,寒湿痹阻",
                    method: "附子桂枝法,加益气健脾通络止痛药",
                    prescription: "制附片90g(先煎2小时),白术15g,茯苓15g,松节30g,桂枝尖45g,杜仲30g,石楠藤45g,小茴香20g,灵仙根30g,独活20g,刺五加20g,淫羊藿30g,砂仁15g,黄芪30g,炙甘草10g,干姜90g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2010-12-07",
                    type: "follow_up",
                    diagnosis: "疼痛减轻,气力好转",
                    method: "继续附子桂枝法,调整用药",
                    prescription: "制附片90g(先煎2小时),白术15g,木瓜20g,松节30g,桂枝尖45g,杜仲30g,石楠藤45g,小茴香20g,灵仙根30g,独活20g,刺五加20g,淫羊藿30g,砂仁15g,益智仁25g,炙甘草10g,干姜90g",
                    doses: "14剂,日一剂,水煎服"
                },
                {
                    date: "2010-12-21",
                    type: "follow_up",
                    diagnosis: "症状明显好转",
                    method: "停药观察",
                    prescription: "无",
                    doses: "嘱患者注意保暖,避免劳累"
                }
            ],
            communications: []
        }]
    }
];

// ==================== 医生数据 ====================
const DOCTORS_DATA = [
    {
        id: "DOC001",
        name: "张医生",
        gender: "male",
        age: 52,
        title: "主任中医师",
        experience: "30年",
        specialty: ["温阳扶正", "脾肾调理", "妇科调理"],
        introduction: "扶阳派资深医师,擅长运用桂枝法、附子法治疗各类疑难杂症,临床经验丰富,深受患者信赖。",
        status: "online",
        modes: ["online", "offline"],
        consultationCount: 0, // 将在统计时计算
        activePatients: 0,
        totalPatients: 0
    },
    {
        id: "DOC002",
        name: "李医生",
        gender: "female",
        age: 45,
        title: "副主任中医师",
        experience: "20年",
        specialty: ["妇科调理", "小儿推拿", "慢性病管理"],
        introduction: "扶阳派传人,专注妇科及儿科疾病调理,深受患者信赖。",
        status: "offline",
        modes: ["offline"],
        consultationCount: 0,
        activePatients: 0,
        totalPatients: 0
    },
    {
        id: "DOC003",
        name: "王医生",
        gender: "male",
        age: 38,
        title: "主治中医师",
        experience: "15年",
        specialty: ["脾胃调理", "慢性病管理", "针灸推拿"],
        introduction: "擅长脾胃疾病及慢性病调理,注重整体辨证施治。",
        status: "online",
        modes: ["online", "offline"],
        consultationCount: 0,
        activePatients: 0,
        totalPatients: 0
    }
];

// ==================== 数据统计函数 ====================

// 计算医生统计数据
function calculateDoctorStats() {
    DOCTORS_DATA.forEach(doctor => {
        doctor.totalPatients = 0;
        doctor.activePatients = 0;
        doctor.consultationCount = 0;

        PATIENTS_DATA.forEach(patient => {
            // 统计每个医生负责的患者
            patient.courses.forEach(course => {
                doctor.consultationCount += course.consultations.length;

                // 统计活跃患者
                if (patient.status === 'active') {
                    doctor.activePatients++;
                }
            });

            doctor.totalPatients++;
        });
    });
}

// 获取所有病案(扁平化)
function getAllRecords() {
    const records = [];
    PATIENTS_DATA.forEach(patient => {
        patient.courses.forEach(course => {
            records.push({
                ...course,
                patientId: patient.id,
                patientName: patient.name,
                patientGender: patient.gender,
                patientAge: patient.age,
                consultationMode: patient.consultationMode
            });
        });
    });
    return records;
}

// 统计诊疗方法分布
function getMethodDistribution() {
    const methods = { '桂枝法': 0, '附子法': 0, '非附桂法': 0, '其他': 0 };

    PATIENTS_DATA.forEach(patient => {
        patient.courses.forEach(course => {
            course.consultations.forEach(consultation => {
                const method = consultation.method;
                if (method.includes('桂枝法')) methods['桂枝法']++;
                else if (method.includes('附子法')) methods['附子法']++;
                else if (method.includes('理中') || method.includes('归脾')) methods['非附桂法']++;
                else methods['其他']++;
            });
        });
    });

    return methods;
}

// 统计诊疗模式分布
function getModeDistribution() {
    const modes = { 'online': 0, 'offline': 0 };

    PATIENTS_DATA.forEach(patient => {
        modes[patient.consultationMode]++;
    });

    return modes;
}

// 统计疾病分布
function getDiseaseDistribution() {
    const diseases = {};

    PATIENTS_DATA.forEach(patient => {
        patient.courses.forEach(course => {
            diseases[course.disease] = (diseases[course.disease] || 0) + 1;
        });
    });

    // 转换为数组并排序
    return Object.entries(diseases)
        .sort((a, b) => b[1] - a[1])
        .map(([disease, count]) => ({ disease, count }));
}

// 获取总体统计数据
function getOverallStatistics() {
    calculateDoctorStats();

    const totalPatients = PATIENTS_DATA.length;
    const activePatients = PATIENTS_DATA.filter(p => p.status === 'active').length;
    const completedPatients = PATIENTS_DATA.filter(p => p.status === 'completed').length;

    const allRecords = getAllRecords();
    const ongoingRecords = allRecords.filter(r => r.status === 'ongoing').length;
    const healedRecords = allRecords.filter(r => r.status === 'healed').length;

    let totalConsultations = 0;
    PATIENTS_DATA.forEach(patient => {
        patient.courses.forEach(course => {
            totalConsultations += course.consultations.length;
        });
    });

    let totalCommunications = 0;
    PATIENTS_DATA.forEach(patient => {
        patient.courses.forEach(course => {
            if (course.communications) {
                totalCommunications += course.communications.length;
            }
        });
    });

    return {
        totalPatients,
        activePatients,
        completedPatients,
        totalDoctors: DOCTORS_DATA.length,
        onlineDoctors: DOCTORS_DATA.filter(d => d.status === 'online').length,
        totalRecords: allRecords.length,
        ongoingRecords,
        healedRecords,
        totalConsultations,
        totalCommunications,
        methodDistribution: getMethodDistribution(),
        modeDistribution: getModeDistribution(),
        diseaseDistribution: getDiseaseDistribution()
    };
}

// 模拟今日数据
function getTodayStatistics() {
    return {
        todayConsultations: Math.floor(Math.random() * 15) + 5,
        onlineDoctors: Math.floor(Math.random() * 3) + 1,
        waitingPatients: Math.floor(Math.random() * 8),
        newPatients: Math.floor(Math.random() * 5)
    };
}

// ==================== 药房和药店订单数据 ====================

// 药房煎药订单数据（从所有患者收集）
function getAllPharmacyOrders() {
    const orders = [];
    PATIENTS_DATA.forEach(patient => {
        if (patient.deliveryOrders) {
            patient.deliveryOrders.forEach(order => {
                if (order.type === 'pharmacy') {
                    orders.push({
                        ...order,
                        patientId: patient.id,
                        patientName: patient.name,
                        patientPhone: patient.phone
                    });
                }
            });
        }
    });
    return orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
}

// 药店配药订单数据（从所有患者收集）
function getAllDrugstoreOrders() {
    const orders = [];
    PATIENTS_DATA.forEach(patient => {
        if (patient.deliveryOrders) {
            patient.deliveryOrders.forEach(order => {
                if (order.type === 'drugstore') {
                    orders.push({
                        ...order,
                        patientId: patient.id,
                        patientName: patient.name,
                        patientPhone: patient.phone
                    });
                }
            });
        }
    });
    return orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
}

// 获取所有配送订单（药房+药店）
function getAllDeliveryOrders() {
    const orders = [];
    PATIENTS_DATA.forEach(patient => {
        if (patient.deliveryOrders) {
            patient.deliveryOrders.forEach(order => {
                orders.push({
                    ...order,
                    patientId: patient.id,
                    patientName: patient.name,
                    patientPhone: patient.phone
                });
            });
        }
    });
    return orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
}

// 获取药房订单统计
function getPharmacyOrdersStatistics() {
    const orders = getAllPharmacyOrders();
    return {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        processing: orders.filter(o => o.status === 'processing').length,
        completed: orders.filter(o => o.status === 'completed').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        received: orders.filter(o => o.status === 'received').length,
        todayNew: orders.filter(o => isToday(o.orderDate)).length,
        averageProcessTime: calculateAverageProcessTime(orders),
        averageDeliveryTime: calculateAverageDeliveryTime(orders)
    };
}

// 获取药店订单统计
function getDrugstoreOrdersStatistics() {
    const orders = getAllDrugstoreOrders();
    return {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        processing: orders.filter(o => o.status === 'processing').length,
        completed: orders.filter(o => o.status === 'completed').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        received: orders.filter(o => o.status === 'received').length,
        todayNew: orders.filter(o => isToday(o.orderDate)).length
    };
}

// 获取所有配送订单统计
function getAllDeliveryOrdersStatistics() {
    const orders = getAllDeliveryOrders();
    const pharmacyOrders = getAllPharmacyOrders();
    const drugstoreOrders = getAllDrugstoreOrders();

    return {
        total: orders.length,
        pharmacy: pharmacyOrders.length,
        drugstore: drugstoreOrders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        processing: orders.filter(o => o.status === 'processing').length,
        completed: orders.filter(o => o.status === 'completed').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        received: orders.filter(o => o.status === 'received').length,
        todayNew: orders.filter(o => isToday(o.orderDate)).length
    };
}

// 辅助函数：判断是否为今天
function isToday(dateStr) {
    const today = new Date().toISOString().split('T')[0];
    return dateStr === today;
}

// 辅助函数：计算平均处理时长（小时）
function calculateAverageProcessTime(orders) {
    const completedOrders = orders.filter(o => o.status !== 'pending');
    if (completedOrders.length === 0) return 0;

    // 模拟计算（实际应该根据状态历史计算）
    return 3.5;
}

// 辅助函数：计算平均配送时长（天）
function calculateAverageDeliveryTime(orders) {
    const receivedOrders = orders.filter(o => o.status === 'received' && o.actualDelivery);
    if (receivedOrders.length === 0) return 0;

    let totalDays = 0;
    receivedOrders.forEach(order => {
        const orderDate = new Date(order.orderDate);
        const deliveryDate = new Date(order.actualDelivery);
        const diffTime = deliveryDate - orderDate;
        const diffDays = diffTime / (1000 * 60 * 60 * 24);
        totalDays += diffDays;
    });

    return (totalDays / receivedOrders.length).toFixed(1);
}

// 导出数据
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PATIENTS_DATA,
        DOCTORS_DATA,
        getAllRecords,
        getOverallStatistics,
        getTodayStatistics,
        getMethodDistribution,
        getModeDistribution,
        getDiseaseDistribution
    };
}
