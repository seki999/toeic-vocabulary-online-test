import type { DialogueLine, WordDialogue } from '@/models'

function fail(source: string, moduleNumber: number, message: string): never {
  throw new Error(`${source}\nDialogue module ${moduleNumber}\n${message}`)
}

export function parseDialogues(markdown: string, source: string): WordDialogue[] {
  const sourceLines = markdown.split(/\r?\n/).map((line) => line.trim()).filter(Boolean)
  if (sourceLines.length === 0 || sourceLines.length % 8 !== 0) {
    throw new Error(`${source}\nDialogue content must contain complete eight-line modules`)
  }

  const dialogues: WordDialogue[] = []
  for (let offset = 0; offset < sourceLines.length; offset += 8) {
    const moduleNumber = offset / 8 + 1
    const rawLines = sourceLines.slice(offset, offset + 8)
    const expectedSpeakers = [1, 1, 2, 2, 1, 2, 1, 1] as const
    const lines = rawLines.map((line, index): DialogueLine => {
      const match = /^Speaker ([12]):\s*(.+)$/.exec(line)
      if (!match) fail(source, moduleNumber, `Invalid Speaker line: ${line}`)
      const speaker = Number(match[1]) as 1 | 2
      if (speaker !== expectedSpeakers[index]) {
        fail(source, moduleNumber, `Line ${index + 1} must use Speaker ${expectedSpeakers[index]}`)
      }
      return { speaker, text: match[2], language: speaker === 1 ? 'en-US' : 'zh-CN' }
    })

    if (!/^\[[^\]]+\]$/.test(lines[0].text)) fail(source, moduleNumber, 'The first line must contain IPA in square brackets')
    const repetitions = lines[1].text.split(',').map((word) => word.trim())
    if (repetitions.length !== 3 || new Set(repetitions.map((word) => word.toLowerCase())).size !== 1) {
      fail(source, moduleNumber, 'The second line must repeat the same target word three times')
    }
    if (!lines[6].text.endsWith('?')) fail(source, moduleNumber, 'The English question must end with a question mark')
    const target = repetitions[0]
    const answerWords = lines[7].text.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) ?? []
    if (answerWords.length > 7) fail(source, moduleNumber, 'The English answer must contain no more than seven words')
    if (!lines[7].text.toLowerCase().includes(target.toLowerCase())) {
      fail(source, moduleNumber, `The English answer must contain the target word: ${target}`)
    }
    const grammar = lines[2].text.split(',').map((value) => value.trim())
    if (grammar.length < 2) fail(source, moduleNumber, 'The Chinese grammar line must contain part of speech and meaning')

    dialogues.push({
      id: `D${String(moduleNumber).padStart(3, '0')}`,
      target,
      ipa: lines[0].text,
      partOfSpeech: grammar[0],
      meaning: grammar.slice(1).join('，'),
      lines,
    })
  }
  return dialogues
}
