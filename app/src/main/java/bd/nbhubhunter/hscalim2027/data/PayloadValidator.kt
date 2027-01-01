package bd.nbhubhunter.hscalim2027.data

/** Pure validation rules shared by bundled seed loading and network synchronization. */
internal object PayloadValidator {
    fun validate(payload: DatabasePayload): String? {
        if (payload.version <= 0) return "invalid version"
        val contentIds = payload.items.map { it.id }
        if (contentIds.any { it.isBlank() } || contentIds.distinct().size != contentIds.size) {
            return "invalid or duplicate content id"
        }
        if (payload.items.any { it.titleBn.isBlank() || it.titleEn.isBlank() }) {
            return "content requires bilingual titles"
        }
        val questionIds = payload.questions.map { it.id }
        if (questionIds.any { it.isBlank() } || questionIds.distinct().size != questionIds.size) {
            return "invalid or duplicate question id"
        }
        if (payload.questions.any { question ->
                question.questionBn.isBlank() || question.questionEn.isBlank() ||
                    question.options.size != 4 || question.correctOption !in question.options.indices ||
                    question.options.any { it.bn.isBlank() || it.en.isBlank() }
            }
        ) {
            return "question requires bilingual text and four valid options"
        }
        return null
    }
}
