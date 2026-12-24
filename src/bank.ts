export type Section = 'vocab' | 'listening' | 'reading' | 'writing' | 'translation';

type Choice = {
  section: 'vocab' | 'listening' | 'reading';
  options: string[];
  answer: number;
  audio?: string;
  passage?: string;
};
type Composition = {
  section: 'writing' | 'translation';
  sample: string;
  concepts: [string, RegExp][];
};

export type Question = {
  id: string;
  title: string;
  prompt: string;
  explanation: string;
} & (Choice | Composition);

export const bank: Question[] = [
  {
    id: 'vocab-1', section: 'vocab', title: '近义辨析 · 减少与替换',
    prompt: 'By asking students to bring their own cups, the café hopes to ___ the amount of plastic waste it produces.',
    options: ['release', 'reduce', 'replace', 'recover'], answer: 1,
    explanation: '自带杯子的目的是减少塑料垃圾。reduce the amount of 表示“减少……的数量”。release 是释放，replace 是替换，recover 是恢复或回收。',
  },
  {
    id: 'vocab-2', section: 'vocab', title: '固定搭配 · 适应环境',
    prompt: 'It took the exchange students a few weeks to adapt ___ the local climate.',
    options: ['for', 'with', 'by', 'to'], answer: 3,
    explanation: 'adapt to 表示“适应”，这里的 to 是介词，后接名词或动名词。对比 adapt a novel for the screen，意为“将小说改编成电影”。',
  },
  {
    id: 'vocab-3', section: 'vocab', title: '词性判断 · 研究结果',
    prompt: 'The results of the two experiments were remarkably ___, despite differences in the equipment used.',
    options: ['consistent', 'consistently', 'consistency', 'consist'], answer: 0,
    explanation: 'were 是系动词，remarkably 是副词，空格需要形容词作表语。consistent 表示“一致的”。尽管设备不同，两次结果却非常一致。',
  },
  {
    id: 'vocab-4', section: 'vocab', title: '逻辑连接 · 让步关系',
    prompt: '___ the high cost of rent, Mia decided to live near campus so she could walk to class.',
    options: ['Although', 'Since', 'Despite', 'Unless'], answer: 2,
    explanation: '房租高与仍然住在学校附近形成让步关系。空格后是名词短语，应用介词 despite。若用 although，需要改成 Although the rent was high。',
  },
  {
    id: 'listening-1', section: 'listening', title: '校园通知 · 时间推算',
    audio: 'The guest lecture was due to start at two this afternoon. However, the speaker’s train was delayed. We will begin an hour and a half later than planned. The room will open at three.',
    prompt: 'When will the lecture begin?',
    options: ['At 2:00 p.m.', 'At 3:00 p.m.', 'At 3:30 p.m.', 'At 4:00 p.m.'], answer: 2,
    explanation: 'However 引出时间变动。原定下午两点，推迟一个半小时，讲座三点半开始。三点是开放教室的时间。',
  },
  {
    id: 'listening-2', section: 'listening', title: '新闻短讯 · 原因定位',
    audio: 'After two months of testing, the city will keep its night bus service. Passenger numbers were lower than expected at first, but they doubled when a hospital changed its shift times. Many nurses now use the bus to get home.',
    prompt: 'Why did the number of passengers increase?',
    options: ['A hospital changed its working hours.', 'The fares were cut in half.', 'A new hospital opened.', 'The city added more stops.'], answer: 0,
    explanation: 'doubled 指客流量翻倍。when 之后说明医院调整了轮班时间，changed its working hours 是 changed its shift times 的同义改写。',
  },
  {
    id: 'listening-3', section: 'listening', title: '图书馆留言 · 行动建议',
    audio: 'This is a message from the university library. Your book has arrived. Our main desk is closed for repairs this week, so please collect it from the room beside the east entrance. Remember to bring your student card.',
    prompt: 'What should the student do?',
    options: ['Renew a library card.', 'Return a book by Friday.', 'Wait until repairs are finished.', 'Pick up a book near the east entrance.'], answer: 3,
    explanation: 'so please collect it 是行动提示。collect 与 pick up 同义，主服务台维修期间仍可在东门旁的房间取书。',
  },
  {
    id: 'listening-4', section: 'listening', title: '实习分享 · 态度变化',
    audio: 'When I heard that all interns had to give a short talk, I nearly turned down the offer. But after a few practice sessions with my team, I was actually looking forward to speaking in front of the whole department.',
    prompt: 'How did the speaker feel after practising?',
    options: ['Disappointed with the team.', 'Eager to give the talk.', 'Unwilling to accept the offer.', 'Worried about the schedule.'], answer: 1,
    explanation: 'nearly turned down 描述最初的犹豫。But 之后的 looking forward to 表示期待，题目问的是练习后的心情。',
  },
  {
    id: 'reading-1', section: 'reading', title: '学习方法 · 主旨归纳',
    passage: 'In one class, half the students read an article twice. The others read it once, closed the book and wrote down the main ideas from memory. The first group felt more confident immediately afterwards. A week later, however, the second group could explain more of the article without looking at it.',
    prompt: 'What is the main finding of the classroom activity?',
    options: ['Confident students read faster.', 'Recalling ideas helped students remember them longer.', 'Writing an article took less time than reading it.', 'Reading twice always improved test scores.'], answer: 1,
    explanation: 'however 后的延迟测试是关键。第一组即时信心更强，第二组一周后却能复述更多内容，说明主动回忆有助于长期记忆。',
  },
  {
    id: 'reading-2', section: 'reading', title: '城市交通 · 细节定位',
    passage: 'When the council introduced bike sharing, it placed most bikes near offices. They were popular in the evening but hard to find in the morning. Instead of buying more bikes, the council hired a small team to move some of them back to residential areas overnight. Morning rides soon increased.',
    prompt: 'How did the council encourage more morning rides?',
    options: ['It built new cycle paths.', 'It offered free rides to office workers.', 'It bought additional bikes.', 'It moved bikes closer to people’s homes at night.'], answer: 3,
    explanation: 'Instead of 排除增购车辆。residential areas 即居民区，对应 people’s homes，overnight 对应 at night。',
  },
  {
    id: 'reading-3', section: 'reading', title: '环境保护 · 语境猜词',
    passage: 'A supermarket used to throw away fruit with small marks on its skin. It now sells this fruit at a lower price. The new policy has curbed food waste: the shop sends only two boxes of fruit to the bin each week, compared with eight before.',
    prompt: 'What does “curbed” most nearly mean?',
    options: ['Reduced.', 'Measured.', 'Hidden.', 'Caused.'], answer: 0,
    explanation: '冒号后给出解释。每周丢弃的水果从八箱降至两箱，说明浪费减少了。curb 作动词表示“抑制、控制”。',
  },
  {
    id: 'reading-4', section: 'reading', title: '远程协作 · 推理判断',
    passage: 'During a month of remote work, a design team replaced its daily meetings with written updates. The updates saved time, but new employees sometimes waited hours for an answer to a simple question. The team kept the updates and introduced a short daily session where anyone could ask for help.',
    prompt: 'What can be inferred about the team’s final arrangement?',
    options: ['It required longer meetings than before.', 'It was intended to discourage questions.', 'It combined efficient reporting with timely support.', 'It ended the use of written reports.'], answer: 2,
    explanation: 'kept the updates 保留了节省时间的方式，新增答疑时段则回应了新员工的需要。综合两点即可判断团队兼顾了效率和支持。',
  },
  {
    id: 'writing-1', section: 'writing', title: '观点段 · 课外阅读',
    prompt: 'In 50–80 words, explain one benefit of reading for pleasure. Give a specific example from everyday life.',
    sample: 'Reading for pleasure can help students leave their worries behind for a while. For example, when I feel nervous before an exam, I read a few pages of a travel story. Imagining a quiet village or a distant mountain helps me relax. I can then return to my notes with a clearer mind.',
    concepts: [['阅读', /read|book|novel|stor(?:y|ies)/i], ['举例', /example|instance|such as|when I|last week/i]],
    explanation: '自查是否只写了一个好处，并用具体场景说明它如何发生。范文从考前紧张写到阅读后恢复专注。',
  },
  {
    id: 'writing-2', section: 'writing', title: '建议段 · 减少浪费',
    prompt: 'In 50–80 words, suggest a practical way to reduce food waste in your campus dining hall. Explain why it would work.',
    sample: 'Our dining hall could offer a smaller serving of rice at a lower price. Students who are not very hungry would pay less and leave less food on their plates. Since the kitchen already serves rice separately, staff could introduce this option simply by using a second, smaller spoon at each counter.',
    concepts: [['餐饮场景', /food|meal|rice|dining|canteen|plate|cafeteria/i], ['建议表达', /could|should|suggest|recommend|might|let us|propose/i]],
    explanation: '先提出能执行的措施，再说明减少浪费的原因。最后补充成本或实施条件，建议会更有说服力。',
  },
  {
    id: 'writing-3', section: 'writing', title: '对比段 · 学习地点',
    prompt: 'In 50–80 words, compare studying in the library with studying in your room. State which place you prefer and why.',
    sample: 'My room is convenient because all my books are there. However, I often stop working to check my phone or talk to a roommate. In the library, seeing other students concentrate encourages me to keep going. For this reason, I prefer the library whenever I have a difficult assignment to finish.',
    concepts: [['图书馆', /librar/i], ['房间', /room|dorm|home/i], ['比较或转折', /than|while|unlike|however|but|contrast|whereas/i]],
    explanation: '围绕同一个标准比较两个地点，结尾明确选择。可用 however 或 whereas 引出差异。',
  },
  {
    id: 'writing-4', section: 'writing', title: '邀请邮件 · 口语活动',
    prompt: 'In 50–80 words, invite a classmate to an English conversation club meeting. Include the time, place and one activity.',
    sample: 'Hi Alex,\nWould you like to join our English conversation club this Friday at four in Room 203? We will work in pairs to plan a weekend trip and then share our ideas with the group. It should be a fun way to practise speaking before the oral exam. Let me know if you can come.\nBest,\nLin',
    concepts: [['邀请', /would you|invite|join|come|why not/i], ['时间', /day|tomorrow|week|morning|afternoon|evening|\d:\d|o.clock/i], ['地点', /room|hall|building|library|cafe|park|center|centre/i]],
    explanation: '检查对方能否据此按时到场。邀请、时间、地点、活动和回复请求应当一目了然。',
  },
  {
    id: 'translation-1', section: 'translation', title: '绿色出行 · 并列结构',
    prompt: '近年来，越来越多的年轻人选择骑自行车上班。这种出行方式既有益于健康，又能减少空气污染。',
    sample: 'In recent years, more and more young people have chosen to cycle to work. This way of travelling not only benefits their health but also reduces air pollution.',
    concepts: [['近年', /recent|past few|lately/i], ['骑行', /cycl|bik/i], ['健康', /health|fit/i], ['污染', /pollut|emission|cleaner air/i]],
    explanation: '近年来的变化可用现在完成时。not only ... but also ... 两侧的动词形式要平行。',
  },
  {
    id: 'translation-2', section: 'translation', title: '传统文化 · 被动语态',
    prompt: '春节期间，许多家庭会在窗户上贴红色剪纸。这些剪纸通常由家人一起制作，表达了他们对新一年的美好祝愿。',
    sample: 'During the Spring Festival, many families put red paper cuttings on their windows. Usually made by family members together, these decorations express their best wishes for the new year.',
    concepts: [['春节', /spring festival|new year/i], ['剪纸', /paper/i], ['窗户', /window/i], ['祝愿', /wish|hope|blessing/i]],
    explanation: '“由家人制作”可译成被动语态，或用过去分词 made 引导短语，注意其逻辑主语应指剪纸。',
  },
  {
    id: 'translation-3', section: 'translation', title: '城市发展 · 目的状语',
    prompt: '为了让更多居民享受自然，这座城市将一条废弃的铁路改造成了公园。如今，人们可以在那里散步、跑步或骑车。',
    sample: 'To help more residents enjoy nature, the city turned an abandoned railway into a park. Today, people can walk, run or cycle there.',
    concepts: [['自然', /natur/i], ['铁路', /rail|train track/i], ['公园', /park/i], ['活动', /walk|stroll|run|jog|bik|cycl/i]],
    explanation: '目的可用 To help ... 前置表达。turn A into B 表示把 A 改造成 B，列举活动时保持动词形式一致。',
  },
  {
    id: 'translation-4', section: 'translation', title: '数字生活 · 时间关系',
    prompt: '自从村里开通了快递服务，农民就可以把新鲜水果直接卖给全国各地的消费者。这也增加了他们的收入。',
    sample: 'Since delivery services became available in the village, farmers have been able to sell fresh fruit directly to customers across the country. This has also increased their income.',
    concepts: [['快递', /deliver|express|courier/i], ['水果', /fruit/i], ['全国', /country|nation|china/i], ['收入', /income|earn|profit|revenue/i]],
    explanation: 'since 引导的从句交代过去的起点，主句可用现在完成时表示延续至今的变化。直接卖给可用 sell directly to。',
  },
];
