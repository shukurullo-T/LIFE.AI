document.addEventListener('DOMContentLoaded', async () => {
  const data = await chrome.storage.local.get(['serverUrl', 'syncToken', 'enabled']);
  if (data.serverUrl) document.getElementById('serverUrl').value = data.serverUrl;
  if (data.syncToken) document.getElementById('syncToken').value = data.syncToken;
  document.getElementById('enabled').checked = Boolean(data.enabled);

  document.getElementById('save').addEventListener('click', async () => {
    await chrome.storage.local.set({
      serverUrl: document.getElementById('serverUrl').value.trim().replace(/\/$/, ''),
      syncToken: document.getElementById('syncToken').value.trim(),
      enabled: document.getElementById('enabled').checked,
    });
    document.getElementById('status').textContent = 'Saqlandi!';
  });
});
