import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createAttempt, recordAnswer, submitAttempt, gradeAttempt,
  summarizePerformance, saveAttemptJson, loadAttemptJson
} from '../../lib/exam408/assessment-core.js';

const read = async p => JSON.parse(await readFile(new URL(p, import.meta.url), 'utf8'));
const bank = await read('../../lib/data/exam408/DS03.json');
const paper = await read('../../lib/data/exam408/assessment/DS03-PAPER-BASIC-01.json');
const rubric = await read('../../lib/data/exam408/assessment/DS03-PAPER-BASIC-01-rubric.json');
const qmap = new Map(bank.exercises.map(q => [q.id, q]));
const manualFull = Object.fromEntries(rubric.grading_items.filter(x => x.scoring_mode !== 'automatic_exact').map(x => [
  x.question_id,
  { reviewer_id: 'reviewer-test', criterion_scores: x.criteria.map(c => ({ points: c.points, comment: '测试用满分评分' })) }
]));

function filledAttempt({ wrongFirst = false } = {}) {
  let a = createAttempt({ attemptId: 'attempt-test-001', paper, userId: 'local-test-user', startedAt: '2026-12-16T10:00:00Z' });
  paper.question_ids.forEach((qid, i) => {
    let value = qmap.get(qid).answer;
    if (wrongFirst && i === 0) value = value === 'A' ? 'B' : 'A';
    a = recordAnswer(a, qid, value, `2026-12-16T10:${String(i).padStart(2,'0')}:00Z`);
  });
  return submitAttempt(a, '2026-12-16T11:00:00Z');
}

test('创建答题记录并按 ISO 时间保存答案', () => {
  const a = createAttempt({ attemptId: 'a1', paper, userId: 'u1', startedAt: '2026-12-16T10:00:00Z' });
  const b = recordAnswer(a, paper.question_ids[0], 'B', '2026-12-16T10:01:00Z');
  assert.equal(b.status, 'in_progress');
  assert.equal(b.answers[paper.question_ids[0]].value, 'B');
  assert.equal(a.answers[paper.question_ids[0]], undefined);
});

test('已提交记录不可继续修改答案', () => {
  const a = submitAttempt(createAttempt({ attemptId: 'a2', paper, userId: 'u1' }));
  assert.throws(() => recordAnswer(a, 'DS03-Q01', 'A'), /只有 in_progress/);
});

test('客观题自动判分，主观题未阅时保持 pending', () => {
  const a = filledAttempt();
  const result = gradeAttempt({ attempt: a, paper, rubric, questionBank: bank });
  assert.equal(result.grading.status, 'partial');
  assert.equal(result.grading.total_score, null);
  assert.ok(result.grading.pending_question_ids.includes('DS03-Q25'));
  assert.ok(result.grading.question_results.find(x => x.question_id === 'DS03-Q01').status === 'graded');
});

test('主客观题全部评分后生成正式总分', () => {
  const result = gradeAttempt({ attempt: filledAttempt(), paper, rubric, questionBank: bank, manualGrades: manualFull });
  assert.equal(result.grading.status, 'complete');
  assert.equal(result.grading.total_score, 100);
  assert.equal(result.attempt.status, 'scored');
});

test('客观题答错会生成关联知识点的错题记录', () => {
  const result = gradeAttempt({ attempt: filledAttempt({ wrongFirst: true }), paper, rubric, questionBank: bank, manualGrades: manualFull });
  assert.equal(result.mistakes.length, 1);
  assert.equal(result.mistakes[0].question_id, paper.question_ids[0]);
  assert.ok(result.mistakes[0].knowledge_ids.length > 0);
  assert.ok(result.mistakes[0].recommended_exercise_ids.length > 0);
});

test('人工评分点不得超过单项上限', () => {
  const invalid = structuredClone(manualFull);
  invalid['DS03-Q25'].criterion_scores[0].points = 999;
  assert.throws(() => gradeAttempt({ attempt: filledAttempt(), paper, rubric, questionBank: bank, manualGrades: invalid }), /超出范围/);
});

test('成绩统计按已评分题目聚合知识点表现', () => {
  const result = gradeAttempt({ attempt: filledAttempt(), paper, rubric, questionBank: bank, manualGrades: manualFull });
  const stats = summarizePerformance([result.attempt], bank);
  assert.equal(stats.complete_attempt_count, 1);
  assert.equal(stats.accuracy, 1);
  assert.ok(stats.knowledge_stats.some(x => x.attempts > 0));
});

test('答题记录可通过 JSON 文件适配器往返保存', async () => {
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const file = join(tmpdir(), `dsh-408-attempt-${Date.now()}.json`);
  const a = createAttempt({ attemptId: 'a8', paper, userId: 'u8' });
  await saveAttemptJson(file, a);
  const b = await loadAttemptJson(file);
  assert.equal(b.attempt_id, 'a8');
  assert.equal(b.status, 'in_progress');
});

test('三套试卷的题目引用、分值与评分点集合一致', async () => {
  for (const stem of ['BASIC', 'REINFORCE', 'COMPREHENSIVE']) {
    const p = await read(`../../lib/data/exam408/assessment/DS03-PAPER-${stem}-01.json`);
    const r = await read(`../../lib/data/exam408/assessment/DS03-PAPER-${stem}-01-rubric.json`);
    const ids = new Set(r.grading_items.map(x => x.question_id));
    assert.equal(p.question_ids.length, 8);
    assert.equal(p.question_ids.reduce((s, _, i) => s + p.scores[i], 0), 100);
    assert.equal(ids.size, p.question_ids.length);
    for (let i = 0; i < p.question_ids.length; i++) {
      const item = r.grading_items.find(x => x.question_id === p.question_ids[i]);
      assert.equal(item.max_score, p.scores[i]);
      assert.equal(item.criteria.reduce((s, c) => s + c.points, 0), item.max_score);
      assert.ok(qmap.has(p.question_ids[i]));
    }
  }
});

test('不允许给不属于当前试卷的题目保存答案后混入判分', () => {
  let a = createAttempt({ attemptId: 'a-extra', paper, userId: 'u1' });
  a = recordAnswer(a, 'DS03-Q31', 'some answer');
  a = submitAttempt(a);
  assert.throws(() => gradeAttempt({ attempt: a, paper, rubric, questionBank: bank }), /不属于本试卷/);
});
