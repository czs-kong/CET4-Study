'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, CheckCircle, Pause, SpeakerHigh, X } from '@phosphor-icons/react/dist/ssr';
import { bank, type Question } from './bank';
import { labels } from './learning';
import './practice.css';

type Props = {
  ids: string[];
  onClose: () => void;
  onAnswer: (id: string, correct: boolean | null) => void;
};

function AudioPrompt({ text, reveal }: { text: string; reveal: boolean }) {
  const [status, setStatus] = useState<'idle' | 'playing' | 'failed'>('idle');
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const timeout = useRef<number>();

  function stop() {
    clearTimeout(timeout.current);
    if (current.current) {
      current.current = null;
      window.speechSynthesis?.cancel();
    }
  }
  useEffect(() => stop, []);
  function listen() {
    if (current.current) {
      stop();
      setStatus('idle');
      return;
    }
    try {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = 'en-US';
      speech.rate = 0.94;
      current.current = speech;
      setStatus('playing');
      const finish = (failed: boolean) => {
        if (current.current !== speech) return;
        stop();
        setStatus(failed ? 'failed' : 'idle');
      }
      speech.onend = () => finish(false);
      speech.onerror = () => finish(true);
      speech.onstart = () => {
        clearTimeout(timeout.current);
        timeout.current = window.setTimeout(() => finish(true), 60000);
      };
      timeout.current = window.setTimeout(() => finish(true), 6000);
      window.speechSynthesis.speak(speech);
    } catch {
      stop();
      setStatus('failed');
    }
  }

  return <div className="cp-audio">
    <button onClick={listen}>{status === 'playing' ? <><Pause />停止播放</> : <><SpeakerHigh />播放听力</>}</button>
    {status === 'failed' && <span role="alert">设备暂时无法朗读，已展开原文。</span>}
    <details open={reveal || status === 'failed'}>
      <summary>听力原文</summary>
      <p lang="en">{text}</p>
    </details>
  </div>;
}

function CompositionReview({ item, text, count }: { item: Extract<Question, {sample: string}>; text: string; count: number }) {
  const missed = item.concepts.filter(([, pattern]) => !pattern.test(text)).map(([topic]) => topic);
  const isEssay = item.section === 'writing';
  return <>
    <strong>自评提示 · {count} 词</strong>
    {isEssay && <p>{count < 50 ? '还差 ' + (50 - count) + ' 词，试着加一个具体细节。' : count > 80 ? '超出 ' + (count - 80) + ' 词，检查是否有重复表达。' : '已达到本段的篇幅要求。'}</p>}
    <p>{missed.length ? '未匹配到「' + missed.join('、') + '」相关词，检查是否用其他表达覆盖了这些要点。' : '已匹配到各项关键词，请继续核对句意与搭配。'}</p>
    <h4>{isEssay ? '参考段落' : '参考译文'}</h4>
    <p lang="en">{item.sample}</p>
    <p>{item.explanation}</p>
  </>;
}

function Exercise({ item, last, answer, next }: {
  item: Question;
  last: boolean;
  answer: (value: boolean | null) => void;
  next: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [selected, setSelected] = useState<number>();
  const submitted = useRef(false);
  const review = useRef<HTMLDivElement>(null);
  const count = draft.match(/[a-z]+(?:[-'’][a-z]+)*/gi)?.length ?? 0;
  const done = selected !== undefined;
  useEffect(() => {
    if (done) review.current?.focus();
  }, [done]);

  function submit(index: number) {
    if (submitted.current) return;
    submitted.current = true;
    setSelected(index);
    answer('options' in item ? index === item.answer : null);
  }

  return <>
    <div className="cp-body">
      <h2 id="cp-title">{item.title}</h2>
      {'audio' in item && item.audio && <AudioPrompt text={item.audio} reveal={done} />}
      {'passage' in item && item.passage && <p className="cp-passage" lang="en">{item.passage}</p>}
      <p className="cp-prompt" lang={item.section === 'translation' ? 'zh' : 'en'}>{item.prompt}</p>
      {'options' in item ?
        <div className="cp-answers">
          {item.options.map((option, i) => {
            const state = !done ? '' : i === item.answer ? 'yes' : i === selected ? 'no' : '';
            return <button key={option} disabled={done} data-result={state} onClick={() => submit(i)}>
              <b>{'ABCD'[i]}</b><span lang="en">{option}</span>
              {state === 'yes' ? <Check weight="bold" /> : state === 'no' ? <X weight="bold" /> : null}
            </button>;
          })}
        </div> :
        <>
          <textarea aria-label="英文作答" placeholder="在这里输入英文…" readOnly={done}
            value={draft} onChange={e => setDraft(e.target.value)} />
          <div className="cp-count">{count} 词</div>
        </>
      }
      {done && <div className="cp-review" ref={review} tabIndex={-1}>
        {'options' in item ? <>
          <strong>{selected === item.answer ? '回答正确' : '你选择了 ' + 'ABCD'[selected]} · 正确答案 {'ABCD'[item.answer]}</strong>
          <p>{item.explanation}</p>
        </> : <CompositionReview item={item} text={draft} count={count} />}
      </div>}
    </div>
    <footer>
      {done ? <button className="cp-primary" onClick={next}>{last ? '查看结果' : '下一题'}<ArrowRight /></button> :
        'options' in item ? <span>选择答案后查看解析</span> :
          <button className="cp-primary" disabled={!count} onClick={() => submit(-1)}>提交自评<ArrowRight /></button>}
    </footer>
  </>;
}

export default function Practice({ ids, onAnswer, onClose }: Props) {
  // Keep the session order stable while recommendations change after each answer.
  const [queue, setQueue] = useState(() => ids.map(id => bank.find(q => q.id === id)).filter((q): q is Question => !!q));
  const dialog = useRef<HTMLDialogElement>(null);
  const [position, setPosition] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>([]);
  const item = queue[position];
  const mistakes = queue.filter((_, i) => results[i] === false);
  function redo() {
    setQueue(mistakes);
    setResults([]);
    setPosition(0);
  }
  const graded = results.filter(v => v !== null).length;

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    dialog.current?.focus();
  }, [position]);

  return <dialog ref={dialog} className="cet-practice" aria-labelledby="cp-title" onCancel={onClose}>
    <header>
      <span>CET-4</span>{item ? labels[item.section] : '练习结果'}
      {item && <small>{position + 1} / {queue.length}</small>}
      <button aria-label="关闭" onClick={onClose}><X size={19} /></button>
    </header>
    <div className="cp-track"><div style={{ width: results.length / (queue.length || 1) * 100 + '%' }} /></div>
    {item ? <Exercise key={position} item={item} last={position === queue.length - 1}
      answer={value => { setResults(old => [...old, value]); onAnswer(item.id, value); }}
      next={() => setPosition(position + 1)} /> :
      <div className="cp-summary">
        <CheckCircle size={56} weight="duotone" />
        <h2 id="cp-title">{results.length ? '已完成 ' + results.length + ' 道练习' : '暂无可练习的题目'}</h2>
        {!!graded && <p>客观题答对 {results.filter(Boolean).length} / {graded} 题</p>}
        {results.length > graded && <p>已自评 {results.length - graded} 题，不计入正确率</p>}
        {mistakes.length > 0 && <>
          <p>建议复习：{mistakes.map(q=>q.title.split(' · ').pop()).join('、')}</p>
          <button className="cp-primary" onClick={redo}>重练本组错题</button>
        </>}
        <button className={mistakes.length ? 'cp-back' : 'cp-primary'} onClick={onClose}>返回</button>
      </div>}
  </dialog>;
}
