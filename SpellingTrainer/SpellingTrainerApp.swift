import SwiftUI

@main
struct SpellingTrainerApp: App {
    init() {
        Analytics.start()
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
