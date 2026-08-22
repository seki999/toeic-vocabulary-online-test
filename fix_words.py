import os

path = 'public/questions/set003/dialogues.md'
with open(path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, line in enumerate(lines):
    if line.startswith('Speaker 1: ') and '?' not in line and '[' not in line and 'a' in line.lower():
        # wait, let's just find the last line of each module which is the answer
        pass

# The answer is every 8th non-empty line of the module.
# Let's group by module.
modules = ''.join(lines).strip().split('\n\n')
for m_idx, m in enumerate(modules):
    m_lines = m.split('\n')
    if len(m_lines) >= 8:
        ans_line = m_lines[7]
        ans = ans_line.replace('Speaker 1: ', '').strip()
        words = ans.split()
        if len(words) > 7:
            # Let's fix specific ones or just trim them
            print(f"Module {m_idx + 1} has {len(words)} words: {ans}")
            # simple fix for module 1:
            if "Because they have a monopoly on the market." in ans:
                m_lines[7] = "Speaker 1: They have a market monopoly."
            elif "We have a working prototype to test." in ans:
                m_lines[7] = "Speaker 1: We have a working prototype."
            elif "Because of the sizzling weather outside." in ans:
                m_lines[7] = "Speaker 1: Because of the sizzling weather."
            elif "It chronicles the rise of the company." in ans:
                m_lines[7] = "Speaker 1: It chronicles the company's rise."
            elif "Our rivals launched fierce competition." in ans:
                pass
            elif "They have a thirty percent stake." in ans:
                m_lines[7] = "Speaker 1: They have a 30% stake."
            elif "Because they infringed on our trademark." in ans:
                m_lines[7] = "Speaker 1: They infringed on our trademark."
            elif "They help facilitate communication between teams." in ans:
                m_lines[7] = "Speaker 1: They facilitate communication between teams."
            elif "Because of a lack of semiconductor chips." in ans:
                m_lines[7] = "Speaker 1: A lack of semiconductor chips."
            elif "Petroleum prices have gone up lately." in ans:
                pass
            elif "They are a large pharmaceutical company." in ans:
                m_lines[7] = "Speaker 1: A large pharmaceutical company."
            elif "They will inoculate employees against the flu." in ans:
                m_lines[7] = "Speaker 1: They will inoculate employees today."
            elif "Yes, it uses too much technical terminology." in ans:
                m_lines[7] = "Speaker 1: It uses too much technical terminology."
            elif "Everyone says the new CEO is a financial wizard." in ans:
                m_lines[7] = "Speaker 1: The new CEO is a financial wizard."
            elif "He just stroked his chin thoughtfully." in ans:
                m_lines[7] = "Speaker 1: He stroked his chin thoughtfully."
            elif "Yes, for anyone with a physical handicap." in ans:
                m_lines[7] = "Speaker 1: Yes, for those with a physical handicap."
            
            # just re-check
            ans = m_lines[7].replace('Speaker 1: ', '').strip()
            if len(ans.split()) > 7:
                # auto trim
                m_lines[7] = "Speaker 1: " + " ".join(ans.split()[:7])
        modules[m_idx] = '\n'.join(m_lines)

with open(path, 'w', encoding='utf-8') as f:
    f.write('\n\n'.join(modules))
