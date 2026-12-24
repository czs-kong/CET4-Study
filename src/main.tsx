"use client";

import { createRoot } from "react-dom/client";
import "./reset.css";
import { useEffect, useState, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowsClockwise,
  Check,
  CheckCircle,
  CaretRight,
  ChartBar,
  Clock,
  Fire,
  Flag,
  Info,
  Lightning,
  PencilSimple,
  Play,
  Quotes,
  Sparkle,
  Target,
  X,
} from "@phosphor-icons/react/dist/ssr";

import Nav from "./nav";
import { bank, type Section, type Question } from "./bank";
import {
  analyze,
  accuracy,
  labels,
  keywords,
  localDay,
  sections,
  value,
} from "./learning";
import { useLearning } from "./use-learning";
import Practice from "./practice";
import "./cet.css";

const quotes = [
  [
    "A little progress each day adds up to big results.",
    "每天进步一点，日积月累便有收获。",
    "add up to",
    "累积成，合计达",
  ],
  [
    "Reading gives us a chance to see through other eyes.",
    "阅读让我们有机会从别人的视角看世界。",
    "a chance to",
    "做某事的机会",
  ],
  [
    "There is more than one way to express an idea.",
    "同一个想法可以有多种表达方式。",
    "more than one",
    "不止一个",
  ],
  [
    "A good question can change the way we think.",
    "好问题能改变我们的思考方式。",
    "the way we think",
    "我们的思维方式",
  ],
  [
    "A short break can help you regain focus.",
    "短暂的休息能帮助你重新集中注意力。",
    "regain focus",
    "重新集中注意力",
  ],
  [
    "We learn by putting new ideas into practice.",
    "我们在实践新想法的过程中学习。",
    "put ... into practice",
    "把……付诸实践",
  ],
  [
    "Simple words can carry powerful messages.",
    "简单的词语也能传递有力的信息。",
    "carry a message",
    "传达信息",
  ],
];
function Sentence({ day }: { day: number }) {
  const [offset, change] = useState(0);
  const [en, zh, term, hint] = quotes[(day + offset) % quotes.length];
  return (
    <aside className="surface phrase">
      <div className="line">
        <h2>每日一句</h2>
        <button className="text-btn" onClick={() => change((n) => n + 1)}>
          <ArrowsClockwise size={17} />
          换一句
        </button>
      </div>
      <Quotes className="quote-art" size={80} weight="fill" />
      <strong lang="en">{en}</strong>
      <p>{zh}</p>
      <details>
        <summary>
          重点表达 <CaretRight weight="bold" />
        </summary>
        <b>{term}</b>　{hint}
      </details>
    </aside>
  );
}
function Topic({ section }: { section: Section }) {
  return (
    <span className={"topic-art " + section}>
      <img alt="" src={"./cet-" + section + ".svg"} width={66} height={66} />
    </span>
  );
}
type Tab = "/" | "/#training" | "/#review" | "/#report";
const tabNames: Record<Tab, string> = {
  "/": "学习首页",
  "/#training": "专项训练",
  "/#review": "错题本",
  "/#report": "学习报告",
};
function Panel() {
  const [tab, switchTab] = useState<Tab>("/");
  const [queue, practice] = useState<string[]>([]);
  const [filter, select] = useState<Section | "all">("all");
  const [now, tick] = useState(0);
  const preferences = useRef<HTMLDialogElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const [edit, editing] = useState(false);
  const {
    attempts,
    profile,
    saveProfile,
    volatile,
    record,
    goal,
    saveGoal,
  } = useLearning();
  useEffect(() => {
    function navigate() {
      const path = ("/" + location.hash) as Tab;
      settings.current?.close();
      practice([]);
      switchTab(path in tabNames ? path : "/");
      select("all");
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    navigate();
    tick(Date.now());
    const timer = setInterval(() => tick(Date.now()), 60000);
    window.addEventListener("hashchange", navigate);
    return () => {
      clearInterval(timer);
      window.removeEventListener("hashchange", navigate);
    };
  }, []);
  const date = new Date(now);
  const {
    groups,
    latest,
    errors,
    streak,
    today,
    title,
    reason,
    action,
    picks,
    days,
    focus,
  } = analyze(attempts, profile, now);
  const goalPct = Math.min(1, today.length / goal);
  const start = (qs: Question[]) => practice(qs.map((q) => q.id));
  const metrics = accuracy(today);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() - ((date.getDay() + 6) % 7) + i);
    return {
      active: days.has(day.toDateString()),
      today: day.toDateString() === date.toDateString(),
      num: day.getDate(),
      week: "一二三四五六日"[i],
    };
  });
  const params = () => {
    editing(true);
    settings.current?.showModal();
  };
  const why = () => {
    editing(false);
    settings.current?.showModal();
  };
  const startButton = (
    <button className="cta" onClick={() => start(picks)}>
      {action}
      <ArrowRight size={18} weight="bold" />
    </button>
  );
  const review = tab === "/#review";
  const questions = (review ? errors : bank).filter(
    (q) => filter === "all" || filter === q.section,
  );
  const done = today.length >= goal;
  const sectionCards = (
    <div className="topic-grid">
      {groups.map(({ id, done, questions, wrong }) => (
        <button
          key={id}
          onClick={() =>
            start(
              questions
                .slice()
                .sort(
                  (a, b) =>
                    Number(latest.get(b.id)?.correct === false) -
                    Number(latest.get(a.id)?.correct === false),
                ),
            )
          }
          className="surface topic-card"
        >
          <Topic section={id} />
          <ArrowUpRight className="open-topic" size={20} />
          <strong>{labels[id]}</strong>
          <div className="line">
            <span>
              {wrong
                ? wrong + " 题待复习"
                : done === questions.length
                  ? "已全部练习"
                  : done
                    ? "继续练习"
                    : "未开始"}
            </span>
            <span className="nums">
              {done}/{questions.length}
            </span>
          </div>
          <progress
            value={done}
            max={questions.length}
            aria-label={labels[id] + "已练题数"}
          />
        </button>
      ))}
    </div>
  );
  const head = (
    <div className="line page-heading">
      <h1>{tabNames[tab]}</h1>
      {review ? (
        errors.length > 0 && (
          <button className="cta" onClick={() => start(errors)}>
            重练全部错题 <ArrowRight />
          </button>
        )
      ) : tab === "/#report" ? (
        <a className="text-btn" href="#review">
          查看错题 <CaretRight />
        </a>
      ) : null}
    </div>
  );
  return (
    <div className="study">
      <Nav onProfile={() => preferences.current?.showModal()} active={tab} count={errors.length} />
      <main className="study-wrap" id="study-main">
        {volatile && (
          <div className="sync-note" role="alert">
            浏览器无法保存本机数据，请检查存储权限。
          </div>
        )}
        {tab === "/" ? (
          <>
            <section className="overview">
              <div className="blue-hero">
                <img src="./mentor.svg" className="mentor" alt="" />
                <div className="hero-copy">
                  <div className="kicker">
                    <Sparkle size={17} weight="fill" />
                    智能推荐 <i /> CET-4
                  </div>
                  <h1>{title}</h1>
                  <p>{reason}</p>
                  <div className="hero-actions">
                    {startButton}
                    <button onClick={why}>
                      <Info size={17} />
                      推荐依据
                    </button>
                  </div>
                </div>
              </div>
              <aside className="surface progress-box">
                <div className="line">
                  <h2>今日学习</h2>
                  <button
                    className="text-btn"
                    onClick={params}
                    title="设置每日目标题数"
                  >
                    <PencilSimple size={15} />
                    调整目标
                  </button>
                </div>
                <div className="study-stats">
                  <div
                    className="study-ring"
                    aria-label={
                      "今日已答 " + today.length + " 题，目标 " + goal + " 题"
                    }
                  >
                    <svg viewBox="0 0 100 100" aria-hidden="true">
                      <circle cx="50" cy="50" r="44" stroke="#ebf1fa" />
                      <circle
                        cx="50"
                        cy="50"
                        r="44"
                        stroke={done ? "#049c84" : "#2467f5"}
                        pathLength="100"
                        opacity={goalPct ? 1 : 0}
                        strokeDasharray={goalPct * 100 + " 100"}
                      />
                    </svg>
                    <div>
                      <span>
                        <b>{today.length}</b> / {goal}
                      </span>
                      <small>{done ? "目标达成" : "已练题数"}</small>
                    </div>
                  </div>
                  <div className="mini-data">
                    <p>
                      <Target weight="duotone" />
                      正确率 <strong>{metrics}</strong>
                    </p>
                    <p>
                      <Fire weight="fill" />
                      连续学习{" "}
                      <strong>
                        {streak}
                        <small> 天</small>
                      </strong>
                    </p>
                  </div>
                </div>
                <div className="week" aria-label="本周学习记录">
                  {now > 0 &&
                    week.map((w) => (
                      <div
                        key={w.week}
                        className={
                          (w.today ? "today " : "") +
                          (w.active ? "studied" : "")
                        }
                        title={w.num + " 日" + (w.active ? "已学习" : "")}
                      >
                        <span>{w.week}</span>
                        <b>
                          {w.active ? (
                            <Check weight="bold" size={14} />
                          ) : w.today ? (
                            "今"
                          ) : (
                            w.num
                          )}
                        </b>
                      </div>
                    ))}
                </div>
              </aside>
            </section>
            <section className="training">
              <div className="line section-title">
                <h2>专项训练</h2>
                <a href="#training" className="text-btn">
                  全部题目 <CaretRight weight="bold" />
                </a>
              </div>
              {sectionCards}
            </section>
            <div className="lower">
              <section className="surface suggested">
                <div className="line">
                  <h2>推荐练习</h2>
                  <span className="next-count">
                    <Lightning weight="fill" size={15} />
                    本组 {picks.length} 题
                  </span>
                </div>
                {picks.map((q) => (
                  <button
                    className="task"
                    onClick={() => start([q])}
                    key={q.id}
                  >
                    <Topic section={q.section} />
                    <span>
                      <b>{q.title}</b>
                      <small>
                        {labels[q.section]}　·　
                        {"answer" in q ? "单选题" : "自评题"}
                      </small>
                    </span>
                    <em
                      className={
                        latest.get(q.id)?.correct === false ? "mistake" : ""
                      }
                    >
                      {latest.get(q.id)?.correct === false
                        ? "错题回顾"
                        : latest.has(q.id)
                          ? "温习"
                          : "未练"}
                    </em>
                    <Play weight="fill" />
                  </button>
                ))}
              </section>
              <Sentence day={now ? date.getDay() : 0} />
            </div>
          </>
        ) : tab === "/#report" ? (
          <>
            {head}
            <div className="surface report-insight">
              <Sparkle weight="fill" size={24} />
              <div>
                <h2>{attempts.length ? title : "还没有练习记录"}</h2>
                <p>{reason}</p>
              </div>
              {startButton}
            </div>
            <section className="surface report-panel">
              <div className="line">
                <h2>学习概览</h2>
                <span>全部记录</span>
              </div>
              <div className="numbers">
                {[
                  ["累计作答", attempts.length + " 题"],
                  ["累计学习", days.size + " 天"],
                  ["客观题正确率", accuracy(attempts)],
                  ["待复习", errors.length + " 题"],
                ].map(([k, v]) => (
                  <div key={k}>
                    {k}
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
              <h2>专项表现</h2>
              {groups.map((g) => (
                <button
                  key={g.id}
                  className="report-row"
                  onClick={() => start(g.questions)}
                >
                  <Topic section={g.id} />
                  <b>{labels[g.id]}</b>
                  <div>
                    <progress
                      aria-label={labels[g.id] + "覆盖"}
                      max={g.questions.length}
                      value={g.done}
                    />
                    <small>
                      已练 {g.done} / {g.questions.length} 题
                    </small>
                  </div>
                  <span>
                    {g.id === "writing" || g.id === "translation"
                      ? "自评 " + g.records.length + " 次"
                      : accuracy(g.records)}
                    <small>
                      {g.id === "writing" || g.id === "translation"
                        ? "不计正确率"
                        : "作答 " + g.records.length + " 次"}
                    </small>
                  </span>
                  <CaretRight />
                </button>
              ))}
            </section>
            <section className="surface report-panel">
              <div className="line">
                <h2>最近作答</h2>
                <Clock size={20} />
              </div>
              {attempts.length ? (
                attempts
                  .slice(-10)
                  .reverse()
                  .map((a) => (
                    <div className="recent" key={a.id}>
                      <span>
                        {bank.find((q) => q.id === a.questionId)?.title}
                      </span>
                      <time>
                        {new Date(a.at).toLocaleString("zh-CN", {
                          month: "numeric",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </time>
                      <em className={a.correct === false ? "mistake" : ""}>
                        {a.correct === null
                          ? "自评"
                          : a.correct
                            ? "正确"
                            : "错误"}
                      </em>
                    </div>
                  ))
              ) : (
                <p>完成练习后，这里会列出最近 10 次作答。</p>
              )}
            </section>
          </>
        ) : (
          <>
            {head}
            {review && !errors.length ? (
              <div className="surface all-clear">
                <CheckCircle weight="duotone" size={64} />
                <h2>
                  {attempts.some((a) => a.correct === false)
                    ? "错题已全部订正"
                    : "暂无待复习的错题"}
                </h2>
                <p>客观题答错后自动收录，重新答对即可移出。</p>
                {startButton}
              </div>
            ) : (
              <>
                <div className="filters">
                  {(["all", ...sections] as const)
                    .filter(
                      (id) =>
                        !review ||
                        id === "all" ||
                        ["vocab", "reading", "listening"].includes(id),
                    )
                    .map((id) => (
                      <button
                        key={id}
                        aria-pressed={filter === id}
                        onClick={() => select(id)}
                      >
                        {id === "all" ? "全部" : keywords[id]}
                      </button>
                    ))}
                </div>
                <section className="surface question-list">
                  <div className="line">
                    <h2>
                      {review ? "待订正" : "题目列表"}{" "}
                      <small>{questions.length} 题</small>
                    </h2>
                    {questions.length > 0 && (
                      <button className="cta" onClick={() => start(questions)}>
                        按序练习 <ArrowRight weight="bold" />
                      </button>
                    )}
                  </div>
                  {!questions.length && <p>本专项没有待订正的题目。</p>}
                  {questions.map((q) => {
                    const a = latest.get(q.id);
                    return (
                      <button
                        key={q.id}
                        className="task"
                        onClick={() => start([q])}
                      >
                        <Topic section={q.section} />
                        <span>
                          <b>{q.title}</b>
                          <small>
                            {labels[q.section]}　·　
                            {"answer" in q ? "单选题" : "自评题"}
                          </small>
                        </span>
                        <em className={a?.correct === false ? "mistake" : ""}>
                          {!a
                            ? "未练"
                            : a.correct === false
                              ? "待订正"
                              : a.correct === null
                                ? "已自评"
                                : "已答对"}
                        </em>
                        <CaretRight />
                      </button>
                    );
                  })}
                </section>
              </>
            )}
          </>
        )}
        <div className="sync-status">
          练习记录保存在当前浏览器
        </div>
      </main>
      <dialog
        className="study-dialog"
        ref={settings}
        aria-labelledby="modal-title"
      >
        <div className="line">
          <h2 id="modal-title">{edit ? "每日练习目标" : "推荐依据"}</h2>
          <button aria-label="关闭" onClick={() => settings.current?.close()}>
            <X size={21} />
          </button>
        </div>
        {edit ? (
          <>
            <p>按每日作答次数统计，包含重练和自评。目标保存在本机。</p>
            <div className="goal-grid">
              {[3, 5, 10, 15, 20].map((n) => (
                <button
                  key={n}
                  aria-pressed={goal === n}
                  onClick={() => {
                    saveGoal(n);
                    settings.current?.close();
                  }}
                >
                  {n} 题
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p>{reason}</p>
            <div className="source">
              <ChartBar />
              <span>
                <b>作答表现</b>累计作答 {attempts.length} 次，{errors.length}{" "}
                道错题待复习。优先处理错题最多的专项。
              </span>
            </div>
            <div className="source">
              <Flag />
              <span>
                <b>备考画像</b>
                {focus
                  ? "你选择了" +
                    keywords[focus] +
                    "，错题数相同时优先练这一项。"
                  : "完成四级自评后，可以按薄弱项推荐。"}
                {value(profile, "learning_goal") &&
                  " " + value(profile, "learning_goal") + "。"}
              </span>
            </div>
            {value(profile, "time_availability") === "20 分钟" && (
              <div className="source">
                <Clock />
                <span>
                  <b>时间安排</b>按每天 20 分钟的偏好，初测后每组最多推荐 2 题。
                </span>
              </div>
            )}
            <button className="text-btn" onClick={() => {settings.current?.close();preferences.current?.showModal()}}>调整备考画像 <ArrowRight /></button>
          </>
        )}
      </dialog>
      <dialog className="study-dialog" ref={preferences} aria-labelledby="pref-title">
        <div className="line"><h2 id="pref-title">备考画像</h2>
          <button aria-label="关闭画像" onClick={()=>preferences.current?.close()}><X size={21}/></button>
        </div>
        {[
          ["learning_goal","目标分数",["争取达到 425 分","目标 500 分","冲刺 550 分以上"]],
          ["weak_points","优先练习",["听力","阅读","词汇","写作","翻译"]],
          ["time_availability","每日学习时间",["20 分钟","45 分钟","1 小时以上"]]
        ].map(([key,label,options])=>(
          <label className="pref-field" key={String(key)}>{String(label)}
            <select value={value(profile,String(key))} onChange={e=>saveProfile({...profile,[String(key)]:e.target.value})}>
              <option value="">暂不设置</option>
              {(options as string[]).map(x=><option key={x}>{x}</option>)}
            </select>
          </label>))}
        <button className="cta pref-done" onClick={()=>preferences.current?.close()}>完成</button>
      </dialog>
      {queue.length > 0 && (
        <Practice
          ids={queue}
          onClose={() => {
            practice([]);
            tick(Date.now());
          }}
          onAnswer={record}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Panel />);
