// swift-tools-version: 6.0
import PackageDescription

/// The app's pure logic (word-list parsing and shuffling), kept free of UI code so it can be
/// tested on the Mac with `swift test`, without a simulator.
let package = Package(
    name: "SpellingCore",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "SpellingCore", targets: ["SpellingCore"]),
    ],
    targets: [
        .target(name: "SpellingCore"),
        .testTarget(name: "SpellingCoreTests", dependencies: ["SpellingCore"]),
    ]
)
