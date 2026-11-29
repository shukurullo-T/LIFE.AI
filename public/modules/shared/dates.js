export const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

export const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
export const weekdays = ['Yak', 'Du', 'Se', 'Cho', 'Pay', 'Ju', 'Sha'];

export const dateLabel = value => {
  const [year, month, day] = (value || today()).split('-').map(Number);
  return `${day}-${months[month - 1]} ${year}`;
};

export const displayHours = value => {
  const minutes = Number(value) || 0;
  return minutes >= 60 ? `${Math.floor(minutes / 60)} s ${minutes % 60 ? `${minutes % 60} d` : ''}` : `${minutes} d`;
};
