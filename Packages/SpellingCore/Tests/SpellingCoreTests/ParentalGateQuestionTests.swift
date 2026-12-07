import Testing
import SpellingCore

struct ParentalGateQuestionTests {
    @Test func acceptsOnlyTheProduct() {
        let question = ParentalGateQuestion(left: 23, right: 14)
        #expect(question.prompt == "23 × 14")
        #expect(question.isAnswered(by: "322"))
        #expect(question.isAnswered(by: " 322 "))
        #expect(!question.isAnswered(by: "321"))
        #expect(!question.isAnswered(by: ""))
        #expect(!question.isAnswered(by: "three"))
    }

    @Test(arguments: 1...100)
    func randomQuestionsUseTwoDigitFactors(_ attempt: Int) {
        let question = ParentalGateQuestion.random()
        #expect((12...29).contains(question.left))
        #expect((12...19).contains(question.right))
    }
}
