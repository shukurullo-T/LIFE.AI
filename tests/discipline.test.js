import test from 'node:test';
import assert from 'node:assert/strict';
import { makeApp } from '../server/index.js';
import { isDuringSleepHours, evaluateSubjectPerformance } from '../server/discipline.js';

test('discipline system: screen time, notifications, subjects, SRS quizzes, focus, mentor modes, and daily report', async t => {
  const { server, store } = makeApp({ database: ':memory:', apiKey: '' });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
    store.db.close();
  });

  const base = `http://127.0.0.1:${server.address().port}`;
  async function request(path, { method = 'GET', data, cookie, bearer } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(cookie ? { cookie } : {}),
        ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}),
      },
      ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    });
    return {
      status: res.status,
      data: await res.json(),
      cookie: res.headers.get('set-cookie')?.split(';')[0],
    };
  }

  // Register user & create open task
  const reg = await request('/api/auth/register', {
    method: 'POST',
    data: { name: 'Dilshod', email: 'dilshod@example.test', password: 'strongpassword123' },
  });
  assert.equal(reg.status, 201);
  const cookie = reg.cookie;

  await request('/api/records/task', {
    method: 'POST',
    cookie,
    data: { title: 'Ingliz tilidan 50 ta soz yodlash', date: '2026-12-04', done: false },
  });

  // 1. Sleep hours protection unit check
  assert.equal(isDuringSleepHours('23:00', '07:00', 23 * 60 + 30), true);
  assert.equal(isDuringSleepHours('23:00', '07:00', 2 * 60), true);
  assert.equal(isDuringSleepHours('23:00', '07:00', 10 * 60), false);

  // 2. Non-manual sync requires consent; manual works and triggers Instagram 30m limit
  const tokenRes = await request('/api/discipline/sync-token', { method: 'POST', cookie, data: {} });
  assert.equal(tokenRes.status, 200);
  const syncToken = tokenRes.data.token;
  assert.ok(syncToken.startsWith('lai_'));

  // Disable consent temporarily to verify privacy block
  await request('/api/discipline/settings', {
    method: 'PATCH',
    cookie,
    data: { trackingConsent: false, sleepStart: '02:00', sleepEnd: '03:00' }, // outside test hours so notif fires
  });
  const blockedSync = await request('/api/sync/screen-time', {
    method: 'POST',
    bearer: syncToken,
    data: { platform: 'browser', source: 'browser_extension', entries: [{ appName: 'Instagram', minutes: 10 }] },
  });
  assert.equal(blockedSync.status, 500);

  // Re-enable consent & sync Instagram (35m > default 30m limit) + VS Code (60m education)
  await request('/api/discipline/settings', { method: 'PATCH', cookie, data: { trackingConsent: true } });
  const syncOk = await request('/api/sync/screen-time', {
    method: 'POST',
    bearer: syncToken,
    data: {
      platform: 'browser',
      source: 'browser_extension',
      entries: [
        { appName: 'Instagram', category: 'social', minutes: 35 },
        { appName: 'VS Code', category: 'education', minutes: 60 },
      ],
    },
  });
  assert.equal(syncOk.status, 200);
  assert.equal(syncOk.data.inserted, 2);
  assert.equal(syncOk.data.notifications.length, 1);
  assert.ok(syncOk.data.notifications[0].title.includes('Instagram'));

  // Re-checking notifications does not duplicate same app notification
  const notifRecheck = await request('/api/discipline/notifications/check', { method: 'POST', cookie, data: {} });
  assert.equal(notifRecheck.data.newlyTriggered.length, 0);

  // 3. Education mentor: subject + study items + performance evaluation tiers
  const subRes = await request('/api/discipline/subjects', {
    method: 'POST',
    cookie,
    data: { name: 'Ingliz tili', category: 'language', dailyGoalMinutes: 60, dailyGoalWords: 50, currentLevel: 'B1' },
  });
  assert.equal(subRes.status, 201);
  const subjectId = subRes.data.subject.id;

  const eval20 = evaluateSubjectPerformance({ name: 'Ingliz tili', category: 'language', daily_goal_words: 50 }, 20, 50, null);
  const eval35 = evaluateSubjectPerformance({ name: 'Ingliz tili', category: 'language', daily_goal_words: 50 }, 35, 65, null);
  const eval65 = evaluateSubjectPerformance({ name: 'Ingliz tili', category: 'language', daily_goal_words: 50 }, 65, 80, 90);
  const eval105 = evaluateSubjectPerformance({ name: 'Ingliz tili', category: 'language', daily_goal_words: 50 }, 105, 88, 92);
  assert.equal(eval20.tier, 'small_steps');
  assert.equal(eval35.tier, 'momentum');
  assert.equal(eval65.tier, 'goal_met');
  assert.equal(eval65.recommendTest, true);
  assert.equal(eval105.tier, 'high_mastery');

  const itemsRes = await request('/api/discipline/study-items', {
    method: 'POST',
    cookie,
    data: {
      subjectId,
      itemType: 'word',
      items: [
        { prompt: 'discipline', answer: 'intizom' },
        { prompt: 'consistency', answer: 'barqarorlik' },
        { prompt: 'achieve', answer: 'erishmoq' },
      ],
    },
  });
  assert.equal(itemsRes.status, 201);
  assert.equal(itemsRes.data.added.length, 3);

  // 4. Quiz generation (en_uz + coding) & SRS interval updates
  const quizGen = await request('/api/discipline/quizzes/generate', {
    method: 'POST',
    cookie,
    data: { subjectId, quizType: 'en_uz', count: 3 },
  });
  assert.equal(quizGen.status, 200);
  assert.equal(quizGen.data.quiz.questions.length, 3);

  const answers = {};
  quizGen.data.quiz.questions.forEach((q, idx) => {
    answers[q.id] = idx === 0 ? q.answer : 'wrong-answer';
  });
  const quizSub = await request('/api/discipline/quizzes/submit', {
    method: 'POST',
    cookie,
    data: { subjectId, quizType: 'en_uz', questions: quizGen.data.quiz.questions, answers },
  });
  assert.equal(quizSub.status, 200);
  assert.equal(quizSub.data.result.correctCount, 1);
  assert.equal(quizSub.data.result.wrongItems.length, 2);

  const firstItemId = quizGen.data.quiz.questions[0].studyItemId;
  const secondItemId = quizGen.data.quiz.questions[1].studyItemId;
  const item1 = store.db.prepare('SELECT interval_days, correct_count FROM study_items WHERE id=?').get(firstItemId);
  const item2 = store.db.prepare('SELECT interval_days, wrong_count FROM study_items WHERE id=?').get(secondItemId);
  assert.equal(item1.interval_days, 3); // 1 -> 3 on first correct answer
  assert.equal(item1.correct_count, 1);
  assert.equal(item2.interval_days, 1); // stays/resets to 1 on wrong answer
  assert.equal(item2.wrong_count, 1);

  const codingQuiz = await request('/api/discipline/quizzes/generate', {
    method: 'POST',
    cookie,
    data: { quizType: 'coding', count: 3 },
  });
  assert.equal(codingQuiz.data.quiz.questions.length, 3);

  // 5. Focus Mode + device focus-status sync + emergency exit
  const focusStart = await request('/api/discipline/focus/start', {
    method: 'POST',
    cookie,
    data: { durationMinutes: 25, subjectName: 'Ingliz tili', blockedApps: ['Instagram', 'YouTube'] },
  });
  assert.equal(focusStart.status, 200);
  assert.equal(focusStart.data.focus.activeSession.durationMinutes, 25);

  const focusSync = await request('/api/sync/focus-status', { bearer: syncToken });
  assert.equal(focusSync.status, 200);
  assert.equal(focusSync.data.active, true);
  assert.deepEqual(focusSync.data.blockedApps, ['Instagram', 'YouTube']);

  const focusDone = await request('/api/discipline/focus/finish', {
    method: 'POST',
    cookie,
    data: { status: 'completed', actualMinutes: 25 },
  });
  assert.equal(focusDone.data.focus.todayFocusMinutes, 25);

  // 6. AI Mentor mode + Daily Report + Chat integration
  const modeRes = await request('/api/discipline/settings', {
    method: 'PATCH',
    cookie,
    data: { mentorMode: 'strict' },
  });
  assert.equal(modeRes.data.settings.mentorMode, 'strict');

  const repRes = await request('/api/discipline/daily-report', { cookie });
  assert.equal(repRes.status, 200);
  assert.equal(repRes.data.report.screenTime.totalMinutes, 95);
  assert.equal(repRes.data.report.education.newItemsCount, 3);
  assert.equal(repRes.data.report.tomorrowTips.length, 3);

  const chatScreen = await request('/api/chat', {
    method: 'POST',
    cookie,
    data: { text: 'Bugungi ekran vaqtim qancha?' },
  });
  assert.equal(chatScreen.status, 200);
  assert.ok(chatScreen.data.text.includes('Instagram'));
});
