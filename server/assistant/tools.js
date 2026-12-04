const emptyParameters = {
  type: 'object',
  properties: {},
  required: [],
  additionalProperties: false,
};

const nullableString = description => ({
  anyOf: [{ type: 'string', description }, { type: 'null' }],
});

const nullableNumber = (description, minimum, maximum) => ({
  anyOf: [{ type: 'number', minimum, maximum, description }, { type: 'null' }],
});

export const agentTools = [
  {
    type: 'function',
    name: 'get_goals',
    description: 'Foydalanuvchining saqlangan maqsadlarini ko‘rish.',
    parameters: emptyParameters,
  },
  {
    type: 'function',
    name: 'get_open_tasks',
    description: 'Bajarilmagan vazifalarni ko‘rish.',
    parameters: emptyParameters,
  },
  {
    type: 'function',
    name: 'get_recent_journal',
    description: 'Oxirgi kundalik yozuvlarini ko‘rish.',
    parameters: emptyParameters,
  },
  {
    type: 'function',
    name: 'get_memories',
    description: 'Foydalanuvchining saqlangan AI xotiralarini ko‘rish.',
    parameters: emptyParameters,
  },
  {
    type: 'function',
    name: 'get_screen_time',
    description: 'Foydalanuvchining kunlik, haftalik va oylik ekran vaqti hamda ilova limitlarini ko‘rish.',
    parameters: emptyParameters,
  },
  {
    type: 'function',
    name: 'get_daily_report',
    description: 'Bugungi aqlli kunlik hisobot, fanlar, test natijalari va fokus statistikasini ko‘rish.',
    parameters: emptyParameters,
  },
  {
    type: 'function',
    name: 'create_task',
    description: 'Foydalanuvchi yangi vazifa qo‘shishni so‘raganda ishlatiladi.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Vazifaning qisqa nomi.' },
        date: nullableString('Muddat YYYY-MM-DD formatida yoki null.'),
      },
      required: ['title', 'date'],
      additionalProperties: false,
    },
  },
  {
    type: 'function',
    name: 'complete_task',
    description: 'Mavjud vazifani bajarildi deb belgilash.',
    parameters: {
      type: 'object',
      properties: {
        titleQuery: { type: 'string', description: 'Vazifa nomidan qism.' },
      },
      required: ['titleQuery'],
      additionalProperties: false,
    },
  },
  {
    type: 'function',
    name: 'save_journal',
    description: 'Kundalik yozuvi yaratish.',
    parameters: {
      type: 'object',
      properties: {
        date: nullableString('Sana YYYY-MM-DD formatida yoki null.'),
        text: { type: 'string', description: 'Kundalik matni.' },
        mood: nullableString('Kayfiyat yoki null.'),
        studyMinutes: nullableNumber('O‘qish daqiqalari yoki null.', 0, 1440),
        workMinutes: nullableNumber('Ish daqiqalari yoki null.', 0, 1440),
        sportMinutes: nullableNumber('Sport daqiqalari yoki null.', 0, 1440),
        sleepHours: nullableNumber('Uyqu soatlari yoki null.', 0, 24),
      },
      required: ['date', 'text', 'mood', 'studyMinutes', 'workMinutes', 'sportMinutes', 'sleepHours'],
      additionalProperties: false,
    },
  },
  {
    type: 'function',
    name: 'adjust_journal',
    description: 'Berilgan sanadagi kundalik yozuvlaridan ortiqcha qo‘shilgan soat/daqiqalarni ayirish yoki tuzatish.',
    parameters: {
      type: 'object',
      properties: {
        date: nullableString('Sana YYYY-MM-DD formatida (masalan bugungi yoki kechagi sana).'),
        deltaMinutes: { type: 'number', minimum: -1440, maximum: 1440, description: 'O‘zgartirish daqiqalarda (ayirish uchun manfiy, masalan -120).' },
        field: nullableString('study, work, sport yoki any.'),
      },
      required: ['date', 'deltaMinutes', 'field'],
      additionalProperties: false,
    },
  },
  {
    type: 'function',
    name: 'delete_journal',
    description: 'Berilgan sanadagi eng oxirgi noto‘g‘ri saqlangan kundalik yozuvini o‘chirish.',
    parameters: {
      type: 'object',
      properties: {
        date: nullableString('Sana YYYY-MM-DD formatida yoki null.'),
      },
      required: ['date'],
      additionalProperties: false,
    },
  },
  {
    type: 'function',
    name: 'create_goal',
    description: 'Yangi maqsad qo‘shish.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', description: 'Maqsad nomi.' },
        progress: nullableNumber('Bajarilish foizi 0-100.', 0, 100),
      },
      required: ['title', 'progress'],
      additionalProperties: false,
    },
  },
  {
    type: 'function',
    name: 'save_memory',
    description: 'Foydalanuvchi eslab qolishni so‘ragan ma’lumotni AI xotirasiga saqlash.',
    parameters: {
      type: 'object',
      properties: {
        content: { type: 'string', description: 'Eslab qolinadigan ma’lumot.' },
        category: nullableString('Turkum: Shaxsiy, Maqsad, O‘qish, Odat yoki Boshqa.'),
      },
      required: ['content', 'category'],
      additionalProperties: false,
    },
  },
];

const optionalText = value => (value == null ? null : String(value).trim());
const optionalNumber = value => (value == null ? null : Number(value));

export async function executeAgentTool(name, args, actions) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Amal parametrlari noto‘g‘ri.');

  switch (name) {
    case 'get_goals':
      return await actions.getGoals();
    case 'get_open_tasks':
      return await actions.getOpenTasks();
    case 'get_recent_journal':
      return await actions.getRecentJournal();
    case 'get_memories':
      return actions.getMemories ? await actions.getMemories() : [];
    case 'get_screen_time':
      return actions.getScreenTime ? await actions.getScreenTime() : { hasRealData: false };
    case 'get_daily_report':
      return actions.getDailyReport ? await actions.getDailyReport() : null;
    case 'create_task': {
      const title = String(args.title ?? '').trim();
      if (!title) throw new Error('Vazifa nomi kerak.');
      const date = optionalText(args.date);
      if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Vazifa sanasi YYYY-MM-DD formatida bo‘lishi kerak.');
      return await actions.createTask({ title, date });
    }
    case 'complete_task': {
      if (!actions.completeTask) throw new Error('Vazifani yangilash mavjud emas.');
      return await actions.completeTask(String(args.titleQuery ?? '').trim());
    }
    case 'save_journal': {
      const text = String(args.text ?? '').trim();
      if (!text) throw new Error('Kundalik matni bo‘sh bo‘lmasin.');
      const date = optionalText(args.date);
      if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Kundalik sanasi YYYY-MM-DD formatida bo‘lishi kerak.');
      return await actions.saveJournal({
        date,
        text,
        mood: optionalText(args.mood),
        studyMinutes: optionalNumber(args.studyMinutes),
        workMinutes: optionalNumber(args.workMinutes),
        sportMinutes: optionalNumber(args.sportMinutes),
        sleepHours: optionalNumber(args.sleepHours),
      });
    }
    case 'adjust_journal': {
      if (!actions.adjustJournal) throw new Error('Kundalikni tuzatish mavjud emas.');
      const date = optionalText(args.date);
      const deltaMinutes = Number(args.deltaMinutes) || 0;
      const field = optionalText(args.field) || 'any';
      return await actions.adjustJournal({ date, deltaMinutes, field });
    }
    case 'delete_journal': {
      if (!actions.deleteJournal) throw new Error('Kundalikni o‘chirish mavjud emas.');
      return await actions.deleteJournal(optionalText(args.date));
    }
    case 'create_goal': {
      if (!actions.createGoal) throw new Error('Maqsad qo‘shish mavjud emas.');
      const title = String(args.title ?? '').trim();
      if (!title) throw new Error('Maqsad nomi kerak.');
      return await actions.createGoal({ title, progress: optionalNumber(args.progress) || 0 });
    }
    case 'save_memory': {
      if (!actions.saveMemory) throw new Error('Xotira saqlash mavjud emas.');
      const content = String(args.content ?? '').trim();
      if (!content) throw new Error('Xotira matni kerak.');
      return await actions.saveMemory({ content, category: optionalText(args.category) || 'Shaxsiy' });
    }
    default:
      throw new Error('Bu agent amali ruxsat etilmagan.');
  }
}
