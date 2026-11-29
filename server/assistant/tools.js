const emptyParameters = {
  type: 'object',
  properties: {},
  required: [],
  additionalProperties: false,
};

const nullableString = description => ({
  anyOf: [{ type: 'string', description }, { type: 'null' }],
});

const nullableNumber = (description, maximum) => ({
  anyOf: [{ type: 'number', minimum: 0, maximum, description }, { type: 'null' }],
});

export const agentTools = [
  {
    type: 'function',
    function: {
      name: 'get_goals',
      description: 'Foydalanuvchining saqlangan maqsadlarini ko‘rish. Maqsadlar yoki ularga mos reja haqida so‘ralsa ishlat.',
      parameters: emptyParameters,
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_open_tasks',
      description: 'Bajarilmagan vazifalarni ko‘rish. Vazifalar yoki ertangi reja haqida so‘ralsa ishlat.',
      parameters: emptyParameters,
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_recent_journal',
      description: 'Oxirgi kundalik yozuvlarini ko‘rish. Foydalanuvchi kuni yoki faoliyati haqida tahlil so‘rasa ishlat.',
      parameters: emptyParameters,
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_task',
      description: 'Foydalanuvchi aniq vazifa qo‘shishni yoki yaratishni so‘ragandagina yangi vazifa saqlaydi. Reja taklif qilishning o‘zi vazifa saqlashga ruxsat emas.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Vazifaning qisqa nomi.' },
          date: nullableString('Muddat YYYY-MM-DD formatida yoki sana aytilmagan bo‘lsa null.'),
        },
        required: ['title', 'date'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'save_journal',
      description: 'Faqat foydalanuvchi kundalikni saqlashni aniq so‘raganda yangi kundalik yozuvi yaratadi. Foydalanuvchi aytmagan ma’lumotlarni to‘qima; noma’lum raqamli qiymatlar uchun null yubor.',
      parameters: {
        type: 'object',
        properties: {
          date: nullableString('Sana YYYY-MM-DD formatida; foydalanuvchi bugungi kun desa, bugungi sanani ishlat; noma’lum bo‘lsa null.'),
          text: { type: 'string', description: 'Foydalanuvchi aytgan voqealarning ixcham, mazmunini o‘zgartirmaydigan qaydi.' },
          mood: nullableString('Foydalanuvchi o‘zi bildirgan kayfiyat yoki null.'),
          studyMinutes: nullableNumber('O‘qish daqiqalari yoki null.', 1440),
          workMinutes: nullableNumber('Ish yoki dasturlash daqiqalari yoki null.', 1440),
          sportMinutes: nullableNumber('Sport daqiqalari yoki null.', 1440),
          sleepHours: nullableNumber('Uyqu soatlari yoki null.', 24),
        },
        required: ['date', 'text', 'mood', 'studyMinutes', 'workMinutes', 'sportMinutes', 'sleepHours'],
        additionalProperties: false,
      },
    },
  },
];

const optionalText = value => value == null ? null : String(value).trim();
const optionalNumber = value => value == null ? null : Number(value);

export async function executeAgentTool(name, args, actions) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw new Error('Amal parametrlari noto‘g‘ri.');

  switch (name) {
    case 'get_goals':
      return await actions.getGoals();
    case 'get_open_tasks':
      return await actions.getOpenTasks();
    case 'get_recent_journal':
      return await actions.getRecentJournal();
    case 'create_task': {
      if (actions.allowCreateTask !== true) throw new Error('Vazifa saqlash uchun foydalanuvchining aniq so‘rovi kerak.');
      const title = String(args.title ?? '').trim();
      if (!title) throw new Error('Vazifa nomi kerak.');
      const date = optionalText(args.date);
      if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Vazifa sanasi YYYY-MM-DD formatida bo‘lishi kerak.');
      return await actions.createTask({ title, date });
    }
    case 'save_journal': {
      if (actions.allowSaveJournal !== true) throw new Error('Kundalikni saqlash uchun foydalanuvchining aniq so‘rovi kerak.');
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
    default:
      throw new Error('Bu agent amali ruxsat etilmagan.');
  }
}
