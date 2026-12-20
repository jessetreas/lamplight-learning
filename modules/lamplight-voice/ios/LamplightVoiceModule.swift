import ExpoModulesCore
import Foundation

// The narrator. The Kokoro model files are fetched once into Application Support (kept out of
// iCloud backup), then every line is spoken on the iPad itself. Nothing is sent anywhere.
public class LamplightVoiceModule: Module {
  public func definition() -> ModuleDefinition {
    Name("LamplightVoice")
    Events("onProgress")

    Function("isDownloaded") { () -> Bool in VoiceFiles.complete() }
    Function("downloadSize") { () -> Double in Double(VoiceFiles.totalBytes) }

    AsyncFunction("prepare") { () async throws -> Bool in
      try await VoiceFiles.download { done, total in
        self.sendEvent("onProgress", ["done": Double(done), "total": Double(total)])
      }
      try await VoiceEngine.shared.load()
      return true
    }

    // Exact sounds for words the dictionary gets wrong (mostly children's names): lowercase word -> phonemes.
    AsyncFunction("addWords") { (entries: [String: String]) async -> Void in
      await VoiceEngine.shared.addWords(entries)
    }

    // Speak `text` in `voice` into a 16-bit WAV at `path` (a file:// uri or a plain path). Returns seconds.
    AsyncFunction("synthesize") { (text: String, voice: String, path: String, speed: Double) async throws -> Double in
      let url = path.hasPrefix("file://") ? URL(string: path)! : URL(fileURLWithPath: path)
      return try await VoiceEngine.shared.render(text: text, voice: voice, speed: Float(speed), to: url)
    }
  }
}

actor VoiceEngine {
  static let shared = VoiceEngine()
  private var model: KokoroTTSModel?
  private var words: [String: String] = [:]

  func addWords(_ entries: [String: String]) {
    for (k, v) in entries { words[k.lowercased()] = v }
    model?.addPronunciations(entries.reduce(into: [:]) { $0[$1.key.lowercased()] = $1.value })
  }

  func load() throws {
    if model != nil { return }
    guard VoiceFiles.complete() else { throw AudioModelError.modelLoadFailed(modelId: "kokoro", reason: "files not downloaded") }
    let m: KokoroTTSModel
    do { m = try KokoroTTSModel.load(directory: VoiceFiles.folder) }
    catch { throw AudioModelError.modelLoadFailed(modelId: "kokoro", reason: "the voice model would not open: \(error.localizedDescription)") }
    if !words.isEmpty { m.addPronunciations(words) }
    try? m.warmUp()
    model = m
  }

  func render(text: String, voice: String, speed: Float, to url: URL) throws -> Double {
    try load()
    guard let model else { return 0 }
    let samples = try model.synthesize(text: text, voice: voice, language: "en", speed: speed)
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    let tmp = url.appendingPathExtension("part")
    try WAV.data(samples, rate: KokoroTTSModel.outputSampleRate).write(to: tmp, options: .atomic)
    _ = try? FileManager.default.removeItem(at: url)
    try FileManager.default.moveItem(at: tmp, to: url)
    return Double(samples.count) / Double(KokoroTTSModel.outputSampleRate)
  }
}

enum WAV {
  static func data(_ samples: [Float], rate: Int) -> Data {
    // a short silence before and after keeps the first and last sounds from being clipped by the player
    let pad = [Float](repeating: 0, count: rate / 20)
    let all = pad + samples + pad
    var d = Data(capacity: 44 + all.count * 2)
    func u32(_ v: UInt32) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 4)) }
    func u16(_ v: UInt16) { var x = v.littleEndian; d.append(Data(bytes: &x, count: 2)) }
    d.append("RIFF".data(using: .ascii)!); u32(UInt32(36 + all.count * 2))
    d.append("WAVE".data(using: .ascii)!)
    d.append("fmt ".data(using: .ascii)!); u32(16); u16(1); u16(1); u32(UInt32(rate)); u32(UInt32(rate * 2)); u16(2); u16(16)
    d.append("data".data(using: .ascii)!); u32(UInt32(all.count * 2))
    var pcm = [Int16](repeating: 0, count: all.count)
    for i in 0..<all.count { pcm[i] = Int16(max(-1, min(1, all[i])) * 32767) }
    pcm.withUnsafeBufferPointer { d.append(Data(buffer: $0)) }
    return d
  }
}

enum VoiceFiles {
  // Kokoro-82M (Apache 2.0), CoreML conversion by aufklarer. Sizes below are for progress only.
  static let revision = "main"
  static let repo = "https://huggingface.co/aufklarer/Kokoro-82M-CoreML/resolve/"
  static let files: [(String, Int64)] = [
    ("kokoro_5s.mlmodelc/analytics/coremldata.bin", 243),
    ("kokoro_5s.mlmodelc/coremldata.bin", 478),
    ("kokoro_5s.mlmodelc/model.mil", 2212783),
    ("kokoro_5s.mlmodelc/weights/weight.bin", 324585344),
    ("G2PEncoder.mlmodelc/analytics/coremldata.bin", 243),
    ("G2PEncoder.mlmodelc/coremldata.bin", 398),
    ("G2PEncoder.mlmodelc/metadata.json", 2034),
    ("G2PEncoder.mlmodelc/model.mil", 20392),
    ("G2PEncoder.mlmodelc/weights/weight.bin", 694592),
    ("G2PDecoder.mlmodelc/analytics/coremldata.bin", 243),
    ("G2PDecoder.mlmodelc/coremldata.bin", 545),
    ("G2PDecoder.mlmodelc/metadata.json", 3064),
    ("G2PDecoder.mlmodelc/model.mil", 19737),
    ("G2PDecoder.mlmodelc/weights/weight.bin", 828030),
    ("vocab_index.json", 2034),
    ("g2p_vocab.json", 1665),
    ("us_gold.json", 3001196),
    ("us_silver.json", 3105352),
    ("voices/af_heart.json", 5517),
    ("voices/af_bella.json", 5505),
    ("voices/am_michael.json", 5477),
    ("voices/bf_emma.json", 5507),
  ]
  static var totalBytes: Int64 { files.reduce(0) { $0 + $1.1 } }

  static var folder: URL {
    let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0]
    return base.appendingPathComponent("lamplight-voice/kokoro-1", isDirectory: true)
  }
  static var marker: URL { folder.appendingPathComponent(".complete") }
  static func gotMarker(_ path: String) -> URL { folder.appendingPathComponent(".got/" + path.replacingOccurrences(of: "/", with: "_")) }

  static func complete() -> Bool { FileManager.default.fileExists(atPath: marker.path) }

  private static func sizeOf(_ url: URL) -> Int64 {
    ((try? FileManager.default.attributesOfItem(atPath: url.path))?[.size] as? NSNumber)?.int64Value ?? -1
  }

  static func download(progress: @escaping (Int64, Int64) -> Void) async throws {
    if complete() { progress(totalBytes, totalBytes); return }
    let fm = FileManager.default
    try fm.createDirectory(at: folder, withIntermediateDirectories: true)
    var root = folder.deletingLastPathComponent()
    var rv = URLResourceValues(); rv.isExcludedFromBackup = true
    try? root.setResourceValues(rv)

    var done: Int64 = 0
    for (path, size) in files {
      let dest = folder.appendingPathComponent(path)
      let got = gotMarker(path)
      if fm.fileExists(atPath: got.path) && sizeOf(dest) > 0 { done += size; progress(done, totalBytes); continue }
      try fm.createDirectory(at: dest.deletingLastPathComponent(), withIntermediateDirectories: true)
      try fm.createDirectory(at: got.deletingLastPathComponent(), withIntermediateDirectories: true)
      let base = done
      let (tmp, expected) = try await fetch(path: path) { n in progress(base + min(n, size), totalBytes) }
      _ = try? fm.removeItem(at: dest)
      try fm.moveItem(at: tmp, to: dest)
      let have = sizeOf(dest)
      guard have > 0, expected <= 0 || have == expected else {
        _ = try? fm.removeItem(at: dest)
        throw AudioModelError.modelLoadFailed(modelId: "kokoro", reason: "\(path) was cut off (\(have) of \(expected) bytes)")
      }
      try Data().write(to: got)
      done += size
      progress(done, totalBytes)
    }
    try Data().write(to: marker)
  }

  private static func fetch(path: String, onBytes: @escaping (Int64) -> Void) async throws -> (URL, Int64) {
    let url = URL(string: repo + revision + "/" + path)!
    return try await withCheckedThrowingContinuation { (cont: CheckedContinuation<(URL, Int64), Error>) in
      var timer: Timer?
      let task = URLSession.shared.downloadTask(with: url) { tmp, response, error in
        DispatchQueue.main.async { timer?.invalidate() }
        if let error { return cont.resume(throwing: error) }
        guard let tmp, let http = response as? HTTPURLResponse, http.statusCode == 200 else {
          let code = (response as? HTTPURLResponse)?.statusCode ?? 0
          return cont.resume(throwing: AudioModelError.modelLoadFailed(modelId: "kokoro", reason: "download of \(path) failed (HTTP \(code))"))
        }
        let expected = http.expectedContentLength
        // the system deletes `tmp` when this returns, so move it first
        let keep = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        do { try FileManager.default.moveItem(at: tmp, to: keep); cont.resume(returning: (keep, expected)) }
        catch { cont.resume(throwing: error) }
      }
      DispatchQueue.main.async {
        timer = Timer.scheduledTimer(withTimeInterval: 0.4, repeats: true) { _ in onBytes(task.countOfBytesReceived) }
      }
      task.resume()
    }
  }
}
