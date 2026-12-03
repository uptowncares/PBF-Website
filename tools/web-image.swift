// Make a web copy of a photo: upright, resized (never enlarged), JPEG, no location or camera data.
// Usage: swift web-image.swift <source> <output.jpg> <max long side px> [quality 0-1]
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

let a = CommandLine.arguments
guard a.count >= 4, let maxSide = Int(a[3]) else { print("usage: source output maxSide [quality]"); exit(1) }
let q = a.count > 4 ? Double(a[4])! : 0.82
guard let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil),
      let props = CGImageSourceCopyPropertiesAtIndex(src, 0, nil) as? [CFString: Any] else { print("cannot read \(a[1])"); exit(1) }
let w = props[kCGImagePropertyPixelWidth] as? Int ?? 0, h = props[kCGImagePropertyPixelHeight] as? Int ?? 0
let target = min(maxSide, max(w, h))
let opts: [CFString: Any] = [
  kCGImageSourceCreateThumbnailFromImageAlways: true,
  kCGImageSourceCreateThumbnailWithTransform: true,
  kCGImageSourceThumbnailMaxPixelSize: target,
]
guard let img = CGImageSourceCreateThumbnailAtIndex(src, 0, opts as CFDictionary) else { print("cannot resize"); exit(1) }
let dest = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, img, [kCGImageDestinationLossyCompressionQuality: q] as CFDictionary)
CGImageDestinationFinalize(dest)
print("\(a[2]) \(img.width)x\(img.height)")
