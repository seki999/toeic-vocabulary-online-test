// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { QuestionType } from '../src/models'
import { parseQuestions } from '../src/services/markdownParser'

const targets=['handicap','handicap','subsequent','consolation','vicious','vicious','ultraviolet','germ','germ','spectacle','spectacle','kickback','tentative','balk','explicit','explicit','remiss','intangible','intangible','plausible','auspicious','dissuade','petition','petition','franchiser','incorporate','incorporate','traverse','traverse','jolt','jolt','unleaded','bumper','bumper','hood','hood','rear','rear','rear','windshield','acrophobia','ferry','ferry','jeopardy','jetliner','derail','derail','trespass','trespass','trek','trek','casualty','casualty']
const types:QuestionType[]=['vocabulary','listening','reading']
const setPath=resolve(process.cwd(),'public/questions/set003')
function load(type:QuestionType){const path=resolve(setPath,`${type}.md`);return parseQuestions(readFileSync(path,'utf8'),`questions/set003/${type}.md`,'set003')}

(existsSync(setPath)?describe:describe.skip)('Set 003 editorial invariants',()=>{
  for(const type of types){
    it(`${type} preserves all source entries`,()=>expect(load(type).map(q=>q.target)).toEqual(targets))
    it(`${type} distributes answers`,()=>{const counts=load(type).reduce<Record<string,number>>((a,q)=>{a[q.answer]=(a[q.answer]??0)+1;return a},{});for(const id of ['A','B','C','D'])expect(counts[id]).toBeGreaterThanOrEqual(12)})
  }
  it('keeps reading passages within 20-70 words',()=>{for(const q of load('reading')){if(q.type!=='reading')throw new Error(q.id);const count=q.passage.trim().split(/\s+/).length;expect(count,q.id).toBeGreaterThanOrEqual(20);expect(count,q.id).toBeLessThanOrEqual(70)}})
  it('keeps targets in source text but out of listening questions',()=>{for(const q of [...load('listening'),...load('reading')]){const source=q.type==='listening'?q.audioText:q.type==='reading'?q.passage:'';expect(source.toLowerCase(),q.id).toContain(q.target.toLowerCase());if(q.type==='listening')expect(q.question.toLowerCase(),q.id).not.toContain(q.target.toLowerCase())}})
  it('uses distinct sources for repeated targets',()=>{const repeated={handicap:2,vicious:2,germ:2,spectacle:2,explicit:2,intangible:2,petition:2,incorporate:2,traverse:2,jolt:2,bumper:2,hood:2,rear:3,ferry:2,derail:2,trespass:2,trek:2,casualty:2};for(const type of ['listening','reading'] as const){const map=new Map<string,Set<string>>();for(const q of load(type)){const source=q.type==='listening'?q.audioText:q.type==='reading'?q.passage:'';const set=map.get(q.target)??new Set<string>();set.add(source);map.set(q.target,set)}for(const [target,count] of Object.entries(repeated))expect(map.get(target)?.size,`${type}:${target}`).toBe(count)}})
})
