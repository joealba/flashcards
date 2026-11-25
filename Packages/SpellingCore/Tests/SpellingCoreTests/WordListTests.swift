import Foundation
import Testing
import SpellingCore

struct WordListParseTests {
    @Test func keepsOneWordPerLineInOrder() {
        #expect(WordList.parse("frighten\ncivilize\ndiversify") == ["frighten", "civilize", "diversify"])
    }

    @Test func trimsSpacesAndHandlesWindowsLineEndings() {
        #expect(WordList.parse("  sweeten \r\n\tvisualize\t\r\n") == ["sweeten", "visualize"])
    }

    @Test func skipsBlankAndCommentLines() {
        #expect(WordList.parse("# Week 12\n\nsimplify\n   \n# more\nharmonize\n") == ["simplify", "harmonize"])
    }

    @Test func dropsDuplicatesIgnoringCaseAndKeepsFirstSpelling() {
        #expect(WordList.parse("Apple\napple\nAPPLE\nbanana") == ["Apple", "banana"])
    }

    @Test func stripsByteOrderMark() {
        #expect(WordList.parse("\u{FEFF}summarize\ncapitalize") == ["summarize", "capitalize"])
    }

    @Test func keepsMultiWordEntries() {
        #expect(WordList.parse("ice cream\nall right") == ["ice cream", "all right"])
    }

    @Test func emptyTextHasNoWords() {
        #expect(WordList.parse("").isEmpty)
        #expect(WordList.parse("# only a comment\n\n").isEmpty)
    }
}

struct WordListURLTests {
    @Test func gistPageLinkBecomesLatestRawLink() {
        let url = WordList.rawURL(from: "https://gist.github.com/alice/abc123")
        #expect(url?.absoluteString == "https://gist.githubusercontent.com/alice/abc123/raw")
    }

    @Test func gistPageLinkIgnoresFileAnchorAndWhitespace() {
        let url = WordList.rawURL(from: "  https://gist.github.com/alice/abc123#file-words-txt \n")
        #expect(url?.absoluteString == "https://gist.githubusercontent.com/alice/abc123/raw")
    }

    @Test func rawAndOtherHttpsLinksAreUsedAsIs() {
        let raw = "https://gist.githubusercontent.com/alice/abc123/raw/words.txt"
        #expect(WordList.rawURL(from: raw)?.absoluteString == raw)
        #expect(WordList.rawURL(from: "https://example.com/list.txt")?.absoluteString == "https://example.com/list.txt")
    }

    @Test(arguments: ["http://example.com/list.txt", "not a link", "", "ftp://example.com/x", "https://"])
    func rejectsLinksThatAreNotHttps(_ input: String) {
        #expect(WordList.rawURL(from: input) == nil)
    }
}
