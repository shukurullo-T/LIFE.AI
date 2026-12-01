export async function api(path, options = {}) {
  let response;

  try {
    response = await fetch(path, {
      credentials: 'same-origin',
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Serverga ulanib bo‘lmadi. LIFE AI serveri (BOSHLASH.bat) ishlab turganini tekshiring va sahifani yangilang.');
    }
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    if (response.status === 404 || response.status === 405) {
      throw new Error(`API manzili topilmadi (${response.status}). Sahifa backend API’siz joydan ochilgan bo‘lishi mumkin.`);
    }
    throw new Error(`Server kutilmagan javob qaytardi (${response.status}).`);
  }

  if (!response.ok) throw new Error(data.error || `So‘rov bajarilmadi (${response.status}).`);
  return data;
}
