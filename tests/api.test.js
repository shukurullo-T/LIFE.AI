import test from "node:test";
import assert from "node:assert/strict";
import { makeApp } from "../server/index.js";

test("accounts, private records, chat, export, and deletion work together", async (t) => {
  const { server, store } = makeApp({ database: ":memory:", apiKey: "" });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => {
    server.close();
    store.db.close();
  });

  const base = `http://127.0.0.1:${server.address().port}`;
  async function request(path, { method = "GET", data, cookie } = {}) {
    const res = await fetch(base + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(cookie ? { cookie } : {}),
      },
      ...(data === undefined ? {} : { body: JSON.stringify(data) }),
    });
    return {
      status: res.status,
      data: await res.json(),
      cookie: res.headers.get("set-cookie")?.split(";")[0],
    };
  }

  const health = await request("/api/health");
  assert.equal(health.status, 200);
  assert.equal(health.data.ok, true);

  const a = await request("/api/auth/register", {
    method: "POST",
    data: { name: "Ali", email: "ali@example.test", password: "supersecure1" },
  });
  const b = await request("/api/auth/register", {
    method: "POST",
    data: { name: "Vali", email: "vali@example.test", password: "supersecure2" },
  });
  assert.equal(a.status, 201);
  assert.equal(b.status, 201);

  const dupName = await request("/api/auth/register", {
    method: "POST",
    data: { name: "ALI", email: "other@example.test", password: "supersecure3" },
  });
  assert.equal(dupName.status, 409);

  const badLogin = await request("/api/auth/login", {
    method: "POST",
    data: { email: "ali@example.test", password: "wrongpass1" },
  });
  assert.equal(badLogin.status, 401);

  const badRename = await request("/api/profile", {
    method: "PATCH",
    cookie: b.cookie,
    data: { name: "ali" },
  });
  assert.equal(badRename.status, 409);

  const journal = await request("/api/records/journal", {
    method: "POST",
    cookie: a.cookie,
    data: { date: "2026-11-29", text: "Bugun kitob o‘qidim", studyMinutes: 60, mood: "Yaxshi" },
  });
  assert.equal(journal.status, 201);

  const goal = await request("/api/records/goal", {
    method: "POST",
    cookie: a.cookie,
    data: { title: "IELTS", progress: 30 },
  });
  assert.equal(goal.status, 201);
  assert.equal((await request("/api/records/goal/" + goal.data.id, { cookie: b.cookie })).status, 404);
  assert.equal((await request("/api/bootstrap", { cookie: b.cookie })).data.records.length, 0);

  const chat = await request("/api/chat", {
    method: "POST",
    cookie: a.cookie,
    data: { text: "Maqsadlarimni eslat" },
  });
  assert.equal(chat.status, 200);
  assert.match(chat.data.text, /IELTS/);
  assert.equal(chat.data.mode, "local");
  assert.equal((await request("/api/export", { cookie: a.cookie })).data.records.length, 4);

  const dailyReport = await request("/api/chat", {
    method: "POST",
    cookie: a.cookie,
    data: {
      text: "bugun yaxshi dars qildim adashmasam 1:30 soat inglis tilida dars qildim va AI yaratyotgan bazrgi hattolar va momolar desigendeg shulardi togrladim va ovqatlandim toygunmcha",
    },
  });
  assert.equal(dailyReport.status, 200);
  assert.match(dailyReport.data.text, /90 daqiqa/);
  assert.match(dailyReport.data.text, /Ingliz tili/);
  assert.match(dailyReport.data.text, /AI loyiha/);

  const yesterdayReport = await request("/api/chat", {
    method: "POST",
    cookie: a.cookie,
    data: {
      text: "kecha men 1:32 soat dars qildim va kechgi kundi abetlarg yaqin inglis tilidan 1:30 soat dars qildim endi mega nech soat ishlagnmni ay va qoshib qoy kundalik hayot soatmga va tavsiya ber",
    },
  });
  assert.equal(yesterdayReport.status, 200);
  assert.match(yesterdayReport.data.text, /Kechagi/);
  assert.match(yesterdayReport.data.text, /182 daqiqa/);
  assert.doesNotMatch(yesterdayReport.data.text, /ovqatlanib/i);

  const fixHours = await request("/api/chat", {
    method: "POST",
    cookie: a.cookie,
    data: { text: "qara bugungi knga ortqcha 2 soat qoshib qoybsan" },
  });
  assert.equal(fixHours.status, 200);
  assert.match(fixHours.data.text, /olib tashlandi/i);

  const mathRes = await request("/api/chat", {
    method: "POST",
    cookie: a.cookie,
    data: { text: "25 * 4 + 15" },
  });
  assert.equal(mathRes.status, 200);
  assert.match(mathRes.data.text, /115/);

  const memRes = await request("/api/chat", {
    method: "POST",
    cookie: a.cookie,
    data: { text: "eslab qol: har kuni ertalab 6 da turaman" },
  });
  assert.equal(memRes.status, 200);
  assert.match(memRes.data.text, /Xotiramga saqlab/i);

  const changed = await request("/api/records/goal/" + goal.data.id, {
    method: "PUT",
    cookie: a.cookie,
    data: { title: "IELTS 6.5", progress: 65 },
  });
  assert.equal(changed.data.data.progress, 65);

  const audio = await request("/api/records/audio", {
    method: "POST",
    cookie: a.cookie,
    data: { title: "Sinov", data: "data:audio/webm;codecs=opus;base64,QUJD" },
  });
  assert.equal(audio.status, 201);

  const profileEmoji = await request("/api/profile", {
    method: "PATCH",
    cookie: a.cookie,
    data: {
      name: "Ali Valiyev",
      avatarType: "emoji",
      avatarValue: "🚀",
      avatarBg: "emerald",
      title: "AI Dasturchi",
      bio: "Har kuni 1% yaxshiroq",
    },
  });
  assert.equal(profileEmoji.status, 200);
  assert.equal(profileEmoji.data.user.avatarType, "emoji");
  assert.equal(profileEmoji.data.user.avatarValue, "🚀");
  assert.equal(profileEmoji.data.user.avatarBg, "emerald");
  assert.equal(profileEmoji.data.user.title, "AI Dasturchi");

  const genAvatar = await request("/api/profile/generate-avatar", {
    method: "POST",
    cookie: a.cookie,
    data: { style: "cyber", bg: "emerald", seed: "ali-seed", symbol: "⚡" },
  });
  assert.equal(genAvatar.status, 200);
  assert.equal(genAvatar.data.ok, true);
  assert.match(genAvatar.data.dataUri, /^data:image\/svg\+xml;base64,/);
  assert.ok(genAvatar.data.rank.level >= 1);

  const bootstrap = await request("/api/bootstrap", { cookie: a.cookie });
  assert.equal(bootstrap.data.records.find((x) => x.id === audio.data.id).data.data, undefined);
  assert.equal(
    (await request("/api/records/audio/" + audio.data.id, { cookie: a.cookie })).data.data.data,
    "data:audio/webm;codecs=opus;base64,QUJD"
  );
  assert.equal((await request("/api/records/audio/" + audio.data.id, { cookie: b.cookie })).status, 404);
  assert.equal(
    (await request("/api/records/goal/" + goal.data.id, { method: "DELETE", cookie: b.cookie, data: {} })).status,
    404
  );
  assert.equal((await request("/api/data", { method: "DELETE", cookie: a.cookie, data: {} })).status, 200);
  assert.equal((await request("/api/bootstrap", { cookie: a.cookie })).data.records.length, 0);
  assert.equal((await request("/api/account", { method: "DELETE", cookie: a.cookie, data: {} })).status, 200);
  assert.equal((await request("/api/bootstrap", { cookie: a.cookie })).status, 401);
});
