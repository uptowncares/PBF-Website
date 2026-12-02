import AVFoundation; import CoreImage; import AppKit; import QuartzCore
let W = 1080, H = 1920, FPS: Int32 = 30
let dl = URL(fileURLWithPath: NSHomeDirectory() + "/Downloads")
let tmp = URL(fileURLWithPath: CommandLine.arguments[1]); let outURL = URL(fileURLWithPath: CommandLine.arguments[2])
let ciCtx = CIContext()
// 1) photo -> short clip with a slow push-in (portrait, cropped to fill)
func still(_ name: String, _ secs: Double, _ out: String) -> URL {
  let url = tmp.appendingPathComponent(out); try? FileManager.default.removeItem(at: url)
  var img = CIImage(contentsOf: dl.appendingPathComponent(name), options: [.applyOrientationProperty: true])!
  img = img.transformed(by: CGAffineTransform(translationX: -img.extent.minX, y: -img.extent.minY))
  let w = try! AVAssetWriter(outputURL: url, fileType: .mp4)
  let inp = AVAssetWriterInput(mediaType: .video, outputSettings: [AVVideoCodecKey: AVVideoCodecType.h264, AVVideoWidthKey: W, AVVideoHeightKey: H, AVVideoCompressionPropertiesKey: [AVVideoAverageBitRateKey: 9_000_000]])
  let ad = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: inp, sourcePixelBufferAttributes: [kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA, kCVPixelBufferWidthKey as String: W, kCVPixelBufferHeightKey as String: H])
  w.add(inp); w.startWriting(); w.startSession(atSourceTime: .zero)
  let n = Int(secs * Double(FPS)); let base = max(Double(W) / img.extent.width, Double(H) / img.extent.height)
  for i in 0..<n { while !inp.isReadyForMoreMediaData { usleep(2000) }
    let z = base * (1.0 + 0.07 * Double(i) / Double(n))
    var f = img.transformed(by: CGAffineTransform(scaleX: z, y: z))
    f = f.transformed(by: CGAffineTransform(translationX: (Double(W) - f.extent.width) / 2, y: (Double(H) - f.extent.height) / 2)).cropped(to: CGRect(x: 0, y: 0, width: W, height: H))
    var pb: CVPixelBuffer?; CVPixelBufferPoolCreatePixelBuffer(nil, ad.pixelBufferPool!, &pb)
    ciCtx.render(f, to: pb!, bounds: CGRect(x: 0, y: 0, width: W, height: H), colorSpace: CGColorSpace(name: CGColorSpace.sRGB))
    ad.append(pb!, withPresentationTime: CMTime(value: CMTimeValue(i), timescale: FPS)) }
  inp.markAsFinished(); let sem = DispatchSemaphore(value: 0); w.finishWriting { sem.signal() }; sem.wait(); return url
}
// 2) edit list: (file, start, duration) ; stills are rendered first
let plan: [(String, Double, Double)] = [
  ("@IMG_6034.heic", 0, 3.6), ("IMG_5979.mov", 8.0, 6.0), ("IMG_5979.mov", 16.8, 5.2), ("@IMG_5969.HEIC", 0, 2.6),
  ("IMG_5989.MOV", 12.5, 5.5), ("IMG_5989.MOV", 1.5, 5.0), ("@IMG_5982.HEIC", 0, 2.6), ("@IMG_5936.HEIC", 0, 2.6),
  ("IMG_5980.mov", 0.0, 4.0), ("IMG_5989.MOV", 39.0, 5.0), ("@IMG_6034.heic", 0, 4.4)]
let comp = AVMutableComposition(); let track = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
var instrs: [AVMutableVideoCompositionInstruction] = []; var cursor = CMTime.zero; var k = 0
for (f, start, dur) in plan {
  let src: URL = f.hasPrefix("@") ? still(String(f.dropFirst()), dur, "still\(k).mp4") : dl.appendingPathComponent(f); k += 1
  let asset = AVURLAsset(url: src); let vt = asset.tracks(withMediaType: .video).first!
  let range = CMTimeRange(start: CMTime(seconds: start, preferredTimescale: 600), duration: CMTime(seconds: dur, preferredTimescale: 600))
  try! track.insertTimeRange(range, of: vt, at: cursor)
  let ins = AVMutableVideoCompositionInstruction(); ins.timeRange = CMTimeRange(start: cursor, duration: range.duration)
  let li = AVMutableVideoCompositionLayerInstruction(assetTrack: track)
  let nat = vt.naturalSize.applying(vt.preferredTransform); var t = vt.preferredTransform
  if abs(nat.width) != CGFloat(W) { let s = CGFloat(W) / abs(nat.width); t = t.concatenating(CGAffineTransform(scaleX: s, y: s)) }
  li.setTransform(t, at: cursor); ins.layerInstructions = [li]; instrs.append(ins)
  cursor = cursor + range.duration
}
let total = cursor.seconds; print("length", total)
let vc = AVMutableVideoComposition(); vc.renderSize = CGSize(width: W, height: H); vc.frameDuration = CMTime(value: 1, timescale: FPS); vc.instructions = instrs
// 3) titles
let parent = CALayer(); parent.frame = CGRect(x: 0, y: 0, width: W, height: H); let video = CALayer(); video.frame = parent.frame; parent.addSublayer(video)
func card(_ lines: [(String, CGFloat, CGFloat)], from: Double, to: Double, y: CGFloat) {
  let g = CALayer(); g.frame = CGRect(x: 0, y: y - 60, width: CGFloat(W), height: 560); g.opacity = 0
  let grad = CAGradientLayer(); grad.frame = g.bounds; grad.colors = [NSColor(calibratedRed: 0.17, green: 0.02, blue: 0.31, alpha: 0.0).cgColor, NSColor(calibratedRed: 0.17, green: 0.02, blue: 0.31, alpha: 0.78).cgColor, NSColor(calibratedRed: 0.17, green: 0.02, blue: 0.31, alpha: 0.0).cgColor]; g.addSublayer(grad)
  // draw the words into an image (live text layers do not render in macOS exports)
  let img = NSImage(size: NSSize(width: CGFloat(W), height: 560)); img.lockFocus()
  let shadow = NSShadow(); shadow.shadowColor = NSColor.black.withAlphaComponent(0.55); shadow.shadowBlurRadius = 14; shadow.shadowOffset = NSSize(width: 0, height: -3)
  let para = NSMutableParagraphStyle(); para.alignment = .center
  var yy: CGFloat = 430
  for (text, size, gap) in lines {
    let font = NSFont(name: "Arial Black", size: size) ?? NSFont.boldSystemFont(ofSize: size)
    let attrs: [NSAttributedString.Key: Any] = [.font: font, .foregroundColor: NSColor.white, .paragraphStyle: para, .shadow: shadow]
    let r = NSRect(x: 50, y: yy - size * 1.25, width: CGFloat(W) - 100, height: size * 1.5); (text as NSString).draw(in: r, withAttributes: attrs); yy -= size * 1.35 + gap }
  img.unlockFocus()
  let tl = CALayer(); tl.frame = g.bounds; tl.contents = img.cgImage(forProposedRect: nil, context: nil, hints: nil); g.addSublayer(tl)
  let a = CAKeyframeAnimation(keyPath: "opacity"); a.values = [0, 1, 1, 0]; a.keyTimes = [0, 0.15, 0.85, 1]
  a.beginTime = AVCoreAnimationBeginTimeAtZero + from; a.duration = to - from; a.isRemovedOnCompletion = false; a.fillMode = .both; g.add(a, forKey: "o"); parent.addSublayer(g)
}
card([("HYDRATE WITH HEART", 64, 14), ("Clean, crisp PBF alkaline water", 46, 0)], from: 0.2, to: 3.6, y: 1420)
card([("Served on Skid Row", 64, 0)], from: 4.0, to: 8.5, y: 160)
card([("Clean, crisp water", 70, 0), ("for the communities we serve", 46, 26), ("peggybeatricefoundation.org", 36, 0)], from: total - 4.4, to: total, y: 1420)
vc.animationTool = AVVideoCompositionCoreAnimationTool(postProcessingAsVideoLayer: video, in: parent)
// 4) export
try? FileManager.default.removeItem(at: outURL)
let ex = AVAssetExportSession(asset: comp, presetName: AVAssetExportPreset1280x720)!; ex.outputURL = outURL; ex.outputFileType = .mp4; ex.videoComposition = vc; ex.shouldOptimizeForNetworkUse = true
let sem = DispatchSemaphore(value: 0); ex.exportAsynchronously { sem.signal() }; sem.wait()
print("export", ex.status.rawValue, ex.error?.localizedDescription ?? "ok")
