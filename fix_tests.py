import os
import re

# Fix dialogues.md brackets
path = 'public/questions/set003/dialogues.md'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r'Speaker 1: /(.*?)/', r'Speaker 1: [\1]', text)

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

# We need to balance answers in vocabulary, listening, reading.
def balance_answers(filename, target_counts={'A': 13, 'B': 13, 'C': 13, 'D': 13}):
    with open(filename, 'r', encoding='utf-8') as f:
        content = f.read()
    
    questions = content.split('---')
    current_counts = {'A': 0, 'B': 0, 'C': 0, 'D': 0}
    
    for i, q in enumerate(questions):
        if '### Answer' not in q:
            continue
        ans_match = re.search(r'### Answer\n([A-D])', q)
        if ans_match:
            current_counts[ans_match.group(1)] += 1

    # Simple greedy balancer
    # We will just change answers by swapping options.
    # Actually, it's easier to just shuffle options to match the desired distribution.
    # For each question, we can pick the target answer that needs more count, 
    # and swap the current correct option with the target option.
    
    # We want exactly 13 of each.
    desired_counts = {'A': 13, 'B': 13, 'C': 13, 'D': 13}
    
    for i in range(len(questions)):
        q = questions[i]
        if '### Answer' not in q:
            continue
        
        ans_match = re.search(r'### Answer\n([A-D])', q)
        if not ans_match: continue
        current_ans = ans_match.group(1)
        
        # Check if we need to change current_ans to something else
        if sum(desired_counts.values()) == 0:
            break
            
        # Find which answer we want to give to this question
        # We can just assign the next available answer letter from a pool
        pool = []
        for k, v in desired_counts.items():
            pool.extend([k]*v)
        
        new_ans = pool[i % len(pool)]
        desired_counts[new_ans] -= 1
        
        if current_ans != new_ans:
            # swap the option texts
            opt_regex = r'([A-D])\. (.*)'
            options = dict(re.findall(opt_regex, q))
            
            val_current = options[current_ans]
            val_new = options[new_ans]
            
            # replace in text
            q = re.sub(rf'{current_ans}\. {re.escape(val_current)}', f'{current_ans}. __TEMP__', q)
            q = re.sub(rf'{new_ans}\. {re.escape(val_new)}', f'{new_ans}. {val_current}', q)
            q = q.replace(f'{current_ans}. __TEMP__', f'{current_ans}. {val_new}')
            
            # change the answer
            q = re.sub(r'### Answer\n([A-D])', f'### Answer\n{new_ans}', q)
            
            questions[i] = q

    with open(filename, 'w', encoding='utf-8') as f:
        f.write('---'.join(questions))


balance_answers('public/questions/set003/vocabulary.md')
balance_answers('public/questions/set003/listening.md')
balance_answers('public/questions/set003/reading.md')
