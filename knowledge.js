// Source: preview/v0.3/index.html (D82144CA8FF0). Keep facts and jump targets
// in sync with the page copy. Only the caller carries the last topic.
const labels = {
  home: ['回到首页', 'Go to the homepage'],
  about: ['了解 DANNY', 'Read about DANNY'],
  capabilities: ['查看核心能力', 'View skills'],
  projects: ['查看项目卡片', 'Browse projects'],
  insights: ['阅读行业思考', 'Read the articles'],
  explore: ['查看前沿探索', 'Explore technology'],
  lifestyle: ['浏览生活记录', 'Browse life stories'],
  contact: ['查看联系方式', 'View contact details'],
};

// Each suggestion uses another entry's question. No visitor input is echoed.
function entry(section, next, zh, en) {
  return { section, next, copy: [zh, en] };
}

const topics = {
  istra: entry('home', ['danny', 'help'],
    ['你是谁？', '我是 Istra，DANNY.再雲的数字分身，也是你的本地站内向导。我可以帮你找项目、文章和联系方式。回答只用站内资料，全程离线。'],
    ['Who are you?', 'I’m Istra, DANNY’s digital avatar and the local guide to this site. I use only the site’s content to find projects, articles and contact details, all offline.']),
  danny: entry('about', ['capabilities', 'projects'],
    ['DANNY 是谁？', 'DANNY.再雲关注门店运营与体验设计。他从一线运营走向系统搭建，关注顾客为什么进店、为什么停留、为什么再来。'],
    ['Who is DANNY?', 'DANNY.再雲 works on store operations and experience design. His work spans frontline operations and building systems around what brings customers in, makes them stay and brings them back.']),
  brand: entry('about', ['danny', 'experience'],
    ['个人品牌主张是什么？', 'DANNY.再雲的首页写着“MAKE IDEAS REAL.”。「关于」介绍了他如何从真实场景出发，把商业判断和体验设计变成团队能执行的流程与产品。'],
    ['What does the brand stand for?', 'DANNY’s motto is “MAKE IDEAS REAL.” The About section describes how he starts with real situations, tests assumptions and turns business ideas into processes and products.']),
  capabilities: entry('capabilities', ['operations', 'cost'],
    ['DANNY 擅长什么？', '站内列出六项能力，涵盖商业逻辑拆解、系统化运营、体验设计、成本与结构、增长与实验、前沿探索。比如，做增长实验时可以分别看进店、体验和复购环节。'],
    ['What are DANNY’s skills?', 'The six areas are business analysis, systematic operations, experience design, cost structure, growth experiments and emerging technology. One example is tracking visits, in-store experience and repeat purchases separately.']),
  projects: entry('projects', ['space', 'stores'],
    ['有哪些项目？', '四个案例依次是 01 体验型消费空间升级、02 连锁门店标准化体系、03 成本结构与供应链优化、04 AI 导购与数字人原型。可以直接问「第三个怎么做的？」'],
    ['What projects are featured?', 'The four projects are 01 retail space redesign, 02 chain store standardization, 03 cost and supply chain optimization, and 04 an AI shopping guide and digital human prototype. Ask by number or name.']),
  space: entry('projects', ['stores', 'experience'],
    ['空间升级做了什么？', '案例 01「体验型消费空间升级」重新安排顾客动线、内容触点和服务节奏，关注顾客从进店、停留到再次购买的过程。'],
    ['How was the retail space redesigned?', 'Project 01 redesigned the customer route, content touchpoints and service timing in a retail space, tracking the journey from arrival to repeat purchases.']),
  stores: entry('projects', ['supply', 'operations'],
    ['连锁门店怎么做标准化？', '案例 02「连锁门店标准化体系」把选址、陈列、服务和复盘整理成多家门店都能用的流程，重点观察新人上手速度和各店服务的一致性。'],
    ['How were chain stores standardized?', 'Project 02 gave chain stores shared procedures for site selection, displays, service and reviews. It tracked consistency across locations and how quickly new staff got up to speed.']),
  supply: entry('projects', ['guide', 'cost'],
    ['供应链案例怎么做的？', '案例 03「成本结构与供应链优化」先区分固定成本和变动成本，再追踪采购、库存与履约环节，观察单均履约成本、库存周转和毛利率。'],
    ['How did the supply chain project work?', 'Project 03 separated fixed and variable costs, then tracked purchasing, inventory and fulfillment. Its measures were cost per order, inventory turnover and gross margin.']),
  guide: entry('projects', ['explore', 'istra'],
    ['AI 导购原型做了什么？', '案例 04「AI 导购与数字人原型」探索用大模型与 3D 交互验证导购问答、内容生成和个性化推荐。项目卡标注为原型。当前站内向导只在本地检索。'],
    ['What did the AI shopping guide prototype do?', 'Project 04 explored language models and 3D interaction for shopping questions, content generation and recommendations. The card describes a prototype. This site guide uses offline lookup.']),
  operations: entry('capabilities', ['stores', 'articles'],
    ['门店运营怎么做？', '「系统化运营」涵盖流程、排班和数据复盘。比如按时段客流安排人手，把可重复的店长动作写成标准流程，再根据一线反馈调整。'],
    ['How are stores run?', 'Store operations include documenting repeatable manager tasks, matching staffing to traffic by time of day and using frontline feedback to improve procedures.']),
  cost: entry('capabilities', ['supply', 'articles'],
    ['怎么分析成本？', '先把成本分为固定、变动和半变动三类，再看库存周转、履约效率和人员闲置。站内文章还建议区分值得保留的投入与可以减少的浪费。'],
    ['How are costs analyzed?', 'Separate fixed, variable and semi-variable costs. Check inventory turnover, fulfillment efficiency and idle time to distinguish productive spending from waste.']),
  experience: entry('capabilities', ['space', 'articles'],
    ['怎样设计顾客体验？', '从进店开始梳理顾客经过的每个触点，观察动线是否顺畅、信息是否清晰、等待体验如何，再看顾客愿不愿意停留、分享和再来。'],
    ['How is customer experience designed?', 'Map the customer journey from the entrance. Look at navigation, clarity and waiting time, then check whether visitors stay, share and come back.']),
  explore: entry('explore', ['guide', 'istra'],
    ['有哪些前沿探索？', '「前沿探索」关注 AI 导购与内容生产、XR 与 3D 交互，以及消费渠道的变化。想看具体应用，可以读项目 04 的导购原型。'],
    ['What emerging technology is featured?', 'Explore covers AI for shopping and content, XR and 3D interaction, and changing consumer channels. Project 04 shows a shopping guide prototype.']),
  lifestyle: entry('lifestyle', ['articles', 'danny'],
    ['生活里有哪些爱好？', '「生活与探索」收录了川西徒步、城市骑行、城市观察和阅读笔记，也有旅行短片入口。'],
    ['What are DANNY’s hobbies?', 'The lifestyle section features hiking in western Sichuan, city cycling, urban observations, reading notes and a travel video link.']),
  articles: entry('insights', ['experience', 'operations'],
    ['有哪些文章可以读？', '「行业思考」有四篇站内文章，分别谈消费与体验趋势、体验型项目逻辑、门店管理与组织、成本结构决定弹性。点击专栏就能阅读。'],
    ['Which articles can I read?', 'Insights has four articles on consumer experience trends, experience-led projects, managing store teams and how cost structure affects room to experiment. Select a card to read it.']),
  contact: entry('contact', ['projects', 'brand'],
    ['怎么联系 DANNY？', '可以发邮件到 mazouri07@sina.com，聊商业合作、项目咨询或前沿探索。「联系」区也有小红书和抖音入口。'],
    ['How can I contact DANNY?', 'Email DANNY at mazouri07@sina.com about collaboration, consulting or emerging technology. The Contact section also links to Xiaohongshu and Douyin.']),
  privacy: entry('home', ['help', 'istra'],
    ['你会记住我吗？', '我只用当前问题和本次对话的上一个话题来查找站内资料。检索时不联网，不保存问题，也没有跨会话记忆。'],
    ['Will you remember me?', 'I use your question and the last topic in this conversation to look up site content offline. I don’t store questions or remember visitors across sessions.']),
  help: entry('home', ['projects', 'contact'],
    ['你能帮我做什么？', '可以问我「DANNY 擅长什么」「有哪些项目」或「怎么联系」。看完一个案例，还可以问「结果呢」或「下一个」。我只根据站内资料回答。'],
    ['What can you help me with?', 'Ask about DANNY, projects, articles or contact details. After a project, try “What were the results?” or “Next one”. I only use information from this site.']),
  unknown: entry('home', ['help', 'projects'],
    ['这有资料吗？', '站内资料不足，我没法确认这个问题。你可以换个关键词，或者从项目和文章开始。'],
    ['Is this covered?', 'I can’t confirm that from the site’s content. Try a different keyword or ask about the projects or articles.']),
};

// Figures are attributed to the on-page cards, including the prototype.
const cases = ['space', 'stores', 'supply', 'guide'];
const details = {
  space: ['案例 01 的 2024 年项目卡记录，平均停留时间增加 32%，进店转化提升 18%，复购率提升 12%。',
    'The 2024 card for project 01 reports 32% longer stays, 18% higher entry conversion and a 12% lift in repeat purchase rate.'],
  stores: ['案例 02 的 2023 年项目卡记录，多店一致性提升 40%，新人上手周期缩短 50%，开店周期缩短 20%。',
    'The 2023 card for project 02 reports 40% higher consistency, 50% shorter onboarding and 20% less time to open a store.'],
  supply: ['案例 03 的 2024 年项目卡记录，单均履约成本下降 12%，库存周转提升 25%，毛利率提升 3.5 个百分点。',
    'The 2024 card for project 03 reports a 12% drop in fulfillment cost per order, 25% higher inventory turnover and a 3.5 percentage point gain in gross margin.'],
  guide: ['案例 04 的 2025 年原型卡记录，问答准确率 82%，平均响应 1.8 秒，覆盖 300 多个 SKU。这些数字仅描述该原型。',
    'The 2025 card for project 04 reports 82% answer accuracy, a 1.8-second average response and 300+ SKUs. These figures apply only to that prototype.'],
};

const caseNames = [
  /空间升级|消费空间|体验空间|动线|停留|复购|坪效|\b(retail space|space redesign|store layout|retail experience|dwell time|repeat purchases?)\b/,
  /连锁|门店(项目|案例)|运营案例|标准化|多店|开店周期|新人上手|\b(chain stores?|store operations project|store ops|standardi[sz]\w*|onboarding|sop)\b/,
  /供应链|采购|库存|履约|毛利率|成本优化|成本(项目|案例)|降本案例|\b(supply chain|inventory|fulfillment|procurement|cost model|gross margin)\b/,
  /导购|数字人原型|数字人案例|数字人项目|问答准确率|个性化推荐|\b(shopping (guide|assistant)|ai (prototype|project|assistant)|digital human|sku)\b/,
];

const rules = [
  ['privacy', /隐私|记住|记忆|保存(问题|聊天|记录)|会联网|要联网|上传|离线|\b(privacy|remember|memory|offline|store my data|save my|internet access)\b/],
  ['brand', /品牌|个人定位|主张|口号|理念|\b(brand\w*|slogan|motto|make ideas real)\b/],
  ['help', /帮助|指南|能问|可以问|怎么用|能干啥|怎么问|你(都|还)?(能|可以|会)(做|回答|帮|干|啥|什么)|你的功能|\b(help|what can you|what can i ask|how to use)\b/],
  ['istra', /你是(谁|哪位|啥|什么|干嘛|干啥)|你叫|你自己|数字分身|虚拟人|站内向导|虚拟形象|数字形象|伊斯特拉|\b(istra|avatar|who are you|your name|introduce yourself)\b/],
  ['projects', /项目|案例|作品|做过哪些|实战|\b(projects?|portfolio|cases?|case stud(y|ies)|examples?)\b/],
  ['capabilities', /能力|擅长|技能|特长|专长|拿手|优势|会做什么|增长|商业逻辑|能干什么|他能做什么|\b(skills?|capabilit(y|ies)|expertise|strengths?|good at|growth)\b/],
  ['operations', /运营|门店|管理|店长|排班|复盘|\b(ops|operations?|management|stores?|staffing|scheduling)\b/],
  ['cost', /成本|降本|利润|毛利|定价|开支|省钱|\b(costs?|pricing|margin|profit\w*)\b/],
  ['experience', /体验设计|顾客体验|用户体验|体验型|用户旅程|触点|\b(experience design|customer experience|user journey|ux)\b/],
  ['explore', /探索|前沿|人工智能|大模型|交互|技术|数字人|\b(ai|3d|xr|tech\w*|explore)\b/],
  ['lifestyle', /生活|平时|爱好|兴趣|业余|喜欢做|休闲|徒步|川西|骑行|照片|相册|旅行|阅读笔记|城市观察|视频|\b(life(style)?|hobb(y|ies)|interests?|free time|hiking|cycling|photos?|travel|reading|video)\b/],
  ['danny', /再[雲云]|丹尼|站长|博主|经历|简介|个人介绍|关于我|他是谁|他是干|他做什么|他干嘛|他叫|\b(danny|bio|about( me)?$|background|career|who is he)\b/],
  ['help', /^(你好呀?|您好|嗨|哈[喽啰]|在吗|hi|hey|hello|menu)$/],
];

const resultQuery = /结果|成果|指标|数据|效果|成效|提升|详细|具体|展开|细说|继续|多说|多讲|还有|然后|详情|细节|怎么样|如何了|哪年|什么时候|时间|\b(results?|outcomes?|metrics|stats|numbers|details?|more|when|how did it go)\b/;

// Check explicit requests before generic keywords or the last turn.
function match(q, previous) {
  if (!q || /电话|微信|手机号|住址|家庭|住在|私人|婚姻|结婚|生日|年龄|几岁|多大|收入|工资|密码|密钥|报价|收费|学历|毕业|身高|老家|哪里人|住哪|天气|\b(phone|wechat|mobile number|home address|where does .* live|salary|birthday|age|how old|password|api key|weather)\b/.test(q)) return 'unknown';
  if (/联系|联络|邮箱|电邮|邮件|商务|合作|咨询|找他|找\s*danny|小红书|抖音|\b(contact|e ?mail|reach|collaborat\w*|consult\w*|hire|get in touch|douyin|xiaohongshu)\b/.test(q)) return 'contact';
  if (/文章|专栏|思考|洞察|博客|消费与体验趋势|体验型项目逻辑|门店管理与组织|成本结构决定弹性|\b(articles?|insights?|blog|posts?|essays?)\b/.test(q)) return 'articles';

  const number = q.match(/(?:第\s*|案例\s*|项目\s*|\b(?:project|case(?: study)?|number)\s*)#?\s*(\d+|[一二三四五六七八九十]+|one|two|three|four)(?![a-z0-9])/)
    || q.match(/^#?\s*(\d+|[一二三四])(个|号)?(呢|吧)?$/)
    || q.match(/\b(first|second|third|fourth|fifth)\b(?= (?:project|case|one)\b|$)/);
  if (number) {
    const token = number[1];
    const order = { 一: 1, first: 1, one: 1, 二: 2, second: 2, two: 2,
      三: 3, third: 3, three: 3, 四: 4, fourth: 4, four: 4 };
    return cases[(Number(token) || order[token]) - 1] || 'unknown';
  }

  const index = caseNames.findIndex(pattern => pattern.test(q));
  if (index >= 0) return cases[index];
  const last = cases.indexOf(previous);
  if (/^(那|再看|看看)?(下一个(项目|案例)?|下一项|换一个|再来一个|next( one| project| case)?)(呢|吧)?$/.test(q)) {
    if (previous === 'projects') return cases[0];
    return last >= 0 ? cases[last + 1] || 'unknown' : 'unknown';
  }
  if (/^(上一个|上一项|previous( one| project| case)?)(呢)?$/.test(q)) return cases[last - 1] || 'unknown';
  if (last >= 0 && /^(那|这个|该|它)?(案例|项目)?的?(结果|效果|指标|数据|成果|成效|详情|细节|时间|什么时候|哪年|怎么做|怎么样|如何了)(呢|如何|怎么样|是什么|的|了|做的)?$/.test(q)) return previous;
  const rule = rules.find(([, pattern]) => pattern.test(q));
  if (rule) return rule[0];

  if (last >= 0 && /^(what (were|are) the )?(results?|outcomes?|metrics|stats|numbers|when|how did it go)$/.test(q)) return previous;
  if (/^(那|能|可以)?(具体|细说|详细|展开|多讲|多说|还有|然后|继续|举个例子|比如|怎么做|more\b|tell me more\b|details?\b)/.test(q)) {
    if (last >= 0) return previous;
    if (typeof previous === 'string' && Object.hasOwn(topics, previous) && previous !== 'unknown') {
      return topics[previous].next[0];
    }
  }
  return 'unknown';
}

export function answer(question, previousTopic = '') {
  const q = typeof question === 'string'
    ? question.slice(0, 512).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}#]+/gu, ' ').trim()
    : '';
  const lang = /[a-z]/.test(q) && !/\p{Script=Han}/u.test(q) ? 1 : 0;
  const topic = match(q, previousTopic);
  const { section, next, copy } = topics[topic];
  const text = resultQuery.test(q) && details[topic] ? details[topic][lang] : copy[lang][1];
  return {
    text, topic, section,
    label: labels[section][lang],
    suggestions: next.map(id => topics[id].copy[lang][0]),
  };
}
