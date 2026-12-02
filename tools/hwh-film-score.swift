import AVFoundation
// score <film.mp4> <out.mp4> : original soundtrack arranged from Apple Loops (Chillwave "Chill Melody" kit, E, 100 bpm)
let film = AVURLAsset(url: URL(fileURLWithPath: CommandLine.arguments[1])); let out = URL(fileURLWithPath: CommandLine.arguments[2])
let total = film.duration; let T = total.seconds
let L = "/Library/Audio/Apple Loops/Apple/07 Chillwave/"
let comp = AVMutableComposition()
let vt = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! vt.insertTimeRange(CMTimeRange(start: .zero, duration: total), of: film.tracks(withMediaType: .video)[0], at: .zero)
var params: [AVMutableAudioMixInputParameters] = []
func layer(_ name: String, from: Double, to: Double, vol: Float, fadeIn: Double = 0.8, fadeOut: Double = 1.2) {
  let a = AVURLAsset(url: URL(fileURLWithPath: L + name + ".caf")); let src = a.tracks(withMediaType: .audio)[0]; let len = a.duration.seconds
  let tr = comp.addMutableTrack(withMediaType: .audio, preferredTrackID: kCMPersistentTrackID_Invalid)!
  var t = from
  while t < min(to, T) - 0.01 { let d = min(len, min(to, T) - t)
    try! tr.insertTimeRange(CMTimeRange(start: .zero, duration: CMTime(seconds: d, preferredTimescale: 44100)), of: src, at: CMTime(seconds: t, preferredTimescale: 44100)); t += d }
  let p = AVMutableAudioMixInputParameters(track: tr)
  let end = min(to, T)
  p.setVolumeRamp(fromStartVolume: 0, toEndVolume: vol, timeRange: CMTimeRange(start: CMTime(seconds: from, preferredTimescale: 600), duration: CMTime(seconds: fadeIn, preferredTimescale: 600)))
  p.setVolumeRamp(fromStartVolume: vol, toEndVolume: 0, timeRange: CMTimeRange(start: CMTime(seconds: end - fadeOut, preferredTimescale: 600), duration: CMTime(seconds: fadeOut, preferredTimescale: 600)))
  params.append(p)
}
let b = 4.8
layer("Cosmic Bell Layers 01", from: 0, to: 2*b, vol: 0.183, fadeIn: 1.5)
layer("Chill Melody Guitar Chords", from: 0, to: T, vol: 0.249, fadeIn: 1.5, fadeOut: 3.5)
layer("Analog Clap Beat 01", from: b, to: 8*b, vol: 0.200, fadeIn: 0.3)
layer("Chill Melody Bass 01", from: b, to: 8*b, vol: 0.249, fadeIn: 0.3)
layer("Chill Melody Lead Guitar", from: 4*b, to: 8*b, vol: 0.166)
layer("Cosmic Bell Layers 01", from: 8*b, to: T, vol: 0.183, fadeIn: 0.8, fadeOut: 3.5)
layer("Chill Melody Synth 01", from: 8*b, to: T, vol: 0.117, fadeIn: 1.0, fadeOut: 3.5)
let mix = AVMutableAudioMix(); mix.inputParameters = params
try? FileManager.default.removeItem(at: out)
let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPreset1280x720)!; ex.outputURL = out; ex.outputFileType = .mp4; ex.audioMix = mix; ex.shouldOptimizeForNetworkUse = true
let sem = DispatchSemaphore(value: 0); ex.exportAsynchronously { sem.signal() }; sem.wait()
print("export", ex.status.rawValue, ex.error?.localizedDescription ?? "ok", T)
