import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { dirname } from 'node:path';

const iso = (v) => {
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid ISO-8601 timestamp: ${v}`);
  return d.toISOString();
};
const clone = (v) => structuredClone(v);
const normalizeKey = (v) => typeof v === 'string' ? v.trim().toUpperCase() : v;

export function createAttempt({ attemptId, paper, userId, startedAt = new Date().toISOString() }) {
  if (!attemptId || !userId || !paper?.id) throw new Error('attemptId、userId、paper.id 为必填项');
  return {
    attempt_id: attemptId,
    paper_id: paper.id,
    user_id: userId,
    started_at: iso(startedAt),
    submitted_at: null,
    status: 'in_progress',
    answers: {},
    grading: null
  };
}

export function recordAnswer(attempt, questionId, answer, savedAt = new Date().toISOString()) {
  if (attempt.status !== 'in_progress') throw new Error('只有 in_progress 状态允许修改答案');
  if (!questionId) throw new Error('questionId 为必填项');
  const next = clone(attempt);
  next.answers[questionId] = { value: clone(answer), saved_at: iso(savedAt) };
  return next;
}

export function submitAttempt(attempt, submittedAt = new Date().toISOString()) {
  if (attempt.status !== 'in_progress') throw new Error('试卷只能提交一次');
  const next = clone(attempt);
  next.status = 'submitted';
  next.submitted_at = iso(submittedAt);
  return next;
}

function buildIndexes(questionBank) {
  const questions = new Map(questionBank.exercises.map(q => [q.id, q]));
  const byKnowledge = new Map();
  for (const q of questionBank.exercises) {
    for (const kid of q.knowledge_ids ?? []) {
      if (!byKnowledge.has(kid)) byKnowledge.set(kid, []);
      byKnowledge.get(kid).push(q.id);
    }
  }
  return { questions, byKnowledge };
}

function validatePaper(paper, rubric, questions) {
  if (paper.id !== rubric.paper_id) throw new Error('试卷与评分细则 paper_id 不匹配');
  if (paper.question_ids.length !== paper.scores.length) throw new Error('question_ids 与 scores 长度不一致');
  if (paper.question_ids.reduce((a, _, i) => a + paper.scores[i], 0) !== paper.total_score) throw new Error('试卷分值合计错误');
  if (rubric.total_score !== paper.total_score) throw new Error('评分细则总分与试卷不一致');
  const rubricIds = new Set(rubric.grading_items.map(x => x.question_id));
  if (rubricIds.size !== paper.question_ids.length || paper.question_ids.some(qid => !rubricIds.has(qid))) throw new Error('评分细则题目集合与试卷不一致');
  for (const qid of paper.question_ids) {
    if (!questions.has(qid)) throw new Error(`题库缺少题目：${qid}`);
    if (!rubricIds.has(qid)) throw new Error(`评分细则缺少题目：${qid}`);
    const item = rubric.grading_items.find(x => x.question_id === qid);
    const max = paper.scores[paper.question_ids.indexOf(qid)];
    if (item.max_score !== max) throw new Error(`${qid} 评分细则满分与试卷分值不一致`);
    if (item.criteria.reduce((sum, c) => sum + c.points, 0) !== max) throw new Error(`${qid} 评分点分值之和与题目满分不一致`);
  }
}

export function gradeAttempt({ attempt, paper, rubric, questionBank, manualGrades = {}, gradedAt = new Date().toISOString() }) {
  if (attempt.status !== 'submitted') throw new Error('只有已提交的试卷可以判分');
  if (attempt.paper_id !== paper.id) throw new Error('答题记录与试卷不匹配');
  const { questions, byKnowledge } = buildIndexes(questionBank);
  validatePaper(paper, rubric, questions);
  const paperQuestionSet = new Set(paper.question_ids);
  for (const qid of Object.keys(attempt.answers)) {
    if (!paperQuestionSet.has(qid)) throw new Error(`答题记录包含不属于本试卷的题目：${qid}`);
  }
  const rubricById = new Map(rubric.grading_items.map(x => [x.question_id, x]));
  const results = [];

  for (let i = 0; i < paper.question_ids.length; i++) {
    const qid = paper.question_ids[i];
    const q = questions.get(qid);
    const r = rubricById.get(qid);
    const max = paper.scores[i];
    const answerRecord = attempt.answers[qid];
    if (!answerRecord) {
      results.push({ question_id: qid, max_score: max, score: null, status: 'unanswered_pending', method: r.scoring_mode });
      continue;
    }

    if (r.scoring_mode === 'automatic_exact') {
      const expected = normalizeKey(q.answer ?? r.reference_answer);
      const actual = normalizeKey(answerRecord.value);
      const score = actual === expected ? max : 0;
      results.push({ question_id: qid, max_score: max, score, status: 'graded', method: 'automatic_exact', is_correct: score === max });
      continue;
    }

    const manual = manualGrades[qid];
    if (!manual) {
      results.push({ question_id: qid, max_score: max, score: null, status: 'manual_review_pending', method: r.scoring_mode });
      continue;
    }
    if (!Array.isArray(manual.criterion_scores) || manual.criterion_scores.length !== r.criteria.length) {
      throw new Error(`${qid} 的 criterion_scores 数量必须与评分点数量一致`);
    }
    const criterionResults = manual.criterion_scores.map((item, idx) => {
      const criterion = r.criteria[idx];
      const points = Number(item.points);
      if (!Number.isFinite(points) || points < 0 || points > criterion.points) {
        throw new Error(`${qid} 第 ${idx + 1} 个评分点得分超出范围`);
      }
      return { criterion: criterion.criterion, max_score: criterion.points, score: points, comment: item.comment ?? '' };
    });
    const score = criterionResults.reduce((sum, x) => sum + x.score, 0);
    if (score > max) throw new Error(`${qid} 得分超过题目满分`);
    results.push({ question_id: qid, max_score: max, score, status: 'graded', method: 'rubric_manual', criterion_results: criterionResults, reviewer_id: manual.reviewer_id ?? null });
  }

  const graded = results.filter(x => x.status === 'graded');
  const pending = results.filter(x => x.status !== 'graded');
  const totalEarned = graded.reduce((sum, x) => sum + x.score, 0);
  const totalMax = results.reduce((sum, x) => sum + x.max_score, 0);
  const mistakes = [];
  for (const result of graded.filter(x => x.score < x.max_score)) {
    const q = questions.get(result.question_id);
    const recommended = [...new Set((q.knowledge_ids ?? []).flatMap(k => byKnowledge.get(k) ?? []))]
      .filter(id => id !== q.id).slice(0, 5);
    mistakes.push({
      mistake_id: `${attempt.attempt_id}:${q.id}`,
      attempt_id: attempt.attempt_id,
      paper_id: paper.id,
      question_id: q.id,
      knowledge_ids: q.knowledge_ids ?? [],
      error_type: 'unknown_pending_review',
      student_answer: clone(attempt.answers[q.id].value),
      reference_answer: q.answer,
      explanation: q.explanation,
      recommended_review_knowledge_ids: q.knowledge_ids ?? [],
      recommended_exercise_ids: recommended,
      review_status: 'needs_error_classification'
    });
  }
  const allGraded = pending.length === 0;
  const grading = {
    graded_at: iso(gradedAt),
    status: allGraded ? 'complete' : 'partial',
    total_score: allGraded ? totalEarned : null,
    provisional_earned_score: totalEarned,
    graded_score_max: graded.reduce((sum, x) => sum + x.max_score, 0),
    paper_total_score: totalMax,
    pending_question_ids: pending.map(x => x.question_id),
    question_results: results,
    mistakes
  };
  const nextAttempt = clone(attempt);
  nextAttempt.status = allGraded ? 'scored' : 'submitted';
  nextAttempt.grading = grading;
  return { attempt: nextAttempt, grading, mistakes };
}

export function summarizePerformance(attempts, questionBank) {
  const knowledge = new Map(questionBank.knowledge.map(k => [k.id, { knowledge_id: k.id, attempts: 0, correct: 0, earned: 0, possible: 0 }]));
  let scoredAttempts = 0;
  let totalScore = 0;
  let totalPossible = 0;
  for (const attempt of attempts) {
    const grading = attempt.grading;
    if (!grading) continue;
    for (const result of grading.question_results) {
      if (result.status !== 'graded') continue;
      const q = questionBank.exercises.find(x => x.id === result.question_id);
      if (!q) continue;
      totalScore += result.score;
      totalPossible += result.max_score;
      for (const kid of q.knowledge_ids ?? []) {
        const stat = knowledge.get(kid);
        if (!stat) continue;
        stat.attempts += 1;
        stat.earned += result.score;
        stat.possible += result.max_score;
        if (result.score === result.max_score) stat.correct += 1;
      }
    }
    if (grading.status === 'complete') scoredAttempts += 1;
  }
  return {
    complete_attempt_count: scoredAttempts,
    earned_score: totalScore,
    possible_score: totalPossible,
    accuracy: totalPossible ? Number((totalScore / totalPossible).toFixed(4)) : null,
    knowledge_stats: [...knowledge.values()].map(x => ({
      ...x,
      accuracy: x.possible ? Number((x.earned / x.possible).toFixed(4)) : null
    }))
  };
}

export async function saveAttemptJson(filePath, attempt) {
  await mkdir(dirname(filePath), { recursive: true });
  const temp = `${filePath}.tmp`;
  await writeFile(temp, JSON.stringify(attempt, null, 2), 'utf8');
  await rename(temp, filePath);
}

export async function loadAttemptJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}
