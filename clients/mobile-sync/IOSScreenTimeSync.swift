import Foundation

/// iOS Screen Time API (FamilyControls / DeviceActivityReport) natijalarini
/// LIFE AI backendiga yuboruvchi modul.
struct IOSScreenTimeEntry: Encodable {
  let appName: String
  let category: String
  let minutes: Int
}

struct IOSScreenTimePayload: Encodable {
  let platform = "ios"
  let source = "ios_screentime"
  let deviceId: String
  let entries: [IOSScreenTimeEntry]
}

final class IOSScreenTimeSync {
  static func sync(serverUrl: String, syncToken: String, entries: [IOSScreenTimeEntry]) async throws {
    guard !entries.isEmpty, let url = URL(string: "\(serverUrl)/api/sync/screen-time") else { return }
    var req = URLRequest(url: url)
    req.httpMethod = "POST"
    req.setValue("Bearer \(syncToken)", forHTTPHeaderField: "Authorization")
    req.setValue("application/json", forHTTPHeaderField: "Content-Type")
    req.httpBody = try JSONEncoder().encode(
      IOSScreenTimePayload(deviceId: ProcessInfo.processInfo.hostName, entries: entries)
    )
    let (_, _) = try await URLSession.shared.data(for: req)
  }
}
