import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  BrainCircuit,
  Sparkles,
  Check,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Plus,
  Trophy,
  History,
  HelpCircle,
} from "lucide-react";
import api, { getErrorMessage } from "../services/api";
import { useToast } from "../context/ToastContext";
import { formatDate } from "../utils/helpers";
import StatCard from "../components/StatCard";
import ProgressBar from "../components/ProgressBar";
import Modal from "../components/Modal";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

const OPTION_LETTERS = ["A", "B", "C", "D"];

const SmartRevision = () => {
  const toast = useToast();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState("revision"); // revision | quiz
  const [subjects, setSubjects] = useState([]);
  const [revisions, setRevisions] = useState([]);
  const [revStats, setRevStats] = useState({});
  const [loading, setLoading] = useState(true);

  // Revision Generator state
  const [selectedSubject, setSelectedSubject] = useState(searchParams.get("subject") || "");
  const [topicCount, setTopicCount] = useState(4);
  const [generating, setGenerating] = useState(false);

  // Active revision viewer
  const [activeRevision, setActiveRevision] = useState(null);
  const [cardIndex, setCardIndex] = useState(0);

  // Quiz state
  const [quizSubject, setQuizSubject] = useState("All");
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // Add Quiz Question modal
  const [qModalOpen, setQModalOpen] = useState(false);
  const [qForm, setQForm] = useState({
    subject: "",
    question: "",
    options: ["", "", "", ""],
    correctAnswer: 0,
    explanation: "",
    difficulty: "Medium",
  });
  const [savingQ, setSavingQ] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [subRes, revRes, qRes] = await Promise.all([
        api.get("/subjects"),
        api.get("/revisions"),
        api.get("/quiz", { params: quizSubject !== "All" ? { subject: quizSubject } : {} }),
      ]);
      const subs = subRes.data.subjects || [];
      setSubjects(subs);
      if (!selectedSubject && subs.length > 0) {
        setSelectedSubject(subs[0]._id);
      }
      setRevisions(revRes.data.revisions || []);
      setRevStats(revRes.data.stats || {});
      setQuestions(qRes.data.questions || []);
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to load revision workspace."));
    } finally {
      setLoading(false);
    }
  }, [quizSubject, selectedSubject, toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerateRevision = async (e) => {
    e.preventDefault();
    if (!selectedSubject) {
      toast.error("Please select a subject first.");
      return;
    }
    try {
      setGenerating(true);
      const { data } = await api.post("/revisions/generate", {
        subjectId: selectedSubject,
        count: Number(topicCount) || 4,
      });
      setActiveRevision(data.revision);
      setCardIndex(0);
      toast.success("Smart revision session ready!");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleReviewed = async (topicObj) => {
    if (!activeRevision) return;
    try {
      const { data } = await api.put(`/revisions/${activeRevision._id}`, {
        topicId: topicObj.topic,
        reviewed: !topicObj.reviewed,
      });
      setActiveRevision(data.revision);
      loadData();
      if (data.revision.status === "Completed") {
        toast.success("All topics reviewed! Session saved 🎉");
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleCompleteRevision = async () => {
    if (!activeRevision) return;
    try {
      const { data } = await api.put(`/revisions/${activeRevision._id}`, {
        completeAll: true,
      });
      setActiveRevision(data.revision);
      toast.success("Revision session completed!");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteRevision = async (id) => {
    try {
      await api.delete(`/revisions/${id}`);
      if (activeRevision?._id === id) setActiveRevision(null);
      toast.success("Revision session removed.");
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  // --- Quiz actions ---
  const handleSelectOption = (questionId, idx) => {
    if (quizResult) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: idx }));
  };

  const handleSubmitQuiz = async () => {
    const answers = Object.entries(selectedAnswers).map(([questionId, selectedOption]) => ({
      questionId,
      selectedOption,
    }));
    if (answers.length === 0) {
      toast.error("Please select an answer for at least one question.");
      return;
    }
    try {
      setSubmittingQuiz(true);
      const { data } = await api.post("/quiz/submit", { answers });
      setQuizResult(data);
      toast.success(`Quiz scored! You got ${data.score}/${data.total} (${data.percentage}%).`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setQuizResult(null);
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    if (!qForm.question.trim() || qForm.options.some((o) => !o.trim())) {
      toast.error("Please enter the question and all 4 options.");
      return;
    }
    try {
      setSavingQ(true);
      await api.post("/quiz", {
        ...qForm,
        subject: qForm.subject || null,
      });
      toast.success("Quiz question added!");
      setQModalOpen(false);
      setQForm({
        subject: "",
        question: "",
        options: ["", "", "", ""],
        correctAnswer: 0,
        explanation: "",
        difficulty: "Medium",
      });
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSavingQ(false);
    }
  };

  const handleDeleteQuestion = async (id) => {
    try {
      await api.delete(`/quiz/${id}`);
      toast.success("Question deleted.");
      setSelectedAnswers((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      loadData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  if (loading) return <Loader label="Preparing your revision studio..." />;

  const activeTopics = activeRevision?.topics || [];
  const currentTopic = activeTopics[cardIndex];
  const activePct =
    activeRevision && activeRevision.totalTopics > 0
      ? Math.round((activeRevision.reviewedCount / activeRevision.totalTopics) * 100)
      : 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Smart Revision & Quiz</h1>
          <p>Recall completed syllabus topics randomly and test yourself with MCQs.</p>
        </div>
        {tab === "quiz" && (
          <button type="button" className="btn btn-primary" onClick={() => setQModalOpen(true)}>
            <Plus size={18} /> Add Question
          </button>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="filter-tabs">
        <button type="button" className={`tab-btn ${tab === "revision" ? "active" : ""}`} onClick={() => setTab("revision")}>
          <BrainCircuit size={14} style={{ verticalAlign: "middle", marginRight: 6 }} /> Smart Revision
        </button>
        <button type="button" className={`tab-btn ${tab === "quiz" ? "active" : ""}`} onClick={() => setTab("quiz")}>
          <HelpCircle size={14} style={{ verticalAlign: "middle", marginRight: 6 }} /> Practice Quiz ({questions.length})
        </button>
      </div>

      {tab === "revision" ? (
        <>
          {/* Revision Stats */}
          <section className="stats-grid stats-grid-3">
            <StatCard
              title="Revision Sessions"
              value={revStats.completedSessions ?? 0}
              suffix={`/ ${revStats.totalSessions ?? 0}`}
              note="Completed sessions"
              icon={History}
              tone="purple"
            />
            <StatCard
              title="Topics Reviewed"
              value={revStats.totalTopicsReviewed ?? 0}
              note="Active recall completed"
              icon={Sparkles}
              tone="pink"
            />
            <StatCard
              title="Total Revision Time"
              value={revStats.totalMinutes ?? 0}
              suffix="mins"
              note="Counted toward study activity"
              icon={Trophy}
              tone="green"
            />
          </section>

          {/* Generator Card */}
          <div className="panel" style={{ marginBottom: 20 }}>
            <div className="panel-heading" style={{ marginBottom: 14 }}>
              <div>
                <h3>Generate a Revision Session</h3>
                <p>Select a subject to randomly pull completed topics from your syllabus tracker.</p>
              </div>
            </div>

            {subjects.length === 0 ? (
              <p style={{ fontSize: 13, color: "var(--text-muted)" }}>
                Please add a subject and complete a few syllabus topics first.
              </p>
            ) : (
              <form onSubmit={handleGenerateRevision} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                <div className="form-group" style={{ marginBottom: 0, flex: 1, minWidth: 220 }}>
                  <label>Subject</label>
                  <select className="form-control" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
                    {subjects.map((sub) => (
                      <option key={sub._id} value={sub._id}>
                        {sub.name} ({sub.completedTopics || 0} completed topics)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ marginBottom: 0, width: 170 }}>
                  <label>Number of Topics</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    className="form-control"
                    value={topicCount}
                    onChange={(e) => setTopicCount(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={generating}>
                  <Sparkles size={16} /> {generating ? "Generating..." : "Start Revision"}
                </button>
              </form>
            )}
          </div>

          {/* Active Session One-Topic-At-A-Time */}
          {activeRevision && currentTopic && (
            <div className="panel" style={{ marginBottom: 20 }}>
              <div className="panel-heading" style={{ marginBottom: 12 }}>
                <div>
                  <h3>Active Session: {activeRevision.subject?.name}</h3>
                  <p>
                    {activeRevision.reviewedCount} of {activeRevision.totalTopics} topics reviewed ({activePct}%)
                  </p>
                </div>
                {activeRevision.status !== "Completed" ? (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleCompleteRevision}>
                    Complete Session
                  </button>
                ) : (
                  <span className="badge badge-completed">Completed</span>
                )}
              </div>

              <ProgressBar value={activePct} color={activeRevision.subject?.color || "#A78BFA"} size="md" />

              {/* Flashcard */}
              <div className="flashcard">
                <span className="badge badge-purple" style={{ marginBottom: 12 }}>
                  Topic {cardIndex + 1} of {activeTopics.length} · {currentTopic.unitTitle}
                </span>
                <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 14 }}>{currentTopic.title}</h2>
                <p style={{ fontSize: 13.5, color: "var(--text-muted)", maxWidth: 460, margin: "0 auto 22px" }}>
                  Try explaining this concept aloud or jotting key points from memory before marking it reviewed.
                </p>

                <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={cardIndex === 0}
                    onClick={() => setCardIndex((i) => Math.max(0, i - 1))}
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>

                  <button
                    type="button"
                    className={`btn btn-sm ${currentTopic.reviewed ? "btn-secondary" : "btn-primary"}`}
                    onClick={() => handleToggleReviewed(currentTopic)}
                  >
                    <Check size={16} /> {currentTopic.reviewed ? "Reviewed ✓" : "Mark Reviewed"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    disabled={cardIndex === activeTopics.length - 1}
                    onClick={() => setCardIndex((i) => Math.min(activeTopics.length - 1, i + 1))}
                  >
                    Next <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* Revision Checklist */}
              <h4 style={{ fontSize: 14, marginBottom: 10 }}>Session Checklist</h4>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {activeTopics.map((topicObj, idx) => (
                  <div
                    key={topicObj.topic}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 14px",
                      borderRadius: 11,
                      border: "1px solid var(--border)",
                      background: idx === cardIndex ? "#F7F3FF" : "#fff",
                      cursor: "pointer",
                    }}
                    onClick={() => setCardIndex(idx)}
                  >
                    <button
                      type="button"
                      className={`task-check ${topicObj.reviewed ? "checked" : ""}`}
                      style={{ marginTop: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleReviewed(topicObj);
                      }}
                    >
                      {topicObj.reviewed && <Check size={13} strokeWidth={3} />}
                    </button>
                    <span className={topicObj.reviewed ? "task-title done" : "task-title"} style={{ fontSize: 13.5, flex: 1 }}>
                      {topicObj.title}
                    </span>
                    <small style={{ fontSize: 11.5, color: "var(--text-subtle)" }}>{topicObj.unitTitle}</small>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* History */}
          <div className="panel">
            <div className="panel-heading">
              <div>
                <h3>Revision History</h3>
                <p>Reopen any past session or track your recall streak.</p>
              </div>
            </div>

            {revisions.length === 0 ? (
              <EmptyState icon={History} title="No revision history yet" description="Start your first smart revision session above!" />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {revisions.map((rev) => (
                  <div
                    key={rev._id}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 12,
                      padding: "13px 16px",
                      borderRadius: 12,
                      border: "1px solid var(--border)",
                      background: "#FCFBFE",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 14 }}>{rev.subject?.name || "Subject"}</strong>
                      <small style={{ display: "block", fontSize: 11.5, color: "var(--text-subtle)", marginTop: 2 }}>
                        {formatDate(rev.createdAt)} · {rev.reviewedCount}/{rev.totalTopics} topics reviewed
                      </small>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className={`badge ${rev.status === "Completed" ? "badge-completed" : "badge-progress"}`}>
                        {rev.status}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setActiveRevision(rev);
                          setCardIndex(0);
                        }}
                      >
                        Open
                      </button>
                      <button
                        type="button"
                        className="action-icon-btn danger"
                        onClick={() => handleDeleteRevision(rev._id)}
                        aria-label="Delete session"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      ) : (
        /* QUIZ TAB */
        <div>
          <div className="toolbar" style={{ justifyContent: "space-between" }}>
            <select
              className="toolbar-select"
              value={quizSubject}
              onChange={(e) => {
                setQuizSubject(e.target.value);
                handleResetQuiz();
              }}
            >
              <option value="All">All Subjects</option>
              {subjects.map((sub) => (
                <option key={sub._id} value={sub._id}>{sub.name}</option>
              ))}
            </select>

            {quizResult && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleResetQuiz}>
                Retake Quiz
              </button>
            )}
          </div>

          {quizResult && (
            <div className="welcome-banner" style={{ marginBottom: 20 }}>
              <div>
                <p className="eyebrow">QUIZ COMPLETED</p>
                <h1>
                  Your Score: {quizResult.score} / {quizResult.total} ({quizResult.percentage}%)
                </h1>
                <p className="welcome-sub">
                  {quizResult.percentage >= 80
                    ? "Outstanding work! You really know this material."
                    : quizResult.percentage >= 50
                    ? "Good effort! Review the highlighted answers below."
                    : "Keep revising! Every practice round builds stronger memory."}
                </p>
              </div>
              <div className="welcome-art" aria-hidden="true">🏆</div>
            </div>
          )}

          {questions.length === 0 ? (
            <div className="panel">
              <EmptyState
                icon={HelpCircle}
                title="No quiz questions yet"
                description="Create your own multiple-choice questions to practice any subject."
                action={
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => setQModalOpen(true)}>
                    <Plus size={16} /> Create First Question
                  </button>
                }
              />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {questions.map((q, qIdx) => {
                const resItem = quizResult?.results?.find((r) => String(r.questionId) === String(q._id));
                const picked = selectedAnswers[q._id];

                return (
                  <div className="panel" key={q._id}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10, marginBottom: 14 }}>
                      <div>
                        <div style={{ display: "flex", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
                          <span className="badge badge-purple">Q{qIdx + 1}</span>
                          {q.subject && <span className="badge badge-neutral">{q.subject.name}</span>}
                          <span className={`badge badge-${q.difficulty === "Hard" ? "high" : q.difficulty === "Easy" ? "low" : "medium"}`}>
                            {q.difficulty}
                          </span>
                        </div>
                        <h3 style={{ fontSize: 16.5, fontWeight: 700, lineHeight: 1.45 }}>{q.question}</h3>
                      </div>

                      <button type="button" className="action-icon-btn danger" onClick={() => handleDeleteQuestion(q._id)} aria-label="Delete question">
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 10 }}>
                      {q.options.map((opt, optIdx) => {
                        let cls = "quiz-option";
                        if (resItem) {
                          if (optIdx === resItem.correctAnswer) cls += " correct";
                          else if (optIdx === resItem.selectedOption && !resItem.isCorrect) cls += " wrong";
                        } else if (picked === optIdx) {
                          cls += " selected";
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            className={cls}
                            onClick={() => handleSelectOption(q._id, optIdx)}
                          >
                            <span className="option-letter">{OPTION_LETTERS[optIdx]}</span>
                            <span>{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {resItem && q.explanation && (
                      <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 10, background: "#FAF7FF", fontSize: 12.5, color: "var(--text-muted)" }}>
                        <strong>Explanation:</strong> {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {!quizResult && (
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button type="button" className="btn btn-primary" onClick={handleSubmitQuiz} disabled={submittingQuiz}>
                    {submittingQuiz ? "Grading..." : "Submit Quiz & View Score"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add Quiz Question Modal */}
      <Modal isOpen={qModalOpen} onClose={() => setQModalOpen(false)} title="Create MCQ Question" maxWidth={560}>
        <form onSubmit={handleCreateQuestion}>
          <div className="form-row">
            <div className="form-group">
              <label>Subject (optional)</label>
              <select className="form-control" value={qForm.subject} onChange={(e) => setQForm((p) => ({ ...p, subject: e.target.value }))}>
                <option value="">General</option>
                {subjects.map((sub) => (
                  <option key={sub._id} value={sub._id}>{sub.name}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select className="form-control" value={qForm.difficulty} onChange={(e) => setQForm((p) => ({ ...p, difficulty: e.target.value }))}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Question *</label>
            <textarea
              className="form-control"
              rows={2}
              placeholder="Write your multiple-choice question..."
              value={qForm.question}
              onChange={(e) => setQForm((p) => ({ ...p, question: e.target.value }))}
            />
          </div>

          {qForm.options.map((opt, idx) => (
            <div className="form-group" key={idx}>
              <label>Option {OPTION_LETTERS[idx]} *</label>
              <input
                className="form-control"
                placeholder={`Answer option ${OPTION_LETTERS[idx]}`}
                value={opt}
                onChange={(e) => {
                  const next = [...qForm.options];
                  next[idx] = e.target.value;
                  setQForm((p) => ({ ...p, options: next }));
                }}
              />
            </div>
          ))}

          <div className="form-group">
            <label>Correct Answer</label>
            <select
              className="form-control"
              value={qForm.correctAnswer}
              onChange={(e) => setQForm((p) => ({ ...p, correctAnswer: Number(e.target.value) }))}
            >
              {OPTION_LETTERS.map((letter, idx) => (
                <option key={letter} value={idx}>Option {letter}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Explanation (optional)</label>
            <input
              className="form-control"
              placeholder="Shown after submitting the quiz..."
              value={qForm.explanation}
              onChange={(e) => setQForm((p) => ({ ...p, explanation: e.target.value }))}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setQModalOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={savingQ}>
              {savingQ ? "Adding..." : "Save Question"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SmartRevision;
