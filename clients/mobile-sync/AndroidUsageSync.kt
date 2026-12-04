package uz.lifeai.sync

import android.app.usage.UsageStatsManager
import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

/**
 * Android UsageStatsManager bilan ishlovchi rasmiy ruxsatli modul.
 * Foydalanuvchi Android Settings -> Usage Access ruxsatini bergachgina ishlaydi.
 * Faqat paket nomi va foydalanish davomiyligi yuboriladi (xabar matnlari o'qilmaydi).
 */
object AndroidUsageSync {
  fun collectAndSync(context: Context, serverUrl: String, syncToken: String) {
    val usm = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
    val endMs = System.currentTimeMillis()
    val startMs = endMs - 24 * 60 * 60 * 1000L
    val stats = usm.queryUsageStats(UsageStatsManager.INTERVAL_DAILY, startMs, endMs) ?: return

    val entries = JSONArray()
    for (usage in stats) {
      val minutes = (usage.totalTimeInForeground / 60000L).toInt()
      if (minutes <= 0) continue
      entries.put(
        JSONObject()
          .put("appName", usage.packageName)
          .put("minutes", minutes)
          .put("platform", "android")
          .put("source", "android_usagestats")
      )
    }

    if (entries.length() == 0) return
    val body = JSONObject()
      .put("platform", "android")
      .put("source", "android_usagestats")
      .put("deviceId", android.os.Build.MODEL)
      .put("entries", entries)

    val conn = (URL("$serverUrl/api/sync/screen-time").openConnection() as HttpURLConnection).apply {
      requestMethod = "POST"
      setRequestProperty("Authorization", "Bearer $syncToken")
      setRequestProperty("Content-Type", "application/json")
      doOutput = true
    }
    conn.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
    conn.responseCode
    conn.disconnect()
  }
}
