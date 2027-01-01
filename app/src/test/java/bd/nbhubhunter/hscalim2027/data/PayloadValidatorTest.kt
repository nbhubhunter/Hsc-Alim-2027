package bd.nbhubhunter.hscalim2027.data

import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class PayloadValidatorTest {
    @Test
    fun `valid bilingual payload is accepted`() {
        assertNull(PayloadValidator.validate(validPayload()))
    }

    @Test
    fun `duplicate content ids are rejected`() {
        val payload = validPayload().copy(items = listOf(validContent(), validContent()))
        assertNotNull(PayloadValidator.validate(payload))
    }

    @Test
    fun `content must have both languages`() {
        val payload = validPayload().copy(
            items = listOf(validContent().copy(titleEn = ""))
        )
        assertNotNull(PayloadValidator.validate(payload))
    }

    @Test
    fun `question must have four bilingual options and a valid answer`() {
        val invalidQuestion = validQuestion().copy(
            options = listOf(
                QuestionOptionDto("এক", "One"),
                QuestionOptionDto("দুই", "Two")
            )
        )
        assertNotNull(PayloadValidator.validate(validPayload().copy(questions = listOf(invalidQuestion))))
        assertNotNull(PayloadValidator.validate(validPayload().copy(
            questions = listOf(validQuestion().copy(correctOption = 4))
        )))
    }

    @Test
    fun `version must be positive`() {
        assertNotNull(PayloadValidator.validate(validPayload().copy(version = 0)))
    }

    private fun validPayload() = DatabasePayload(
        version = 1,
        items = listOf(validContent()),
        questions = listOf(validQuestion())
    )

    private fun validContent() = ContentItemDto(
        id = "official-source",
        type = "source",
        titleBn = "অফিসিয়াল উৎস",
        titleEn = "Official source"
    )

    private fun validQuestion() = QuestionDto(
        id = "practice-question",
        subject = "General",
        questionBn = "সঠিক উত্তর কোনটি?",
        questionEn = "Which answer is correct?",
        options = listOf(
            QuestionOptionDto("এক", "One"),
            QuestionOptionDto("দুই", "Two"),
            QuestionOptionDto("তিন", "Three"),
            QuestionOptionDto("চার", "Four")
        ),
        correctOption = 1
    )
}
