import Foundation


/// A multiplication problem that a grown-up can answer quickly but a young child can't
/// solve in their head, used to keep children out of Settings (App Review Guideline 1.3).
public struct ParentalGateQuestion: Equatable, Sendable {
    public let left: Int
    public let right: Int

    public init(left: Int, right: Int) {
        self.left = left
        self.right = right
    }

    /// A two-digit by two-digit problem, such as 23 × 14.
    public static func random() -> ParentalGateQuestion {
        ParentalGateQuestion(left: Int.random(in: 12...29), right: Int.random(in: 12...19))
    }

    public var prompt: String { "\(left) × \(right)" }
    public var answer: Int { left * right }

    /// Whether `text` is the answer, ignoring surrounding spaces.
    public func isAnswered(by text: String) -> Bool {
        Int(text.trimmingCharacters(in: .whitespaces)) == answer
    }
}
