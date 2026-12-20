// Small stand-ins for the parts of speech-swift's AudioCommon that Kokoro uses (Apache 2.0, soniqo/speech-swift).
import CoreML
import Foundation
import os

enum AudioLog {
    static let modelLoading = Logger(subsystem: "com.jessetreas.lamplight", category: "VoiceLoad")
    static let inference = Logger(subsystem: "com.jessetreas.lamplight", category: "Voice")
}

enum AudioModelError: Error, LocalizedError {
    case modelLoadFailed(modelId: String, reason: String, underlying: Error? = nil)
    case weightLoadingFailed(path: String, underlying: Error? = nil)
    case inferenceFailed(operation: String, reason: String)
    case invalidConfiguration(model: String, reason: String)
    case voiceNotFound(voice: String, searchPath: String)

    var errorDescription: String? {
        switch self {
        case .modelLoadFailed(let m, let r, _): return "Could not load \(m): \(r)"
        case .weightLoadingFailed(let p, _): return "Could not read \(p)"
        case .inferenceFailed(let o, let r): return "Voice failed during \(o): \(r)"
        case .invalidConfiguration(let m, let r): return "Bad setup for \(m): \(r)"
        case .voiceNotFound(let v, _): return "Voice \(v) is missing"
        }
    }
}

enum CoreMLComputeUnitsResolver {
    static func resolved(default fallback: MLComputeUnits) -> MLComputeUnits { fallback }
}
