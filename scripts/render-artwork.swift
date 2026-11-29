import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

var args = CommandLine.arguments
let forwardOnly = args.last == "--forward"
if forwardOnly { args.removeLast() }
guard (6...7).contains(args.count), let columns = Int(args[3]), let rows = Int(args[4]),
      (1...12).contains(columns), (1...12).contains(rows) else {
    fatalError("Usage: render-artwork sheet.png output-prefix columns rows cover-index [row-boundary-offset] [--forward]")
}
let frameCount = columns * rows
guard frameCount >= 2, let coverIndex = Int(args[5]), (0..<frameCount).contains(coverIndex) else {
    fatalError("The sheet needs at least two frames and a zero-based cover index")
}
let input = URL(fileURLWithPath: args[1])
guard let source = CGImageSourceCreateWithURL(input as CFURL, nil),
      let sheet = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
    fatalError("Could not decode the pose sheet")
}
let color = CGColorSpace(name: CGColorSpace.sRGB)!
let bitmap = CGBitmapInfo(rawValue: CGImageAlphaInfo.premultipliedLast.rawValue)
let cellWidth = sheet.width / columns
let cellHeight = sheet.height / rows
let rowBoundaryOffset = args.count == 7 ? Int(args[6]) : 0
guard let rowBoundaryOffset, abs(rowBoundaryOffset) < cellHeight / 4 else {
    fatalError("The row boundary offset must stay within one quarter of a cell")
}
let cells: [(image: CGImage, yOffset: Int)] = (0..<frameCount).map { index in
    let row = index / columns
    let rowOrigin = row * cellHeight
    let top = row == 0 ? 0 : rowOrigin + rowBoundaryOffset
    let bottom = row == rows - 1 ? sheet.height : rowOrigin + cellHeight + rowBoundaryOffset
    let image = sheet.cropping(to: CGRect(x: index % columns * cellWidth, y: top,
                                         width: cellWidth, height: bottom - top))!
    return (image, top - rowOrigin)
}

func pixels(_ image: CGImage) -> [UInt8] {
    let stride = image.width * 4
    var bytes = [UInt8](repeating: 0, count: stride * image.height)
    bytes.withUnsafeMutableBytes { storage in
        let context = CGContext(data: storage.baseAddress, width: image.width, height: image.height,
                                bitsPerComponent: 8, bytesPerRow: stride, space: color,
                                bitmapInfo: bitmap.rawValue)!
        context.draw(image, in: CGRect(x: 0, y: 0, width: image.width, height: image.height))
    }
    return bytes
}

func visibleBounds(_ image: CGImage) -> CGRect {
    let bytes = pixels(image)
    var bounds = CGRect.null
    for y in 0..<image.height {
        var first = image.width
        var last = 0
        var count = 0
        for x in 0..<image.width where bytes[(y * image.width + x) * 4 + 3] > 175 {
            first = min(first, x)
            last = x
            count += 1
        }
        if count >= 5 { bounds = bounds.union(CGRect(x: first, y: y, width: last - first + 1, height: 1)) }
    }
    return bounds
}

let bounds = cells.map { visibleBounds($0.image).offsetBy(dx: 0, dy: CGFloat($0.yOffset)) }
guard bounds.allSatisfy({ !$0.isNull && $0.width > 20 && $0.height > 20 }) else {
    fatalError("One or more pose cells are empty")
}
let union = bounds.reduce(CGRect.null) { $0.union($1) }.integral
let padding = max(14, max(union.width, union.height) * 0.055)
let frame = union.insetBy(dx: -padding, dy: -padding).integral
let scale = min(1, 640 / max(frame.width, frame.height))
let width = Int(ceil(frame.width * scale))
let height = Int(ceil(frame.height * scale))

func registered(_ image: CGImage, yOffset: Int) -> CGImage {
    let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
                            bytesPerRow: width * 4, space: color, bitmapInfo: bitmap.rawValue)!
    context.interpolationQuality = .high
    context.draw(image, in: CGRect(x: -frame.minX * scale, y: (frame.maxY - CGFloat(image.height + yOffset)) * scale,
                                   width: CGFloat(image.width) * scale, height: CGFloat(image.height) * scale))
    return context.makeImage()!
}

func binaryAlphaImage(_ image: CGImage) -> CGImage {
    var data = pixels(image)
    for i in stride(from: 0, to: data.count, by: 4) {
        let alpha = Int(data[i + 3])
        if alpha >= 155 {
            for channel in 0..<3 {
                data[i + channel] = UInt8(clamping: (Int(data[i + channel]) * 255 + alpha / 2) / alpha)
            }
            data[i + 3] = 255
        } else {
            for channel in 0..<4 { data[i + channel] = 0 }
        }
    }
    let provider = CGDataProvider(data: Data(data) as CFData)!
    return CGImage(width: width, height: height, bitsPerComponent: 8, bitsPerPixel: 32,
                   bytesPerRow: width * 4, space: color, bitmapInfo: bitmap, provider: provider,
                   decode: nil, shouldInterpolate: false, intent: .defaultIntent)!
}

let frames = cells.map { registered($0.image, yOffset: $0.yOffset) }
let returnFrames = forwardOnly ? [] : Array(frames.indices.dropFirst().dropLast().reversed())
let order = Array(frames.indices) + returnFrames
let gifURL = URL(fileURLWithPath: "\(args[2])-loop.gif")
let gif = CGImageDestinationCreateWithURL(gifURL as CFURL, UTType.gif.identifier as CFString, order.count, nil)!
CGImageDestinationSetProperties(gif, [kCGImagePropertyGIFDictionary: [kCGImagePropertyGIFLoopCount: 0]] as CFDictionary)
for index in order {
    let pause = !forwardOnly && (index == 0 || index == frameCount - 1)
    let delay = pause ? 0.36 : 0.14
    let timing = [kCGImagePropertyGIFUnclampedDelayTime: delay, kCGImagePropertyGIFDelayTime: delay]
    CGImageDestinationAddImage(gif, binaryAlphaImage(frames[index]), [kCGImagePropertyGIFDictionary: timing] as CFDictionary)
}
precondition(CGImageDestinationFinalize(gif))

let coverURL = URL(fileURLWithPath: "\(args[2])-cover.png")
let cover = CGImageDestinationCreateWithURL(coverURL as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(cover, binaryAlphaImage(frames[coverIndex]), nil)
precondition(CGImageDestinationFinalize(cover))
print("\(width)×\(height), \(frames.count) poses, \(order.count) GIF frames")
