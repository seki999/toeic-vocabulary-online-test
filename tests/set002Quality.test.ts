// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { QuestionType } from '../src/models'
import { parseQuestions } from '../src/services/markdownParser'

const targets=['curriculum','monopoly','chronicle','chronicle','fierce','deplete','tumultuous','hamper','hamper','hierarchy','tycoon','stake','stake','stake','manipulation','fluctuate','erratic','stalemate','horizon','horizon','recede','expedite','warrant','warrant','sizzling','benchmark','benchmark','patent','patent','patent','prototype','infringe','facilitate','burst','burst','engrave','semiconductor','petroleum','pharmaceutical','pharmaceutical','inoculate','terminology','wizard','wizard','nosedive','nosedive','bacteria','contagious','contagious','stroke','stroke','stroke']
const types:QuestionType[]=['vocabulary','listening','reading']
const setPath=resolve(process.cwd(),'public/questions/set002')
function load(type:QuestionType){const path=resolve(setPath,`${type}.md`);return parseQuestions(readFileSync(path,'utf8'),`questions/set002/${type}.md`,'set002')}

(existsSync(setPath)?describe:describe.skip)('Set 002 editorial invariants',()=>{
  for(const type of types){
    it(`${type} preserves all source entries`,()=>expect(load(type).map(q=>q.target)).toEqual(targets))
    it(`${type} distributes answers`,()=>{const counts=load(type).reduce<Record<string,number>>((a,q)=>{a[q.answer]=(a[q.answer]??0)+1;return a},{});for(const id of ['A','B','C','D'])expect(counts[id]).toBeGreaterThanOrEqual(10)})
  }
  it('keeps reading passages within 20-70 words',()=>{for(const q of load('reading')){if(q.type!=='reading')throw new Error(q.id);const count=q.passage.trim().split(/\s+/).length;expect(count,q.id).toBeGreaterThanOrEqual(20);expect(count,q.id).toBeLessThanOrEqual(70)}})
  it('keeps targets in source text but out of listening questions',()=>{for(const q of [...load('listening'),...load('reading')]){const source=q.type==='listening'?q.audioText:q.type==='reading'?q.passage:'';expect(source.toLowerCase(),q.id).toContain(q.target.toLowerCase());if(q.type==='listening')expect(q.question.toLowerCase(),q.id).not.toContain(q.target.toLowerCase())}})
  it('uses distinct sources for repeated targets',()=>{const repeated={chronicle:2,hamper:2,stake:3,horizon:2,warrant:2,benchmark:2,patent:3,burst:2,pharmaceutical:2,wizard:2,nosedive:2,contagious:2,stroke:3};for(const type of ['listening','reading'] as const){const map=new Map<string,Set<string>>();for(const q of load(type)){const source=q.type==='listening'?q.audioText:q.type==='reading'?q.passage:'';const set=map.get(q.target)??new Set<string>();set.add(source);map.set(q.target,set)}for(const [target,count] of Object.entries(repeated))expect(map.get(target)?.size,`${type}:${target}`).toBe(count)}})
})
