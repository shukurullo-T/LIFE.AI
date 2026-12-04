param(
  [string]$ServerUrl = "http://127.0.0.1:3000",
  [Parameter(Mandatory = $true)][string]$SyncToken
)

# LIFE AI Windows Desktop Agent (Foydalanuvchi ruxsati bilan ishlaydi)
# Faqat faol oyna dasturi nomini (ProcessName) hisoblaydi — hech qanday shaxsiy xabar yoki tugma bosilishini o'qimaydi.

Add-Type @"
using System;
using System.Runtime.InteropServices;
public class LifeAiWin32 {
  [DllImport("user32.dll")]
  public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll")]
  public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
}
"@

function Get-ActiveAppCategory([string]$procName) {
  $n = $procName.ToLowerInvariant()
  if ($n -match "code|pycharm|idea64|webstorm|powershell|windowsterminal|cmd|anki") { return "education" }
  if ($n -match "telegram|discord|whatsapp|slack|viber") { return "messenger" }
  if ($n -match "steam|cs2|dota|valorant|roblox|minecraft|epicgameslauncher") { return "games" }
  return "other"
}

Write-Host "LIFE AI Windows Agent ishga tushdi ($ServerUrl). To'xtatish uchun Ctrl+C bosing."
$secondsByApp = @{}
$lastFlush = Get-Date

while ($true) {
  Start-Sleep -Seconds 5
  try {
    $hwnd = [LifeAiWin32]::GetForegroundWindow()
    if ($hwnd -ne [IntPtr]::Zero) {
      [uint32]$procId = 0
      [void][LifeAiWin32]::GetWindowThreadProcessId($hwnd, [ref]$procId)
      if ($procId -gt 0) {
        $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
        if ($proc -and $proc.ProcessName) {
          $name = $proc.ProcessName
          if (-not $secondsByApp.ContainsKey($name)) { $secondsByApp[$name] = 0 }
          $secondsByApp[$name] += 5
        }
      }
    }
  } catch {}

  if (((Get-Date) - $lastFlush).TotalSeconds -ge 60) {
    $entries = @()
    foreach ($k in $secondsByApp.Keys) {
      $mins = [int][Math]::Floor($secondsByApp[$k] / 60)
      if ($mins -ge 1) {
        $entries += @{
          appName = $k
          category = Get-ActiveAppCategory $k
          minutes = $mins
          platform = "windows"
          source = "desktop_agent"
        }
      }
    }
    if ($entries.Count -gt 0) {
      try {
        $payload = @{
          platform = "windows"
          source = "desktop_agent"
          deviceId = $env:COMPUTERNAME
          entries = $entries
        } | ConvertTo-Json -Depth 4
        $headers = @{
          Authorization = "Bearer $SyncToken"
          "Content-Type" = "application/json"
        }
        $res = Invoke-RestMethod -Uri "$ServerUrl/api/sync/screen-time" -Method Post -Headers $headers -Body $payload -TimeoutSec 10
        if ($res.notifications -and $res.notifications.Count -gt 0) {
          foreach ($n in $res.notifications) {
            Write-Host "[LIFE AI OGOHLANTIRISH] $($n.title): $($n.body)" -ForegroundColor Yellow
          }
        }
        if ($res.focus -and $res.focus.activeSession) {
          Write-Host "[FOKUS REJIMI FAOL] Cheklangan ilovalar: $($res.focus.activeSession.blockedApps -join ', ')" -ForegroundColor Cyan
        }
        $secondsByApp.Clear()
      } catch {
        Write-Host "Server bilan aloqa xatosi: $($_.Exception.Message)" -ForegroundColor Red
      }
    }
    $lastFlush = Get-Date
  }
}
