import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { summarize, dashboardKeyMatches, dashboardData } from "../server/dashboard.js";

const at = (s) => new Date(Date.UTC(2026, 9, 7, 12, 0, s)).toISOString();
const content = {
  questions: [{ topic: "A", question: "How is A different from B?" }, { topic: "C", question: "What else does C need?" }],
  closing: "That's the end of today's review. Nice work.",
};
const session = (texts, extra = {}) => ({
  id: "kim~Week1", studentId: "uid-1", weekId: 1, status: "completed", createdAt: at(0), completedAt: at(90), ...extra,
  messages: texts.map(([role, text], i) => ({ role, text, order: i, createdAt: at(i * 10) })),
});

test("dashboard finds each question, the closing line, and time per question", () => {
  const s = summarize(session([
    ["assistant", "Hi! Welcome. How is A different from B?"],
    ["student", "A follows written rules"],
    ["assistant", "Good. Can it vary?"],
    ["student", "  "],
    ["student", "B can vary between runs"],
    ["assistant", "Nice. Let’s now move on to the next question. What else does C need?"],
    ["student", "Data and an interface"],
    ["assistant", "That’s the end of today’s review. Nice work."],
  ]), content);
  assert.equal(s.studentId, "kim");
  assert.deepEqual(s.transcript.map((m) => m.question), [1, null, null, null, 2, null, null]);
  assert.equal(s.transcript.at(-1).closing, true);
  const p = s.progress;
  assert.equal(p.finished, true);
  assert.equal(p.closed, true);
  assert.deepEqual(p.perQuestion.map((q) => [q.n, q.ms, q.studentTurns, q.answered]), [[1, 50000, 2, true], [2, 20000, 1, true]]);
  assert.equal(s.talkMs, 70000);
  assert.equal(s.talkMs, p.perQuestion.reduce((sum, q) => sum + q.ms, 0));
  assert.equal(s.studentSentences, 3);
});

test("dashboard marks a review ended partway, counting only real answers", () => {
  const early = summarize(session([
    ["assistant", "How is A different from B?"],
    ["student", "Rules are fixed but models learn"],
    ["assistant", "Let's now move on to the next question."],
    ["assistant", "Besides that, what does C need?"],
    ["student", "Hmm."],
  ]), content).progress;
  assert.deepEqual([early.reached, early.answered, early.finished], [2, 1, false]);
  assert.equal(early.perQuestion[1].answered, false);
  const none = summarize(session([["assistant", "How is A different from B?"]]), content).progress;
  assert.deepEqual([none.reached, none.answered, none.finished], [1, 0, false]);
  assert.equal(summarize(session([["assistant", "Hello"]]), null).progress.total, 0);
});

test("dashboard leaves a long idle gap out of the time and marks it", () => {
  const msgs = [["assistant", "How is A different from B?"], ["student", "Rules are fixed but models learn"]];
  const s = summarize({ ...session(msgs), messages: [
    { role: "assistant", text: msgs[0][1], order: 0, createdAt: at(0) },
    { role: "assistant", text: "Take your time.", order: 1, createdAt: new Date(Date.parse(at(0)) + 62 * 3600_000).toISOString() },
    { role: "student", text: msgs[1][1], order: 2, createdAt: new Date(Date.parse(at(0)) + 62 * 3600_000 + 20_000).toISOString() },
  ] }, content);
  assert.equal(s.talkMs, 20000);
  assert.equal(s.progress.perQuestion[0].ms, 20000);
  assert.deepEqual(s.transcript.map((m) => m.idleBefore), [null, 62 * 3600_000, null]);
});

test("dashboard key is checked against its hash", () => {
  const key = "a".repeat(32), hash = createHash("sha256").update(key).digest("hex");
  assert.equal(dashboardKeyMatches(key, hash), true);
  assert.equal(dashboardKeyMatches(` ${key}\n`, hash), true);
  assert.equal(dashboardKeyMatches("b".repeat(32), hash), false);
  assert.equal(dashboardKeyMatches(undefined, hash), false);
  assert.equal(dashboardKeyMatches("short", createHash("sha256").update("short").digest("hex")), false);
});


test("historical late flags apply only to submitted records, not missing or reset records", async () => {
  const lateStudentsByWeek = { 2: ["kim"] };
  let records = [];
  const store = { list: async () => records, dashboardLateStudents: async () => lateStudentsByWeek };
  assert.deepEqual((await dashboardData(store)).lateStudentsByWeek[2], []);
  records = [session([["student", "My submitted answer"]], { id: "kim~Week2", weekId: 2, mode: "conversation", status: "completed" })];
  const saved = (await dashboardData(store)).sessions[0];
  assert.equal(saved.status, "completed");
  assert.equal(saved.late, true);
  records = [{ ...records[0], status: 'in_progress' }];
  assert.equal((await dashboardData(store)).sessions[0].late, false);
  records = [];
  assert.deepEqual((await dashboardData(store)).lateStudentsByWeek[2], []);
});

import { unpackSession } from '../server/storage.js';
import { weekContent } from '../server/course-content.js';
test('transcript-only Week 3 mirrors recover week identity and completion', () => {
  const guide = weekContent(3);
  const transcript = guide.questions.flatMap((q, i) => [
    { role: 'assistant', text: q.question, at: at(i * 20) },
    { role: 'student', text: 'I can explain this concept.', at: at(i * 20 + 10) },
  ]);
  const s = unpackSession('student~Week3', { transcript }, 'course');
  const summary = summarize(s);
  assert.equal(s.weekId, 3);
  assert.equal(s.status, 'completed');
  assert.equal(summary.progress.total, 3);
  assert.equal(summary.progress.finished, true);
  assert.equal(summary.talkMs, 50000);
  assert.equal(unpackSession('student~Week3', { transcript, status: 'in_progress' }, 'course').status, 'in_progress');
});

import { deadlineLateStudents, reviewDeadlines } from '../server/dashboard.js';
test('announced deadlines count the full final minute in KST and only mark late submissions', () => {
 const dates = {3:'2026-10-23',5:'2026-10-23',6:'2026-10-30',9:'2026-11-20',10:'2026-12-04'};
 for (const [week, date] of Object.entries(dates)) {
   assert.equal(reviewDeadlines[week], `${date}T23:59:59.999+09:00`);
   const deadline = Date.parse(reviewDeadlines[week]);
   const make = (id, status, completedAt) => ({id:`${id}~Week${week}`, weekId:Number(week), status, completedAt});
   const records = [
     make('before','completed',new Date(deadline-1).toISOString()),
     make('boundary','completed',new Date(deadline).toISOString()),
     make('late','completed',new Date(deadline+1).toISOString()),
     make('in-progress','in_progress',null),
     make('unknown','completed',null),
     make('invalid','completed','invalid'),
   ];
   const stale = {[week]: ['before','boundary','missing','in-progress','unknown','invalid']};
   assert.deepEqual(deadlineLateStudents(records, stale, deadline+1000)[week], ['late']);
   assert.equal(deadlineLateStudents(records, stale, deadline)[week], undefined);
 }
});
test('Weeks 3 and 5 distinguish on-time, late, missing and unknown completion times', () => {
 const make = (id, weekId, status, completedAt, messages=[]) => ({ id: `${id}~Week${weekId}`, weekId, status, completedAt, messages });
 const records = [make('on-time',3,'completed',reviewDeadlines[3]), make('late',3,'completed','2026-10-24T00:00:00+09:00'), make('missing',1,'completed','2026-10-01T00:00:00Z'), make('unknown',3,'completed',null,[{text:'saved'}])];
 assert.deepEqual(deadlineLateStudents(records, {}, Date.parse('2026-10-23T14:59:59Z')), {});
 const result=deadlineLateStudents(records, {}, Date.parse('2026-10-26T00:00:00Z'));
 assert.deepEqual(result[3], ['late']);
 assert.deepEqual(result[5], []);
 const stale = deadlineLateStudents(records, {3:['on-time','missing','unknown','late']}, Date.parse('2026-10-26T00:00:00Z'));
 assert.deepEqual(stale[3], ['late']);
});
