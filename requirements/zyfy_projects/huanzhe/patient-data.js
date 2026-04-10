// 患者端数据系统 - 使用与医生端相同的数据结构
// 当前登录患者ID (原型模式，可切换查看不同患者视角)
let CURRENT_PATIENT_ID = 1001;

// 患者完整数据 - 从医生端患者列表提取
const PATIENT_DATA = {
    id: 1001,
    name: "郑某某",
    gender: "female",
    age: 48,
    phone: "138****2001",
    idCard: "410***********2234",
    address: "河南省郑州市金水区",
    status: "completed", // ongoing, completed
    registrationDate: "2007-01-18",
    totalCourses: 1,
    totalConsultations: 6,

    // 病程列表
    courses: [
        {
            courseId: 1,
            disease: "慢性肾炎",
            status: "healed", // ongoing, healed, paused
            startDate: "2007-01-18",
            endDate: "2007-04-30",
            initialSymptoms: "头晕，乏力，尿少，下肢浮肿，腰膝酸软，畏寒肢冷，舌淡苔白，脉沉细无力",
            doctorId: 1,
            doctorName: "李明远",
            consultationMode: "offline", // offline, online

            // 诊疗记录
            consultations: [
                {
                    consultationId: 10011,
                    date: "2007-01-18",
                    type: "initial", // initial, followup
                    chiefComplaint: "头晕，乏力，尿少，下肢浮肿1年余",
                    presentIllness: "患者1年前无明显诱因出现头晕乏力，尿少，下肢浮肿，曾在当地医院诊断为慢性肾炎，多方治疗效果不显。现症：头晕乏力，尿少，下肢浮肿，腰膝酸软，畏寒肢冷。",
                    pastHistory: "平素体弱，易感冒",
                    tongueExam: "舌淡苔白",
                    pulseExam: "脉沉细无力",
                    tcmDiagnosis: "水肿（肾阳虚证）",
                    tcmSyndrome: "肾阳虚衰，水湿内停",
                    treatmentPrinciple: "温阳化气，利水消肿",
                    method: "桂枝法合二陈汤",
                    prescription: "桂枝尖15g,苍术15g,茯苓30g,泽泻30g,猪苓30g,半夏15g,陈皮15g,炙甘草10g,生姜30g,大枣10枚",
                    doses: "3剂,日一剂,水煎服",
                    煎煮方法: "加水1500ml，大火煮沸后转小火煎30分钟，滤出药汁约400ml；再加水1000ml煎20分钟，滤出药汁约300ml。两次药汁混合，分三次温服。",
                    注意事项: "忌生冷寒凉，保持温暖，避免劳累",
                    advice: "服药后注意观察尿量变化，3天后复诊",
                    doctorNotes: "患者肾阳虚衰明显，以桂枝法温阳，合二陈汤化湿利水"
                },
                {
                    consultationId: 10012,
                    date: "2007-01-25",
                    type: "followup",
                    chiefComplaint: "服药后尿量增加，浮肿减轻",
                    presentIllness: "服上方3剂后，尿量明显增多，下肢浮肿减轻，头晕乏力有所改善，仍感腰膝酸软，畏寒。",
                    tongueExam: "舌淡红苔薄白",
                    pulseExam: "脉沉细",
                    tcmDiagnosis: "水肿（肾阳虚证）",
                    tcmSyndrome: "肾阳渐复，水湿渐化",
                    treatmentPrinciple: "继续温阳化气，利水消肿，加强补肾",
                    method: "桂枝法合真武汤加减",
                    prescription: "桂枝尖15g,制附片60g(先煎2小时),白术20g,茯苓30g,泽泻30g,猪苓30g,生姜60g,炙甘草10g",
                    doses: "7剂,日一剂,水煎服",
                    煎煮方法: "制附片先煎2小时！然后加入其他药物再煎30分钟",
                    注意事项: "继续忌生冷，注意保暖",
                    advice: "坚持服药，一周后复诊",
                    doctorNotes: "加附子以加强温阳之力，白术健脾利水"
                },
                {
                    consultationId: 10013,
                    date: "2007-02-08",
                    type: "followup",
                    chiefComplaint: "浮肿基本消退，精神好转",
                    presentIllness: "服上方7剂后，下肢浮肿基本消退，尿量正常，头晕乏力明显改善，精神好转，仍有轻度腰膝酸软。",
                    tongueExam: "舌淡红苔薄白",
                    pulseExam: "脉沉",
                    tcmDiagnosis: "水肿（肾阳虚证）",
                    tcmSyndrome: "肾阳渐复，余邪未尽",
                    treatmentPrinciple: "温补肾阳，巩固疗效",
                    method: "附子法",
                    prescription: "制附片90g(先煎2小时),白术15g,淫羊藿20g,巴戟天15g,肉桂10g(后下),炙甘草10g,生姜60g",
                    doses: "14剂,日一剂,水煎服",
                    煎煮方法: "制附片先煎2小时！然后加入除肉桂外其他药物煎30分钟，最后5分钟加入肉桂",
                    注意事项: "继续忌生冷，适当运动",
                    advice: "坚持服药，两周后复诊",
                    doctorNotes: "转以附子法温补肾阳，加淫羊藿、巴戟天补肾壮阳"
                },
                {
                    consultationId: 10014,
                    date: "2007-03-01",
                    type: "followup",
                    chiefComplaint: "症状明显好转，体力恢复",
                    presentIllness: "服上方14剂后，各项症状明显好转，精神体力恢复良好，无浮肿，尿量正常，腰膝酸软明显减轻。",
                    tongueExam: "舌淡红苔薄白",
                    pulseExam: "脉沉有力",
                    tcmDiagnosis: "水肿（恢复期）",
                    tcmSyndrome: "肾阳渐充",
                    treatmentPrinciple: "继续温补肾阳，巩固疗效",
                    method: "附子法",
                    prescription: "制附片90g(先煎2小时),白术15g,淫羊藿20g,巴戟天15g,肉桂10g(后下),炙甘草10g,生姜60g,党参20g,黄芪30g",
                    doses: "21剂,日一剂,水煎服",
                    煎煮方法: "制附片先煎2小时！然后加入除肉桂外其他药物煎30分钟，最后5分钟加入肉桂",
                    注意事项: "继续调理，注意饮食起居",
                    advice: "坚持服药，3周后复诊",
                    doctorNotes: "加党参、黄芪以益气固本"
                },
                {
                    consultationId: 10015,
                    date: "2007-04-05",
                    type: "followup",
                    chiefComplaint: "基本痊愈，体检指标正常",
                    presentIllness: "服上方21剂后，各项症状消失，精神饱满，体力充沛，在医院复查各项指标基本正常。",
                    tongueExam: "舌淡红苔薄白",
                    pulseExam: "脉沉有力",
                    tcmDiagnosis: "病愈",
                    tcmSyndrome: "肾阳充足",
                    treatmentPrinciple: "巩固疗效，预防复发",
                    method: "附子理中丸加减",
                    prescription: "制附片60g(先煎2小时),党参20g,白术15g,干姜15g,炙甘草10g,肉桂6g(后下)",
                    doses: "14剂,日一剂,水煎服",
                    煎煮方法: "制附片先煎2小时！然后加入除肉桂外其他药物煎30分钟，最后5分钟加入肉桂",
                    注意事项: "注意调养，避免受寒，定期复查",
                    advice: "服完后两周再来巩固",
                    doctorNotes: "病愈，以理中法巩固"
                },
                {
                    consultationId: 10016,
                    date: "2007-04-30",
                    type: "followup",
                    chiefComplaint: "痊愈，来巩固疗效",
                    presentIllness: "服上方14剂后，身体状况良好，无任何不适，复查各项指标完全正常。",
                    tongueExam: "舌淡红苔薄白",
                    pulseExam: "脉平和有力",
                    tcmDiagnosis: "病愈",
                    tcmSyndrome: "阳气充足，气血调和",
                    treatmentPrinciple: "健脾益气，固本培元",
                    method: "四君子汤加味",
                    prescription: "党参20g,白术15g,茯苓20g,炙甘草10g,黄芪30g,陈皮10g",
                    doses: "14剂,日一剂,水煎服",
                    煎煮方法: "常规煎煮",
                    注意事项: "继续保持良好生活习惯，定期体检",
                    advice: "服完即可，如有不适随时就诊",
                    doctorNotes: "痊愈，以四君子汤善后"
                }
            ],

            // 医患沟通记录
            communications: [
                {
                    id: 1,
                    date: "2007-01-20",
                    time: "10:15",
                    sender: "patient",
                    message: "李医生，您好！我按照您开的方子吃了两天药，感觉小便有点增多，这正常吗？"
                },
                {
                    id: 2,
                    date: "2007-01-20",
                    time: "14:30",
                    sender: "doctor",
                    message: "这是好现象！说明水湿开始排出，继续服药。注意多休息，避免劳累。"
                },
                {
                    id: 3,
                    date: "2007-01-25",
                    time: "09:20",
                    sender: "patient",
                    message: "李医生，服药3天后尿量明显增多，下肢浮肿减轻了很多，太感谢了！"
                },
                {
                    id: 4,
                    date: "2007-01-25",
                    time: "10:15",
                    sender: "doctor",
                    message: "很好，说明药对症了。继续坚持服药，注意保暖，避免受寒。"
                },
                {
                    id: 5,
                    date: "2007-02-10",
                    time: "16:20",
                    sender: "patient",
                    message: "李医生，浮肿基本消退了，就是这个附子需要先煎2小时，比较麻烦，有没有更简单的方法？"
                },
                {
                    id: 6,
                    date: "2007-02-10",
                    time: "17:00",
                    sender: "doctor",
                    message: "附子先煎是为了降低毒性，确保安全，这个步骤不能省略。可以用电砂锅，设置好时间自动煎煮，会方便很多。"
                },
                {
                    id: 7,
                    date: "2007-02-11",
                    time: "08:30",
                    sender: "patient",
                    message: "好的，我明白了，为了健康，麻烦点也值得！"
                },
                {
                    id: 8,
                    date: "2007-03-05",
                    time: "11:45",
                    sender: "patient",
                    message: "李医生，我这几天感觉精神好多了，家人都说我气色也变好了！"
                },
                {
                    id: 9,
                    date: "2007-03-05",
                    time: "14:20",
                    sender: "doctor",
                    message: "很好！这说明阳气在恢复。继续坚持，中医讲究固本培元，需要慢慢调养。"
                },
                {
                    id: 10,
                    date: "2007-03-15",
                    time: "16:45",
                    sender: "patient",
                    message: "李医生，我去医院复查了，医生说各项指标都在好转，让我继续治疗！"
                },
                {
                    id: 11,
                    date: "2007-03-15",
                    time: "17:20",
                    sender: "doctor",
                    message: "恭喜你！继续坚持，中医治病求本，需要一定时间巩固疗效。"
                },
                {
                    id: 12,
                    date: "2007-04-08",
                    time: "09:15",
                    sender: "patient",
                    message: "李医生，最新复查结果出来了，各项指标都正常了！真是太感谢您了！"
                },
                {
                    id: 13,
                    date: "2007-04-08",
                    time: "10:30",
                    sender: "doctor",
                    message: "这是好消息！不过还需要巩固一段时间，防止复发。继续按处方服药，保持良好的生活习惯。"
                },
                {
                    id: 14,
                    date: "2007-04-28",
                    time: "15:30",
                    sender: "patient",
                    message: "李医生，我想问一下，以后日常生活中要注意些什么？"
                },
                {
                    id: 15,
                    date: "2007-04-28",
                    time: "16:15",
                    sender: "doctor",
                    message: "注意保暖，不要贪凉；饮食清淡，少吃生冷寒凉的食物；保持规律作息，不要熬夜；适当运动，但不要过度劳累。"
                },
                {
                    id: 16,
                    date: "2007-05-10",
                    time: "14:00",
                    sender: "patient",
                    message: "李医生，我已经完全康复了，感谢您的精心治疗！我会把您推荐给有需要的朋友。"
                },
                {
                    id: 17,
                    date: "2007-05-10",
                    time: "15:30",
                    sender: "doctor",
                    message: "祝贺你康复！以后要注意调养身体，避免受寒，定期体检。有任何不适随时联系。"
                }
            ],

            // 用药记录
            medicationRecords: [
                {
                    recordId: 1,
                    consultationId: 10011,
                    startDate: "2007-01-18",
                    endDate: "2007-01-21",
                    prescriptionName: "桂枝法合二陈汤",
                    totalDoses: 3,
                    completedDoses: 3,
                    status: "completed",
                    adherence: 100
                },
                {
                    recordId: 2,
                    consultationId: 10012,
                    startDate: "2007-01-25",
                    endDate: "2007-02-01",
                    prescriptionName: "桂枝法合真武汤加减",
                    totalDoses: 7,
                    completedDoses: 7,
                    status: "completed",
                    adherence: 100
                },
                {
                    recordId: 3,
                    consultationId: 10013,
                    startDate: "2007-02-08",
                    endDate: "2007-02-22",
                    prescriptionName: "附子法",
                    totalDoses: 14,
                    completedDoses: 14,
                    status: "completed",
                    adherence: 100
                },
                {
                    recordId: 4,
                    consultationId: 10014,
                    startDate: "2007-03-01",
                    endDate: "2007-03-22",
                    prescriptionName: "附子法加党参黄芪",
                    totalDoses: 21,
                    completedDoses: 21,
                    status: "completed",
                    adherence: 100
                },
                {
                    recordId: 5,
                    consultationId: 10015,
                    startDate: "2007-04-05",
                    endDate: "2007-04-19",
                    prescriptionName: "附子理中丸加减",
                    totalDoses: 14,
                    completedDoses: 14,
                    status: "completed",
                    adherence: 100
                },
                {
                    recordId: 6,
                    consultationId: 10016,
                    startDate: "2007-04-30",
                    endDate: "2007-05-14",
                    prescriptionName: "四君子汤加味",
                    totalDoses: 14,
                    completedDoses: 14,
                    status: "completed",
                    adherence: 100
                }
            ]
        }
    ],

    // 预约记录
    appointments: [
        {
            appointmentId: 2001,
            type: "offline", // offline, online
            doctorId: 1,
            doctorName: "李明远",
            appointmentDate: "2007-01-18",
            appointmentTime: "09:00",
            status: "completed", // pending, confirmed, completed, cancelled
            reason: "慢性肾炎初诊",
            createTime: "2007-01-15 14:30"
        },
        {
            appointmentId: 2002,
            type: "offline",
            doctorId: 1,
            doctorName: "李明远",
            appointmentDate: "2007-02-08",
            appointmentTime: "14:00",
            status: "completed",
            reason: "慢性肾炎复诊",
            createTime: "2007-02-05 10:15"
        },
        {
            appointmentId: 2003,
            type: "offline",
            doctorId: 1,
            doctorName: "李明远",
            appointmentDate: "2007-04-30",
            appointmentTime: "14:00",
            status: "completed",
            reason: "巩固疗效",
            createTime: "2007-04-27 09:30"
        }
    ],

    // 药品配送订单
    deliveryOrders: [
        {
            orderId: 'PH2025001',
            prescriptionId: 'RX2025001',
            consultationId: 10011,
            type: 'pharmacy', // pharmacy: 药房煎药, drugstore: 药店中成药
            patientName: '郑某某',
            patientPhone: '138****2001',
            orderDate: '2007-01-18',
            status: 'received', // pending: 待处理, processing: 煎制中/配药中, completed: 已完成, shipped: 已发货, received: 已签收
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
                doses: '3剂,日一剂,水煎服',
                cookingMethod: '加水1500ml，大火煮沸后转小火煎30分钟，滤出药汁约400ml；再加水1000ml煎20分钟，滤出药汁约300ml。两次药汁混合，分三次温服。',
                precautions: '忌生冷寒凉，保持温暖，避免劳累'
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
                {status: 'processing', time: '2007-01-25 14:30', note: '药房开始煎制药物（附子需先煎2小时）'},
                {status: 'completed', time: '2007-01-26 11:00', note: '药物煎制完成，已包装'},
                {status: 'shipped', time: '2007-01-26 16:00', note: '已通过顺丰快递发出'},
                {status: 'received', time: '2007-01-27 15:20', note: '患者已签收'}
            ],
            prescription: {
                diagnosis: '水肿（肾阳虚证）',
                method: '桂枝法合真武汤加减',
                medicines: '桂枝尖15g,制附片60g(先煎2小时),白术20g,茯苓30g,泽泻30g,猪苓30g,生姜60g,炙甘草10g',
                doses: '7剂,日一剂,水煎服',
                cookingMethod: '制附片先煎2小时！然后加入其他药物再煎30分钟',
                precautions: '继续忌生冷，注意保暖'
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
                doses: '按说明书服用',
                instructions: '金匮肾气丸每次1袋，每日2次，饭后温水送服。桂附地黄丸每次8丸，每日3次，饭后温水送服。',
                precautions: '忌生冷、寒凉食物；注意保暖；孕妇禁用'
            }
        }
    ]
};

// 医生信息（供患者选择）
const DOCTORS_DATA = [
    {
        id: 1,
        name: "李明远",
        title: "主任中医师",
        avatar: "fa-user-md",
        experience: "50年",
        expertise: "擅长运用扶阳理论治疗各种慢性病、疑难病",
        availableOffline: true,
        availableOnline: true,
        offlineSchedule: [
            { day: "周一", slots: ["09:00", "10:00", "14:00", "15:00"] },
            { day: "周三", slots: ["09:00", "10:00", "14:00", "15:00"] },
            { day: "周五", slots: ["09:00", "10:00", "14:00", "15:00"] }
        ],
        rating: 4.9,
        consultationFee: 200
    },
    {
        id: 2,
        name: "王建国",
        title: "副主任中医师",
        avatar: "fa-user-md",
        experience: "30年",
        expertise: "擅长治疗消化系统疾病、呼吸系统疾病",
        availableOffline: true,
        availableOnline: true,
        offlineSchedule: [
            { day: "周二", slots: ["09:00", "10:00", "14:00", "15:00"] },
            { day: "周四", slots: ["09:00", "10:00", "14:00", "15:00"] },
            { day: "周六", slots: ["09:00", "10:00"] }
        ],
        rating: 4.8,
        consultationFee: 150
    },
    {
        id: 3,
        name: "张慧芳",
        title: "主治中医师",
        avatar: "fa-user-md",
        experience: "20年",
        expertise: "擅长治疗月经不调、宫寒痛经、更年期综合征",
        availableOffline: true,
        availableOnline: true,
        offlineSchedule: [
            { day: "周一", slots: ["14:00", "15:00", "16:00"] },
            { day: "周三", slots: ["14:00", "15:00", "16:00"] },
            { day: "周五", slots: ["14:00", "15:00", "16:00"] }
        ],
        rating: 4.7,
        consultationFee: 120
    },
    {
        id: 4,
        name: "陈志强",
        title: "主任中医师",
        avatar: "fa-user-md",
        experience: "35年",
        expertise: "擅长治疗各种外科疑难病症、疮疡、骨伤",
        availableOffline: true,
        availableOnline: false,
        offlineSchedule: [
            { day: "周二", slots: ["09:00", "10:00", "11:00"] },
            { day: "周四", slots: ["09:00", "10:00", "11:00"] }
        ],
        rating: 4.9,
        consultationFee: 180
    },
    {
        id: 5,
        name: "刘晓燕",
        title: "副主任中医师",
        avatar: "fa-user-md",
        experience: "25年",
        expertise: "擅长治疗小儿咳嗽、发热、消化不良、生长发育问题",
        availableOffline: true,
        availableOnline: true,
        offlineSchedule: [
            { day: "周一", slots: ["09:00", "10:00", "14:00"] },
            { day: "周三", slots: ["09:00", "10:00", "14:00"] },
            { day: "周五", slots: ["09:00", "10:00", "14:00"] }
        ],
        rating: 4.8,
        consultationFee: 130
    },
    {
        id: 6,
        name: "赵文军",
        title: "主治中医师",
        avatar: "fa-user-md",
        experience: "15年",
        expertise: "擅长针灸治疗各种痛症、面瘫、中风后遗症",
        availableOffline: true,
        availableOnline: false,
        offlineSchedule: [
            { day: "周二", slots: ["14:00", "15:00", "16:00"] },
            { day: "周四", slots: ["14:00", "15:00", "16:00"] },
            { day: "周六", slots: ["09:00", "10:00"] }
        ],
        rating: 4.6,
        consultationFee: 100
    }
];

// 工具函数：获取当前患者数据
function getCurrentPatient() {
    return PATIENT_DATA;
}

// 工具函数：获取患者所有病程
function getPatientCourses() {
    return PATIENT_DATA.courses;
}

// 工具函数：获取患者所有诊疗记录
function getPatientConsultations() {
    const consultations = [];
    PATIENT_DATA.courses.forEach(course => {
        course.consultations.forEach(consultation => {
            consultations.push({
                ...consultation,
                disease: course.disease,
                doctorName: course.doctorName
            });
        });
    });
    return consultations.sort((a, b) => new Date(b.date) - new Date(a.date));
}

// 工具函数：获取患者所有医患沟通记录
function getPatientCommunications() {
    const communications = [];
    PATIENT_DATA.courses.forEach(course => {
        course.communications.forEach(comm => {
            communications.push({
                ...comm,
                disease: course.disease,
                doctorName: course.doctorName
            });
        });
    });
    return communications.sort((a, b) => {
        const dateTimeA = new Date(a.date + ' ' + a.time);
        const dateTimeB = new Date(b.date + ' ' + b.time);
        return dateTimeB - dateTimeA;
    });
}

// 工具函数：获取患者所有用药记录
function getPatientMedicationRecords() {
    const medications = [];
    PATIENT_DATA.courses.forEach(course => {
        course.medicationRecords.forEach(med => {
            medications.push({
                ...med,
                disease: course.disease,
                doctorName: course.doctorName
            });
        });
    });
    return medications.sort((a, b) => new Date(b.startDate) - new Date(a.startDate));
}

// 工具函数：获取患者所有预约
function getPatientAppointments() {
    return PATIENT_DATA.appointments.sort((a, b) => {
        return new Date(b.appointmentDate) - new Date(a.appointmentDate);
    });
}

// 工具函数：获取医生信息
function getDoctorById(doctorId) {
    return DOCTORS_DATA.find(doctor => doctor.id === doctorId);
}

// 工具函数：获取所有医生
function getAllDoctors() {
    return DOCTORS_DATA;
}

// 工具函数：获取在线问诊医生
function getOnlineDoctors() {
    return DOCTORS_DATA.filter(doctor => doctor.availableOnline);
}

// 工具函数：获取线下问诊医生
function getOfflineDoctors() {
    return DOCTORS_DATA.filter(doctor => doctor.availableOffline);
}

// 工具函数：根据ID获取诊疗记录详情
function getConsultationById(consultationId) {
    for (let course of PATIENT_DATA.courses) {
        const consultation = course.consultations.find(c => c.consultationId === consultationId);
        if (consultation) {
            return {
                ...consultation,
                disease: course.disease,
                doctorName: course.doctorName,
                courseName: course.disease
            };
        }
    }
    return null;
}

// 工具函数：格式化日期
function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

// 工具函数：计算病程持续天数
function calculateCourseDuration(startDate, endDate) {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
}

// 工具函数：获取统计数据
function getPatientStatistics() {
    return {
        totalCourses: PATIENT_DATA.courses.length,
        totalConsultations: getPatientConsultations().length,
        totalCommunications: getPatientCommunications().length,
        totalAppointments: PATIENT_DATA.appointments.length,
        activeCourses: PATIENT_DATA.courses.filter(c => c.status === 'ongoing').length,
        healedCourses: PATIENT_DATA.courses.filter(c => c.status === 'healed').length,
        totalDeliveryOrders: PATIENT_DATA.deliveryOrders.length,
        pendingDeliveries: PATIENT_DATA.deliveryOrders.filter(o => o.status === 'pending' || o.status === 'processing').length,
        shippedDeliveries: PATIENT_DATA.deliveryOrders.filter(o => o.status === 'shipped').length
    };
}

// ==================== 配送订单相关函数 ====================

// 获取所有配送订单
function getAllDeliveryOrders() {
    return PATIENT_DATA.deliveryOrders.sort((a, b) => {
        return new Date(b.orderDate) - new Date(a.orderDate);
    });
}

// 根据状态获取配送订单
function getDeliveryOrdersByStatus(status) {
    if (status === 'all') {
        return getAllDeliveryOrders();
    }
    return PATIENT_DATA.deliveryOrders.filter(order => order.status === status)
        .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
}

// 根据类型获取配送订单
function getDeliveryOrdersByType(type) {
    return PATIENT_DATA.deliveryOrders.filter(order => order.type === type)
        .sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
}

// 根据订单ID获取配送订单
function getDeliveryOrderById(orderId) {
    return PATIENT_DATA.deliveryOrders.find(order => order.orderId === orderId);
}

// 获取配送订单统计
function getDeliveryOrdersStatistics() {
    const orders = PATIENT_DATA.deliveryOrders;
    return {
        total: orders.length,
        pending: orders.filter(o => o.status === 'pending').length,
        processing: orders.filter(o => o.status === 'processing').length,
        completed: orders.filter(o => o.status === 'completed').length,
        shipped: orders.filter(o => o.status === 'shipped').length,
        received: orders.filter(o => o.status === 'received').length,
        pharmacy: orders.filter(o => o.type === 'pharmacy').length,
        drugstore: orders.filter(o => o.type === 'drugstore').length
    };
}

// 获取状态标签配置
function getDeliveryStatusConfig(status) {
    const configs = {
        pending: {
            label: '待处理',
            icon: '<i class="fa fa-clock-o"></i>',
            bgClass: 'bg-orange-100',
            textClass: 'text-orange-700',
            progressPercent: 10
        },
        processing: {
            label: '煎制中',
            icon: '<i class="fa fa-fire"></i>',
            bgClass: 'bg-purple-100',
            textClass: 'text-purple-700',
            progressPercent: 35
        },
        completed: {
            label: '已完成',
            icon: '<i class="fa fa-check-circle"></i>',
            bgClass: 'bg-green-100',
            textClass: 'text-green-700',
            progressPercent: 60
        },
        shipped: {
            label: '运输中',
            icon: '<i class="fa fa-truck"></i>',
            bgClass: 'bg-blue-100',
            textClass: 'text-blue-700',
            progressPercent: 85
        },
        received: {
            label: '已签收',
            icon: '<i class="fa fa-check-square"></i>',
            bgClass: 'bg-fuyang-gold/20',
            textClass: 'text-fuyang-red',
            progressPercent: 100
        }
    };
    return configs[status] || configs.pending;
}

// 获取订单类型标签配置
function getOrderTypeConfig(type) {
    const configs = {
        pharmacy: {
            label: '药包配送',
            icon: '<i class="fa fa-flask"></i>',
            bgClass: 'bg-green-500',
            textClass: 'text-white'
        },
        drugstore: {
            label: '药店配药',
            icon: '<i class="fa fa-shopping-bag"></i>',
            bgClass: 'bg-blue-500',
            textClass: 'text-white'
        }
    };
    return configs[type] || configs.pharmacy;
}
