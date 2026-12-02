import AVFoundation
// mux <silent film> <song> <out> <songStart> : lay the song under the film, fade in and out
let a = CommandLine.arguments
let film = AVURLAsset(url: URL(fileURLWithPath: a[1])), song = AVURLAsset(url: URL(fileURLWithPath: a[2])), out = URL(fileURLWithPath: a[3]), start = Double(a[4])!
let T = film.duration; let comp = AVMutableComposition()
let vt = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! vt.insertTimeRange(CMTimeRange(start: .zero, duration: T), of: film.tracks(withMediaType: .video)[0], at: .zero)
let at = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! at.insertTimeRange(CMTimeRange(start: CMTime(seconds: start, preferredTimescale: 48000), duration: T), of: song.tracks(withMediaType: .audio)[0], at: .zero)
let p = AVMutableAudioMixInputParameters(track: at)
p.setVolumeRamp(fromStartVolume: 0, toEndVolume: 1, timeRange: CMTimeRange(start: .zero, duration: CMTime(seconds: 0.6, preferredTimescale: 600)))
p.setVolumeRamp(fromStartVolume: 1, toEndVolume: 0, timeRange: CMTimeRange(start: CMTime(seconds: T.seconds - 3.5, preferredTimescale: 600), duration: CMTime(seconds: 3.5, preferredTimescale: 600)))
let mix = AVMutableAudioMix(); mix.inputParameters = [p]
try? FileManager.default.removeItem(at: out)
let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPreset1280x720)!; ex.outputURL = out; ex.outputFileType = .mp4; ex.audioMix = mix; ex.shouldOptimizeForNetworkUse = true
let sem = DispatchSemaphore(value: 0); ex.exportAsynchronously { sem.signal() }; sem.wait()
print("export", ex.status.rawValue, ex.error?.localizedDescription ?? "ok", T.seconds)
