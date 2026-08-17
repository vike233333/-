(() => {
  "use strict";

  const MODE_TEXT = `🟤 **26岁**
这一次，原著只是过去。 你进去以后真正做过的事情，会留下来。

🟢 **① 爽玩 · 推荐**
机会更多，反馈更快，少走无意义弯路。
世界会给聪明计划真实回报。
但人物不会无脑舔你。
代价、误判和失败仍然存在。

🔵 **② 沉浸**
愿望与世界约束保持平衡。
机会、关系、资源、时间与风险，按照当前世界自然发展。

🔴 **③ 硬核**
身份、信息、现金流、时间、交通、组织权限和身体状态更加严格。
世界不会主动照顾玩家。

回复 **1 / 2 / 3**`;

  const TIME_IDENTITY_TEXT = `🟤 **选择你踏进这段人生的时间**

**① 原著前期｜推荐**
大量关键关系尚未彻底定型。
玩家拥有最大的世界线改变空间。

**② 原著中期**
一部分关系已经形成。
一些话已经说过。
一些事情已经发生。
玩家无法删除过去，只能改变未来。

**③ 原著后期**
大量事件已经成为既定事实。
改变未来更困难，但并非不可能。

**④ 自定义时间点**
允许玩家自己描述进入阶段。

────────
🟣 **选择身份**

**A｜昭阳**
玩家接管昭阳。
继承进入时间点之前已经真实发生的：
- 经历；
- 人际关系；
- 财务状态；
- 工作经历；
- 已知信息；
- 承诺；
- 冲突；
- 情感历史。
从接管时刻开始，未来完全由玩家行动决定。
禁止因为「原著昭阳不是这么做的」而强制回轨。

**B｜原著已有角色**
玩家指定合理的原著人物。
进入该人物当时真实拥有的：
- 身份；
- 资源；
- 关系；
- 已知信息；
- 现实限制。
玩家接管以后，该人物未来由玩家决定。

**C｜原创房客｜推荐**
没有主角光环。
没有后台全知。
没有自动获得重要人物好感。
但拥有最大的自由度。

**D｜城市普通年轻人**
可能有工作，也可能失业。
可能有存款，也可能背债。
可能认识原著人物，也可能谁都不认识。
玩家必须通过现实路径进入人物关系网。

**E｜自定义合理身份**
允许自由描述。

你可以回复：
**1A  1C  2D**
也可以直接描述自己准备怎么玩。`;

  const logEl = document.getElementById("log");
  const hudEl = document.getElementById("hud");
  const chipsEl = document.getElementById("chips");
  const form = document.getElementById("composer");
  const input = document.getElementById("input");
  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modal-title");
  const modalText = document.getElementById("modal-text");

  const state = {
    phase: "mode",
    mode: null,
    era: null,
    eraNote: "",
    identity: null,
    takeover: "",
    create: {},
    createStep: 0,
    world: null,
    lastOptions: [],
    history: []
  };

  const NPCs = {
    米彩: {
      role: "卓美CEO / 新房东",
      personality: "缜密、克制、感情经验几乎空白，不吃软话，但会记住具体行为",
      goal: "买回童年老房子，把生活和工作同时稳住"
    },
    昭阳: {
      role: "无业青年 / 原房客",
      personality: "理想主义、重义气、情伤后容易浑，嘴上不正经",
      goal: "活下去，同时不想彻底丢掉那座天空之城"
    },
    简薇: {
      role: "初恋 / 人在美国",
      personality: "骄傲、强势、把承诺看得很重",
      goal: "把无法原谅的事压在自己心里"
    },
    乐瑶: {
      role: "平面模特 / 原名肖遥",
      personality: "直、损、讲义气，不爱听敷衍",
      goal: "把眼前这摊烂事先熬过去"
    },
    方圆: {
      role: "大学同学",
      personality: "热络、现实、会帮人也记账",
      goal: "把自己的生活过成看起来成功的样子"
    },
    罗本: {
      role: "驻唱歌手",
      personality: "沉默、重感情、不爱劝人",
      goal: "靠唱歌把日子撑住"
    },
    CC: {
      role: "空城里老板 叶贝妮",
      personality: "温和、理想主义、把人当弟弟看",
      goal: "把音乐餐厅撑成一个干净的地方"
    },
    颜妍: {
      role: "大学同学",
      personality: "把昭阳当弟弟，护短但不瞎",
      goal: "把婚礼和眼前的日子办稳"
    }
  };

  function $(sel) { return document.querySelector(sel); }

  function renderMarkdown(text) {
    const escaped = text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    const withBold = escaped.replace(/\*\*(.+?)\*\*/g, "<span class='k'>$1</span>");
    return withBold
      .split(/\n{2,}/)
      .map((block) => `<p>${block.replace(/\n/g, "<br>")}</p>`)
      .join("");
  }

  function addMsg(text, who) {
    const div = document.createElement("div");
    div.className = "msg" + (who === "player" ? " player" : "");
    div.innerHTML = renderMarkdown(text);
    logEl.appendChild(div);
    div.scrollIntoView({ behavior: "smooth", block: "end" });
  }

  function setChips(items) {
    if (!items || !items.length) {
      chipsEl.hidden = true;
      chipsEl.innerHTML = "";
      return;
    }
    chipsEl.hidden = false;
    chipsEl.innerHTML = "";
    items.forEach((item) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = item.label;
      b.dataset.value = item.value;
      chipsEl.appendChild(b);
    });
  }

  function setHud(text) {
    if (!text) {
      hudEl.hidden = true;
      hudEl.textContent = "";
      return;
    }
    hudEl.hidden = false;
    hudEl.textContent = text;
  }

  function say(text, chips) {
    addMsg(text, "assistant");
    setChips(chips || []);
    persist();
  }

  function money(n) {
    return "¥" + Math.round(n).toLocaleString("zh-CN");
  }

  function pad(n) { return String(n).padStart(2, "0"); }

  function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function chance(p) { return Math.random() < p; }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function modeName() {
    return { fun: "爽玩", immersive: "沉浸", hardcore: "硬核" }[state.mode] || "未选";
  }

  function eraName() {
    return { early: "原著前期", mid: "原著中期", late: "原著后期", custom: "自定义" }[state.era] || "";
  }

  function identityName() {
    return {
      A: "昭阳",
      B: "原著角色·" + (state.takeover || "未指定"),
      C: "原创房客",
      D: "城市普通年轻人",
      E: "自定义身份"
    }[state.identity] || "";
  }

  function relLabel(rel) {
    if (!rel) return "无往来";
    if (rel.trust >= 2 && rel.familiar >= 2) return "开始信任";
    if (rel.familiar >= 2) return "开始留意";
    if (rel.guard >= 2) return "戒备";
    if (rel.debt > 0) return "有亏欠";
    if (rel.conflict) return "未解决冲突";
    if (rel.familiar >= 1) return "认识";
    return "陌生";
  }

  function ensureNpc(world, name) {
    if (!world.npcs[name]) {
      world.npcs[name] = {
        name,
        present: false,
        location: "未知",
        knowPlayer: false,
        lastMeet: "",
        lastEvent: "",
        know: [],
        unknown: [],
        rel: { familiar: 0, trust: 0, guard: 1, debt: 0, depend: 0, admire: 0, disappoint: 0, interest: 0, conflict: "", shared: [] },
        pending: "",
        pressure: "",
        replyAt: null
      };
    }
    return world.npcs[name];
  }

  function addFact(world, text) {
    world.facts.push(text);
    world.recent.unshift(text);
    world.recent = world.recent.slice(0, 10);
  }

  function addUnresolved(world, text) {
    if (!world.unresolved.includes(text)) world.unresolved.push(text);
  }

  function clearUnresolved(world, pred) {
    world.unresolved = world.unresolved.filter((x) => !pred(x));
  }

  function shiftWorldline(world, reason) {
    world.changed.push(reason);
    const n = world.changed.length;
    world.offset = n >= 6 ? "已形成独立世界线" : n >= 3 ? "高" : n >= 1 ? "中" : "低";
    world.pendingCards.push({
      type: "shift",
      text: `🟤 **世界线发生偏移**\n原本成立的某个未来条件已经不存在。\n旧未来已经不再可靠。`
    });
  }

  function fmtTime(w) {
    return `${w.year}年${w.month}月${w.day}日 ${pad(w.hour)}:${pad(w.minute)}`;
  }

  function weekday(w) {
    const d = new Date(w.year, w.month - 1, w.day);
    return "日一二三四五六"[d.getDay()];
  }

  function addMinutes(w, mins) {
    w.minute += mins;
    while (w.minute >= 60) { w.minute -= 60; w.hour += 1; }
    while (w.hour >= 24) {
      w.hour -= 24;
      w.day += 1;
      w.rentDueDays = Math.max(-30, w.rentDueDays - 1);
      w.sleep = Math.max(0, w.sleep - 8);
      tickDaily(w);
    }
    while (w.day > daysInMonth(w.year, w.month)) {
      w.day -= daysInMonth(w.year, w.month);
      w.month += 1;
      if (w.month > 12) { w.month = 1; w.year += 1; }
    }
  }

  function daysInMonth(y, m) { return new Date(y, m, 0).getDate(); }

  function tickDaily(w) {
    w.body = Math.max(20, w.body - (w.sleep < 20 ? 8 : 3));
    if (w.job && w.job !== "无" && w.hour === 0) {
      /* payday check on 10th */
    }
    if (w.day === 10 && w.jobWage > 0) {
      w.events.push({ when: "today", text: "如果工作还在，本月工资将到账。" });
    }
    Object.keys(w.npcs).forEach((name) => {
      const n = w.npcs[name];
      if (n.replyAt && n.replyAt <= w.day * 24 + w.hour) {
        n.pending = n.pending || "对方这会儿可能看到消息了。";
      }
    });
  }

  function spend(w, cash, bank, reason) {
    if (cash) {
      if (w.cash < cash) return false;
      w.cash -= cash;
    }
    if (bank) {
      if (w.bank < bank) return false;
      w.bank -= bank;
    }
    addFact(w, `支出 ${money((cash || 0) + (bank || 0))}｜${reason}`);
    return true;
  }

  function gain(w, cash, bank, reason) {
    w.cash += cash || 0;
    w.bank += bank || 0;
    w.pendingCards.push({ type: "gain", text: `🟢 **获得｜${reason}**` });
  }

  function hudText(w) {
    if (!w) return "";
    const lines = [
      "⚪ 当前状态",
      `时间：${fmtTime(w)}`,
      `地点：${w.location}`
    ];
    lines.push(`现金：${money(w.cash)}`);
    lines.push(`银行卡：${money(w.bank)}`);
    if (w.debt > 0) lines.push(`债务：${money(w.debt)}`);
    if (w.rentDueDays <= 7) {
      lines.push(w.rentDueDays > 0 ? `房租：${w.rentDueDays}天后到期` : `房租：已逾期${Math.abs(w.rentDueDays)}天`);
    }
    if (w.body < 45) lines.push(`身体：很差，该休息`);
    else if (w.sleep < 15) lines.push(`睡眠：严重不足`);
    return lines.join("\n");
  }

  function persist() {
    try {
      localStorage.setItem("truecolor-v21", JSON.stringify({
        phase: state.phase,
        mode: state.mode,
        era: state.era,
        eraNote: state.eraNote,
        identity: state.identity,
        takeover: state.takeover,
        create: state.create,
        world: state.world
      }));
    } catch (e) { /* ignore quota */ }
  }

  function boot() {
    say(MODE_TEXT, [
      { label: "1 爽玩 · 推荐", value: "1" },
      { label: "2 沉浸", value: "2" },
      { label: "3 硬核", value: "3" }
    ]);
    input.placeholder = "回复 1 / 2 / 3";
  }

  function parseMode(raw) {
    const t = raw.trim();
    if (/^(开始|默认|随便|你选)$/.test(t)) return "fun";
    if (/^1$/.test(t) || /爽玩|推荐/.test(t)) return "fun";
    if (/^2$/.test(t) || /沉浸/.test(t)) return "immersive";
    if (/^3$/.test(t) || /硬核/.test(t)) return "hardcore";
    return null;
  }

  function parseEraIdentity(raw) {
    const t = raw.trim();
    let era = null;
    let id = null;
    let note = "";
    const compact = t.replace(/\s+/g, "").toUpperCase();
    const m = compact.match(/([1-4])([ABCDE])/);
    if (m) {
      era = { 1: "early", 2: "mid", 3: "late", 4: "custom" }[m[1]];
      id = m[2];
    }
    if (!era) {
      if (/前期|推荐时间|开始/.test(t) || /^1$/.test(t)) era = "early";
      else if (/中期/.test(t) || /^2$/.test(t)) era = "mid";
      else if (/后期|结局|婚礼|西塘以后/.test(t) || /^3$/.test(t)) era = "late";
      else if (/自定义时间|第4|④/.test(t) || /^4$/.test(t)) era = "custom";
    }
    if (!id) {
      if (/昭阳|^A$/.test(t)) id = "A";
      else if (/原著(已有)?角色|^B$/.test(t)) id = "B";
      else if (/原创|房客|^C$/.test(t)) id = "C";
      else if (/普通年轻人|^D$/.test(t)) id = "D";
      else if (/自定义身份|^E$/.test(t)) id = "E";
    }
    if (era === "custom" || /自定义时间/.test(t)) {
      note = t.replace(/[1-4ABCDE]/gi, " ").trim();
    }
    const who = detectCanonName(t);
    return { era, id, note, who };
  }

  function detectCanonName(t) {
    const names = ["米彩", "简薇", "乐瑶", "肖遥", "方圆", "罗本", "CC", "叶贝妮", "颜妍", "向晨", "李小允", "蔚然", "米斓", "严卓美"];
    return names.find((n) => t.includes(n)) || "";
  }

  function handleMode(text) {
    const mode = parseMode(text);
    if (!mode) {
      say("回复 **1 / 2 / 3**\n也可以说：开始 / 默认 / 随便 / 你选", [
        { label: "1 爽玩", value: "1" },
        { label: "2 沉浸", value: "2" },
        { label: "3 硬核", value: "3" }
      ]);
      return;
    }
    state.mode = mode;
    state.phase = "gate";
    input.placeholder = "例如 1C / 1A / 2D";
    say(TIME_IDENTITY_TEXT, [
      { label: "1A 前期·昭阳", value: "1A" },
      { label: "1C 前期·原创房客", value: "1C" },
      { label: "1D 前期·普通年轻人", value: "1D" },
      { label: "2A 中期·昭阳", value: "2A" }
    ]);
  }

  function handleGate(text) {
    const parsed = parseEraIdentity(text);
    if (parsed.era) state.era = parsed.era;
    if (parsed.id) state.identity = parsed.id;
    if (parsed.note) state.eraNote = parsed.note;
    if (parsed.who) state.takeover = parsed.who === "肖遥" ? "乐瑶" : parsed.who === "叶贝妮" ? "CC" : parsed.who;

    if (!state.era && /自定义/.test(text)) {
      state.era = "custom";
      state.eraNote = text;
    }
    if (state.era === "custom" && !state.eraNote) {
      say("🟣 **自定义时间点**\n用一句话描述你想踏进去的阶段。\n例如：米彩刚买下老房子那天晚上。", [
        { label: "米彩刚出现", value: "米彩刚买下老房子那天晚上" },
        { label: "简薇回国前后", value: "方圆婚礼、简薇回国前后" },
        { label: "西塘客栈时期", value: "昭阳在西塘开客栈" }
      ]);
      return;
    }
    if (!state.era || !state.identity) {
      say("需要同时选定时间和身份。\n可以回 **1A / 1C / 2D**，或把你想怎么玩直接写出来。", [
        { label: "1A", value: "1A" },
        { label: "1C 推荐", value: "1C" },
        { label: "1D", value: "1D" }
      ]);
      return;
    }
    if (state.identity === "B" && !state.takeover) {
      state.phase = "takeover";
      say("🟣 **你要接管谁？**\n指定一个合理的原著人物。\n例如：米彩 / 简薇 / 乐瑶 / 方圆 / 罗本 / CC", [
        { label: "米彩", value: "米彩" },
        { label: "简薇", value: "简薇" },
        { label: "乐瑶", value: "乐瑶" },
        { label: "方圆", value: "方圆" }
      ]);
      return;
    }
    if (state.identity === "E" && !state.create.desc) {
      state.phase = "customid";
      say("🟣 **自定义合理身份**\n用几句话描述你是谁。\n默认：无系统、无超能力、无外挂、无预知、无无限金钱。", [
        { label: "刚到苏州的设计师", value: "26岁平面设计师，刚到苏州，住青旅，存款不多" },
        { label: "酒吧驻唱", value: "24岁驻唱歌手，认识一些酒吧的人，租着单间" }
      ]);
      return;
    }
    if ("CDE".includes(state.identity)) {
      state.phase = "create";
      state.createStep = 0;
      askCreate();
      return;
    }
    enterWorld();
  }

  function handleTakeover(text) {
    const who = detectCanonName(text) || text.trim();
    if (!who || who.length > 12) {
      say("指定一个原著人物名字即可。");
      return;
    }
    state.takeover = who === "肖遥" ? "乐瑶" : who;
    enterWorld();
  }

  function handleCustomId(text) {
    state.create.desc = text.trim();
    state.phase = "create";
    askCreate();
  }

  function askCreate() {
    say(`🟢 **进入第一幕之前，只问这些**

姓名、年龄、性别、当前工作、当前经济状态、一个重要背景。

可以一次写完，也可以回 **随机**。
默认：无系统、无超能力、无外挂、无预知、无无限金钱、无凭空关系。`, [
      { label: "随机", value: "随机" },
      { label: "示例填写", value: "陈南洲，26，男，广告公司离职，现金800存款3200欠信用卡4500，刚来苏州投奔同学没接到" }
    ]);
  }

  function parseCreate(text) {
    if (/随机/.test(text)) {
      const pool = [
        { name: "陈南洲", age: 26, gender: "男", job: "广告公司离职", money: "现金800，存款3200，信用卡欠4500", bg: "同学说能借住，到了人却关机" },
        { name: "许晚宁", age: 25, gender: "女", job: "咖啡店兼职", money: "现金260，存款1900，这个月房租还没着落", bg: "和前房东吵过一次，正在重新找房" },
        { name: "林予安", age: 27, gender: "男", job: "无业，以前做销售", money: "现金420，存款700，网贷3800", bg: "来苏州碰运气，简历还没投出去" },
        { name: "周小北", age: 24, gender: "女", job: "平面模特助理", money: "现金1500，存款6000，无债", bg: "跟组到苏州，合同下个月才开始" }
      ];
      return pick(pool);
    }
    const t = text.replace(/[，、]/g, ",").trim();
    const parts = t.split(/[,\n]/).map((x) => x.trim()).filter(Boolean);
    const age = Number((t.match(/(\d{2})岁?/) || [])[1] || 26);
    const gender = /女/.test(t) && !/男/.test(t) ? "女" : /男/.test(t) ? "男" : (parts[2] || "男");
    return {
      name: parts[0] && parts[0].length <= 8 ? parts[0].replace(/\d/g, "") || "陈南洲" : "陈南洲",
      age: age >= 18 && age <= 45 ? age : 26,
      gender,
      job: parts[3] || (t.match(/工作[:：]?([^,]+)/) || [])[1] || "待业",
      money: parts[4] || t,
      bg: parts.slice(5).join("，") || "刚到这座城市，还没站稳。"
    };
  }

  function parseMoneyBlob(blob, fallback) {
    const cash = Number((String(blob).match(/现金\s*(\d+)/) || [])[1]);
    const bank = Number((String(blob).match(/(?:存款|银行卡|银行)\s*(\d+)/) || [])[1]);
    const debt = Number((String(blob).match(/(?:欠|债|网贷|信用卡)\s*(\d+)/) || [])[1]);
    return {
      cash: Number.isFinite(cash) ? cash : fallback.cash,
      bank: Number.isFinite(bank) ? bank : fallback.bank,
      debt: Number.isFinite(debt) ? debt : fallback.debt
    };
  }

  function enterWorld() {
    state.world = buildWorld();
    state.phase = "play";
    input.placeholder = "你做什么？也可以自由输入";
    document.getElementById("send").textContent = "发送";
    const scene = openingScene(state.world);
    finishTurn(state.world, scene);
  }

  function buildWorld() {
    const w = {
      year: 2014, month: 3, day: 14, hour: 21, minute: 47,
      location: "苏州·老房子楼下",
      city: "苏州",
      body: 62,
      sleep: 28,
      cash: 320,
      bank: 1240,
      debt: 4800,
      debtTo: "信用卡 + 朋友周转",
      rent: 1800,
      rentDueDays: 3,
      landlord: "原房东已把房子卖出",
      job: "无",
      jobWage: 0,
      items: ["旧手机", "一把没换过弦的吉他", "钥匙（旧的，可能已经没用）"],
      known: [],
      npcKnow: {},
      facts: [],
      recent: [],
      unresolved: [],
      changed: [],
      offset: "低",
      confirmed: [],
      unconfirmed: [],
      events: [],
      pendingCards: [],
      npcs: {},
      flags: {},
      player: {},
      present: [],
      lastAction: "",
      sceneTag: "start"
    };

    if (state.era === "mid") { w.month = 11; w.day = 8; w.hour = 19; w.minute = 20; }
    if (state.era === "late") { w.year = 2015; w.month = 4; w.day = 2; w.hour = 16; w.minute = 5; }
    if (state.era === "custom") w.flags.customEra = state.eraNote;

    const pName = state.identity === "A" ? "昭阳" : state.identity === "B" ? state.takeover : (state.create.name || "无名");
    w.player = {
      name: pName,
      age: state.identity === "A" ? 26 : (state.create.age || 26),
      gender: state.create.gender || (pName === "米彩" || pName === "简薇" || pName === "乐瑶" || pName === "颜妍" || pName === "CC" ? "女" : "男"),
      job: state.create.job || "",
      bg: state.create.bg || "",
      desc: state.create.desc || ""
    };

    seedByIdentity(w);
    return w;
  }

  function seedByIdentity(w) {
    const era = state.era;
    if (state.identity === "A") {
      w.player.job = era === "early" ? "无" : era === "mid" ? "不稳定零工 / 曾帮过酒吧" : "西塘客栈相关";
      w.job = w.player.job;
      if (era === "early") {
        w.cash = state.mode === "hardcore" ? 86 : 320;
        w.bank = state.mode === "hardcore" ? 40 : 1240;
        w.debt = 4800;
        w.rentDueDays = 0;
        w.location = "苏州·老房子楼下";
        w.known = ["简薇已经分手并去了美国", "乐瑶刚在医院结束一件无法轻松开口的事", "这间老房子的租约实际已经结束", "方圆和颜妍在筹备婚礼"];
        w.flags = { q7: true, newLock: true, leyaoCalls: 3, hospitalToday: true, micaiInside: true };
        const micai = ensureNpc(w, "米彩");
        micai.present = true;
        micai.location = "老房子里";
        micai.knowPlayer = false;
        micai.rel.guard = 2;
        micai.pressure = "今晚要把房子清出来，明天还要回公司";
        const leyao = ensureNpc(w, "乐瑶");
        leyao.pending = "未接来电 ×3";
        leyao.rel.familiar = 3;
        leyao.rel.conflict = "医院分别后的空白";
        leyao.rel.debt = 1;
        const fang = ensureNpc(w, "方圆");
        fang.rel.familiar = 3;
        fang.rel.trust = 1;
        addUnresolved(w, "房租/居住权未解决");
        addUnresolved(w, "乐瑶的未接来电");
        addFact(w, "今晚从医院方向回到苏州老房子楼下。");
        w.confirmed.push("这间老房子已经易主。");
        w.unconfirmed.push("楼下那辆 Q7 的车主是谁。");
      } else if (era === "mid") {
        w.cash = 640;
        w.bank = 2800;
        w.debt = 2600;
        w.rentDueDays = 6;
        w.location = "苏州·老房子客厅";
        w.landlord = "米彩";
        w.flags = { livesWithMicai: true, jianweiBackSoon: true };
        const micai = ensureNpc(w, "米彩");
        micai.knowPlayer = true;
        micai.rel.familiar = 3;
        micai.rel.trust = 1;
        micai.rel.guard = 1;
        micai.rel.shared.push("合住过一段日子");
        micai.location = "卓美，还没回来";
        const jw = ensureNpc(w, "简薇");
        jw.rel.familiar = 4;
        jw.rel.conflict = "分手后的空白与等待";
        jw.location = "回国途中或刚落地";
        addFact(w, "一些话已经说过。一些事情已经发生。合住已成事实。");
        w.confirmed.push("米彩是房东，也已经认识你。");
      } else {
        w.cash = 2100;
        w.bank = 18000;
        w.debt = 0;
        w.rentDueDays = 99;
        w.location = "西塘·客栈门口";
        w.city = "西塘";
        w.job = "客栈";
        const micai = ensureNpc(w, "米彩");
        micai.knowPlayer = true;
        micai.rel.familiar = 4;
        micai.rel.trust = 2;
        micai.rel.shared.push("共同经历过事业与感情的拉扯");
        addFact(w, "大量事件已成为既定事实。改变未来更难。");
      }
    } else if (state.identity === "B") {
      seedTakeover(w);
    } else {
      const fb = state.mode === "hardcore"
        ? { cash: 90, bank: 400, debt: 6200 }
        : state.mode === "fun"
          ? { cash: 680, bank: 2600, debt: 1800 }
          : { cash: 320, bank: 1500, debt: 3600 };
      const m = parseMoneyBlob(state.create.money || "", fb);
      w.cash = m.cash; w.bank = m.bank; w.debt = m.debt;
      w.job = state.create.job || "待业";
      w.player.job = w.job;
      w.rentDueDays = state.identity === "C" ? 2 : 5;
      w.location = state.identity === "C" ? "苏州·老房子附近巷口" : "苏州·便宜出租屋";
      w.known = [];
      w.flags = { outsider: true, metCanon: false };
      if (state.mode === "fun" && state.identity === "C") w.flags.nearbyHouse = true;
      addUnresolved(w, "今晚住哪里还没定死");
      addFact(w, `${w.player.name}进入苏州的现实生活。不认识的人不会自动对你微笑。`);
      if (state.create.bg) addFact(w, "背景：" + state.create.bg);
    }

    if (state.mode === "fun") w.flags.opportunity = true;
    if (state.mode === "hardcore") w.flags.strict = true;
  }

  function seedTakeover(w) {
    const who = state.takeover;
    w.player.name = who;
    if (who === "米彩") {
      w.cash = 2400; w.bank = 420000; w.debt = 0; w.rentDueDays = 99;
      w.job = "卓美CEO"; w.jobWage = 0;
      w.location = state.era === "early" ? "苏州·老房子客厅" : "苏州·卓美办公室";
      w.items = ["车钥匙（Q7）", "公司门禁", "老房子新钥匙"];
      w.known = ["这是童年的屋子", "房子里可能还有原房客", "卓美内部并不太平"];
      w.flags = { q7: true, micai: true };
      const zy = ensureNpc(w, "昭阳");
      zy.present = state.era === "early";
      zy.location = "楼下或房里";
      zy.rel.guard = 2;
      zy.rel.familiar = 0;
      addUnresolved(w, "原房客还没搬走");
    } else if (who === "乐瑶") {
      w.cash = 900; w.bank = 12000; w.debt = 0;
      w.job = "平面模特";
      w.location = state.era === "early" ? "苏州·医院走廊" : "酒吧后台";
      w.body = 48;
      const zy = ensureNpc(w, "昭阳");
      zy.rel.familiar = 3;
      zy.rel.conflict = "你们刚分别，话没有说完";
      addUnresolved(w, "身体和那件事还需要处理");
    } else if (who === "简薇") {
      w.cash = 3000; w.bank = 80000; w.debt = 0;
      w.job = state.era === "early" ? "人在美国" : "广告公司筹备";
      w.location = state.era === "early" ? "美国·公寓夜里" : "苏州·酒店";
      w.city = state.era === "early" ? "美国" : "苏州";
      const zy = ensureNpc(w, "昭阳");
      zy.rel.familiar = 4;
      zy.rel.conflict = "分手与等待";
      w.known = ["有些事不能对昭阳说"];
    } else {
      w.cash = 1200; w.bank = 8000; w.debt = 0;
      w.job = who === "方圆" ? "工作稳定" : who === "CC" ? "空城里" : "原著身份";
      w.location = "苏州";
    }
  }

  function openingScene(w) {
    const name = w.player.name;
    if (state.identity === "A" && state.era === "early") {
      return {
        paras: [
          "2014年3月14日，周五，21:47。苏州。老房子楼下。",
          "风里有河水的味道。路灯把槐树影子压在墙上，墙皮翻着，像一张没撕干净的旧日历。",
          "一辆黑色 Q7 停在巷口，发动机已经熄了，金属壳上还留着白天的灰尘。你口袋里那串旧钥匙，对着新锁孔，对不上。",
          "手机屏幕亮着：乐瑶，未接来电 ×3。你刚从医院那条路上回来。口袋里现金不多，银行卡里的数字也经不起再乱花。",
          "楼上有一扇窗亮着。有人已经在里面了。"
        ],
        options: ["试那串旧钥匙 / 敲门", "先回乐瑶电话", "下楼便利店买点吃的", "在巷口抽烟，把情况看清楚"],
        hud: true
      };
    }
    if (state.identity === "A" && state.era === "mid") {
      return {
        paras: [
          `${fmtTime(w)}。苏州。老房子客厅。`,
          "米彩的杯子还在茶几上，口红印很浅。她早上出门时只说了一句：今晚可能晚归。",
          "吉他靠在墙边。冰箱里有她买的酸奶，也有你剩的半袋面包。",
          "有些话已经说过。有些事已经发生。你删不掉它们，只能决定今晚做什么。"
        ],
        options: ["给米彩发消息", "先把晚饭解决", "处理未读工作/人情", "出门走走"],
        hud: true
      };
    }
    if (state.identity === "A" && state.era === "late") {
      return {
        paras: [
          `${fmtTime(w)}。西塘。客栈门口。`,
          "石板路还是湿的。客栈招牌被风吹得轻轻响。有游客从你身边过去，问还有没有房。",
          "很多事已经是既定事实。你站在门口，手里捏着一串钥匙，像捏着一条已经改过道的河。"
        ],
        options: ["先安排今晚的住客", "给米彩打电话", "把账本翻出来看", "沿河走走"],
        hud: true
      };
    }
    if (state.identity === "B" && state.takeover === "米彩" && state.era === "early") {
      return {
        paras: [
          `${fmtTime(w)}。苏州。你刚买回来的老房子。`,
          "木头楼梯还是记忆里的味道。墙角有人留下的吉他盒，烟灰缸没洗，床单是男人的。",
          "这是你要回来的童年屋子。它现在并不干净。楼下好像还有人停了一会儿，又没马上上来。",
          "明天卓美还有会。今晚这间屋子，必须先变成你的。"
        ],
        options: ["下楼看看是谁", "先打电话给物业/中介确认交接", "开始整理房间", "把公司邮件回掉"],
        hud: true
      };
    }
    if (state.identity === "B" && state.takeover === "乐瑶" && state.era === "early") {
      return {
        paras: [
          `${fmtTime(w)}。医院走廊。消毒水味。`,
          "座椅是冰的。你把外套裹紧，手机亮了又暗。昭阳的名字停在通话记录最上面。",
          "有些话刚才没说完。护士台的灯还亮着。你口袋里还有挂号单的边角。"
        ],
        options: ["再打给昭阳", "先回家/回住的地方", "坐着把身体稳住", "给罗本发消息"],
        hud: true
      };
    }
    if (state.identity === "C") {
      return {
        paras: [
          `${fmtTime(w)}。苏州。一条还没被完全修整的老巷。`,
          "你站在巷口，手里是中介发来的地址。墙上的门牌掉了一个字。风把油烟和河潮气一起送过来。",
          state.mode === "fun"
            ? "巷子深处停着一辆过分干净的 Q7。二楼有灯。有个男人站在楼下，拿着一串钥匙反复试锁，没打开。"
            : "巷子里很安静。有人在二楼走动。你并不认识这里的任何人。",
          `${name}，${w.player.age}岁。工作：${w.job}。今晚如果谈不成，你还得重新找地方睡觉。`
        ],
        options: ["按地址找门、准备看房", "先观察楼下那个男人", "给中介打电话确认", "去附近便利店垫一口"],
        hud: true
      };
    }
    return {
      paras: [
        `${fmtTime(w)}。${w.location}。`,
        "城市按自己的节奏运行。没有人在门口迎接你。",
        `${name}站在自己的生活里。口袋里的钱是有数的。今晚要先决定下一件具体的事。`
      ],
      options: ["看看手机和银行卡余额", "解决吃饭", "处理住处", "出门"],
      hud: true
    };
  }

  function parseIntent(text, w) {
    const t = text.trim();
    const opt = optionMatch(t);
    const raw = opt || t;
    const who = detectCanonName(raw) || inferPresent(w, raw);
    if (/保存|存档|生成存档/.test(raw)) return { type: "save" };
    if (/读档/.test(raw)) return { type: "loadui" };
    if (/睡觉|去睡|躺下|休息|闭眼/.test(raw)) return { type: "sleep", raw };
    if (/交租|房租|给房租|付房租/.test(raw)) return { type: "rent", raw };
    if (/简历|面试|找工作|招聘|投递/.test(raw)) return { type: "job", raw };
    if (/吃饭|吃点|泡面|买点吃|垫一口|便利店/.test(raw) && /吃|买|垫|饿|面|饭/.test(raw)) return { type: "eat", raw, place: /便利店/.test(raw) ? "便利店" : "" };
    if (/打电话|拨|来电|回电话/.test(raw)) return { type: "call", who: who || guessCall(w), raw };
    if (/微信|短信|发消息|回她|回他|回消息/.test(raw)) return { type: "message", who: who || guessCall(w), raw };
    if (/敲门|按铃|试钥匙|上楼|进屋|开门/.test(raw)) return { type: "enter", raw };
    if (/下楼|出去|出门/.test(raw)) return { type: "move", dest: "楼下", raw };
    if (/抽烟|看清楚|观察|等着|不进去/.test(raw)) return { type: "watch", raw };
    if (/空城里|护城河|莫愁|卓美|西塘|医院|酒吧|网吧|人才/.test(raw) || /去/.test(raw)) {
      return { type: "move", dest: destOf(raw, w), raw };
    }
    if (/道歉|解释|求|留下|合租|商量|谈判/.test(raw)) return { type: "talk", who, raw, tone: "negotiate" };
    if (/撒谎|骗|装|假装/.test(raw)) return { type: "lie", who, raw };
    if (/帮|送|请/.test(raw)) return { type: "help", who, raw };
    if (/等/.test(raw)) return { type: "wait", raw };
    if (who) return { type: "talk", who, raw };
    return { type: "try", raw };
  }

  function optionMatch(t) {
    if (!state.lastOptions) return "";
    const m = t.match(/^([1-4])[\.、\s]?(.*)$/);
    if (m) {
      const idx = Number(m[1]) - 1;
      if (state.lastOptions[idx]) return m[2] ? t : state.lastOptions[idx];
    }
    return "";
  }

  function destOf(t, w) {
    if (/便利店/.test(t)) return "楼下便利店";
    if (/空城/.test(t)) return "空城里";
    if (/护城河|河边/.test(t)) return "苏州护城河";
    if (/莫愁/.test(t)) return "莫愁路";
    if (/卓美/.test(t)) return "卓美公司楼下";
    if (/西塘/.test(t)) return "西塘";
    if (/医院/.test(t)) return "医院";
    if (/酒吧/.test(t)) return "酒吧";
    if (/网吧/.test(t)) return "网吧";
    if (/人才/.test(t)) return "人才市场";
    if (/家|回去|老房子/.test(t)) return w.flags.livesWithMicai || w.flags.micaiInside ? "苏州·老房子" : w.location;
    if (/下楼/.test(t)) return "苏州·老房子楼下";
    if (/上楼/.test(t)) return "苏州·老房子门口";
    return "";
  }

  function inferPresent(w, raw) {
    if (/她/.test(raw) && w.present.includes("米彩")) return "米彩";
    if (/她/.test(raw) && w.present.includes("乐瑶")) return "乐瑶";
    return "";
  }

  function guessCall(w) {
    if (w.npcs["乐瑶"] && w.npcs["乐瑶"].pending) return "乐瑶";
    if (w.present[0]) return w.present[0];
    return "";
  }

  function travelMin(from, to, hard) {
    if (!to) return 5;
    if (to.includes("便利店") || to.includes("楼下")) return 4;
    if (to.includes("门口") || to.includes("老房子")) return 3;
    if (to.includes("护城河") || to.includes("莫愁")) return hard ? 45 : 28;
    if (to.includes("空城") || to.includes("酒吧")) return hard ? 50 : 32;
    if (to.includes("卓美")) return hard ? 70 : 42;
    if (to === "西塘") return 180;
    if (to.includes("医院")) return 40;
    if (to.includes("网吧") || to.includes("人才")) return 25;
    return 12;
  }

  function processPlay(text) {
    const w = state.world;
    w.pendingCards = [];
    const intent = parseIntent(text, w);
    if (intent.type === "save") {
      say(buildSave(w));
      setChips([{ label: "继续", value: "继续看眼前" }]);
      return;
    }
    if (intent.type === "loadui") {
      openLoad();
      return;
    }
    const scene = resolve(w, intent);
    finishTurn(w, scene);
  }

  function finishTurn(w, scene) {
    const cards = (scene.cards || []).concat(w.pendingCards.map((c) => c.text));
    const body = scene.paras.join("\n\n") + (cards.length ? "\n\n" + cards.join("\n\n") : "");
    const opts = scene.options || [];
    state.lastOptions = opts;
    const chips = opts.map((o, i) => ({ label: `${i + 1}. ${o.split(/[／/]/)[0]}`, value: String(i + 1) }));
    const extra = opts.length ? `\n\n你可以：\n${opts.map((o, i) => `${i + 1}. ${o}`).join("\n")}\n\n也可以直接输入。` : "\n\n也可以直接输入。";
    say(body + extra, chips);
    setHud(scene.hud === false ? "" : hudText(w));
    persist();
  }

  function resolve(w, intent) {
    w.lastAction = intent.raw || intent.type;
    const hard = state.mode === "hardcore";
    const fun = state.mode === "fun";

    if (intent.type === "watch") return doWatch(w, fun);
    if (intent.type === "enter") return doEnter(w, fun, hard);
    if (intent.type === "eat") return doEat(w, intent, hard);
    if (intent.type === "sleep") return doSleep(w, hard);
    if (intent.type === "call") return doCall(w, intent, fun, hard);
    if (intent.type === "message") return doMessage(w, intent, hard);
    if (intent.type === "rent") return doRent(w, hard);
    if (intent.type === "job") return doJob(w, fun, hard);
    if (intent.type === "move") return doMove(w, intent, fun, hard);
    if (intent.type === "talk") return doTalk(w, intent, fun, hard);
    if (intent.type === "lie") return doLie(w, intent);
    if (intent.type === "help") return doHelp(w, intent, fun);
    if (intent.type === "wait") return doWait(w);
    return doTry(w, intent, fun, hard);
  }

  function doWatch(w, fun) {
    addMinutes(w, 12);
    w.sleep = Math.max(0, w.sleep - 1);
    const paras = [];
    paras.push(`${fmtTime(w)}。${w.location}。`);
    if (w.flags.q7 && !w.flags.sawPlate) {
      w.flags.sawPlate = true;
      w.confirmed.push("Q7 是外地牌，车里有一件女式西装外套。");
      paras.push("你把烟点上，没有马上敲门。Q7 的车窗没关严，副驾扔着一件剪裁很利落的西装外套，味道不是烟，是香水混着车载香薰。");
      paras.push("二楼窗里有人走过。不是幻影。这房子今晚确实有人。");
      w.pendingCards.push({ type: "info", text: "🔵 **已确认｜Q7**\n车主大概率是女人，而且已经进了屋子。" });
    } else if (w.npcs["昭阳"] && state.identity !== "A" && !w.flags.metCanon) {
      paras.push("楼下那个男人又试了一次钥匙，骂了一句很轻的话，把钥匙收回口袋。他看起来不像中介。");
    } else {
      paras.push("巷子没有新的事发生。风还是那样。时间过去了。没发生戏剧，不等于这晚结束。");
    }
    if (fun && chance(0.7)) {
      paras.push("便利店的灯从巷口漏过来。你胃里空着，这是眼下最具体的事之一。");
    }
    return { paras, options: ["上楼敲门", "回未接来电", "去便利店", "继续等"], hud: true };
  }

  function doEnter(w, fun, hard) {
    addMinutes(w, hard ? 8 : 5);
    if (state.identity === "A" && state.era === "early" && !w.flags.metMicai) {
      return firstMeetMicai(w, "knock", fun, hard);
    }
    if (state.identity === "C" && w.flags.nearbyHouse && !w.flags.metCanon) {
      return originalMeetsHouse(w, fun);
    }
    if (state.identity === "C" && w.flags.metCanon && !w.flags.metMicai && (w.location.includes("老房子") || w.location.includes("巷"))) {
      return originalMeetsMicai(w);
    }
    if (w.location.includes("老房子") || w.flags.livesWithMicai) {
      w.location = "苏州·老房子里";
      const micai = w.npcs["米彩"];
      if (micai && micai.location.includes("里") && w.hour >= 21) {
        w.present = ["米彩"];
        return {
          paras: [
            `${fmtTime(w)}。你进门。`,
            "灯还亮着。米彩坐在餐桌边处理文件，抬头看你一眼，没先笑。",
            "「这么晚。」她说，声音平。不是质问，也不是欢迎。"
          ],
          options: ["正常打招呼，去倒水", "问她吃饭没有", "不打扰，回自己房间", "把今晚的事说清楚"],
          hud: true
        };
      }
    }
    return {
      paras: [
        `${fmtTime(w)}。门在你手里。`,
        "里面没有自动为你准备好的剧情。只有房间原本的样子。"
      ],
      options: ["看看房间", "处理手机", "睡觉", "再出门"],
      hud: true
    };
  }

  function firstMeetMicai(w, how, fun, hard) {
    w.flags.metMicai = true;
    w.location = "苏州·老房子门口";
    w.present = ["米彩"];
    const n = ensureNpc(w, "米彩");
    n.knowPlayer = true;
    n.lastMeet = fmtTime(w);
    n.lastEvent = "第一次见面：她已经是房东";
    n.rel.familiar = 1;
    n.rel.guard = 2;
    addFact(w, "与米彩首次照面。她已买下这间老房子。");
    addUnresolved(w, "今晚是否还能住在这间屋子");
    const paras = [
      `${fmtTime(w)}。老房子门口。`,
      how === "knock"
        ? "旧钥匙转不动。你敲门。里面脚步声很稳，不像做贼，也不像来认亲。"
        : "你还在门口，门先开了。",
      "开门的女人比这巷子干净。衬衫、低跟、神情里没有多余的热情。她看你口袋里的钥匙，又看你的脸。",
      "「这房子已经易主了。」她说，「合同到期。你是原来的房客？」",
      "走廊里有新换的锁油味。她没有让你立刻进来，也没有立刻报警。她在等一个解释，而且显然不打算听故事。"
    ];
    if (!fun && hard) {
      paras.push("她看了一眼时间。「我明天还有会。今晚请把东西搬走。」");
    }
    w.pendingCards.push({
      type: "rel",
      text: "🟣 **关系变化｜米彩**\n陌生\n→\n戒备\n她确认你是原房客，还没有把你当成可以商量的人。"
    });
    return {
      paras,
      options: ["说明情况，请求今晚先留下", "问她买房的手续和给几天搬", "先不争，去取自己的东西", "把情绪压住，只谈事实"],
      hud: true
    };
  }

  function originalMeetsMicai(w) {
    w.flags.metMicai = true;
    w.location = "苏州·老房子门口";
    w.present = ["米彩"];
    const n = ensureNpc(w, "米彩");
    n.knowPlayer = true;
    n.lastMeet = fmtTime(w);
    n.lastEvent = "看房时见到新房东";
    n.rel.familiar = 1;
    n.rel.guard = 2;
    addFact(w, "见到米彩。她是这间老房子的新主人。你对她没有主角光环。");
    shiftWorldline(w, "一个原著之外的人，在易主当晚出现在老房子门口。");
    if (state.mode === "fun") {
      w.pendingCards.push({
        type: "rel",
        text: "🟣 **关系变化｜米彩**\n陌生\n→\n把你当成一个来看房的人\n她记住了你今晚出现在门口。"
      });
    }
    return {
      paras: [
        `${fmtTime(w)}。门开了一条缝。`,
        "女人看你，也看楼梯上另外那个进不去门的男人。她先问的是手续，不是心情。",
        "「你预约了？」声音很稳。「今晚不看房。要看，走中介，明天白天。」",
        "她没有对你多看一眼。你和原房客被放在同一级：都是这扇门外还没被允许进来的人。"
      ],
      options: ["出示中介信息，只谈明天看房", "问清租金和能否马上住", "不争，改约白天", "先离开，去找别的房子"],
      hud: true
    };
  }

  function originalMeetsHouse(w, fun) {
    w.flags.metCanon = true;
    addMinutes(w, 6);
    const zy = ensureNpc(w, "昭阳");
    zy.knowPlayer = true;
    zy.rel.familiar = 1;
    zy.lastEvent = "巷口遇见，他进不去自己住了很久的房子";
    w.present = ["昭阳"];
    if (fun) {
      const micai = ensureNpc(w, "米彩");
      micai.location = "二楼";
    }
    addFact(w, "在看房地址遇见一个进不去门的男人。");
    return {
      paras: [
        `${fmtTime(w)}。你按地址走到门牌下。`,
        "男人把钥匙插进锁孔，又拔出来。他看见你手里的纸，皱了一下眉。「你也是来看这间的？」",
        "二楼灯还亮。门是新换的。这不像一次顺利的看房，更像两个人同时撞上了同一件麻烦。",
        "他没有对你热情。口袋里的烟盒瘪着。你并不自动认识他，也不自动被这房子接受。"
      ],
      options: ["表明自己是来看房/找住处的", "先问清这房子现在谁做主", "给中介打电话对质", "不掺和，改去看下一间"],
      hud: true
    };
  }

  function doEat(w, intent, hard) {
    const cost = hard ? 18 : 12;
    if (w.cash < cost) {
      addMinutes(w, 8);
      return {
        paras: [
          `${fmtTime(w)}。`,
          "你在货架前站了一会儿。面包 4 块，方便面 3 块 5，水 2 块。加起来也不贵，可你把票子掏出来数了两遍，还是不够同时顾房租和这张嘴。",
          "店员看了你一眼，又去忙。没有人请你的客。"
        ],
        options: ["只买最便宜的一包饼干", "不买，回去翻柜子", "找人周转", "先处理住处"],
        hud: true,
        cards: ["🔴 **现金不足**\n这不是系统惩罚。是口袋见底。"]
      };
    }
    spend(w, cost, 0, "饮食");
    w.location = intent.place === "便利店" || /便利店/.test(intent.raw || "") ? "楼下便利店" : w.location;
    addMinutes(w, 25);
    w.body = Math.min(100, w.body + 8);
    return {
      paras: [
        `${fmtTime(w)}。${w.location.includes("便利店") ? "便利店暖风很干。" : "你把东西吃完。"}`,
        "微波炉转的时候，玻璃门上有你的脸。面是辣的，胃终于不再空着。",
        `袋子里的小票要不要留？留不留都改变不了：这 ${cost} 块已经没了。`
      ],
      options: ["回老房子那边", "给该回的人打电话", "在店外坐一会儿", "看招聘小广告"],
      hud: true
    };
  }

  function doSleep(w, hard) {
    if (w.location.includes("楼下") || w.location.includes("便利店") || w.location.includes("巷")) {
      if (hard) {
        addMinutes(w, 40);
        w.body = Math.max(15, w.body - 10);
        return {
          paras: [
            `${fmtTime(w)}。`,
            "你不能在这里真正睡着。风是冷的。有人路过，看你一眼。",
            "如果今晚没有床，身体会先记住这件事。"
          ],
          options: ["再去敲门", "找更便宜的旅店", "找同学/朋友", "便利店坐到天亮"],
          hud: true
        };
      }
    }
    if (state.identity === "A" && state.era === "early" && !w.flags.canStay && !w.flags.livesWithMicai) {
      return {
        paras: [
          "门在里面。床也在里面。你现在还没有被允许把眼睛闭上。",
          "米彩不会因为你困了就变成一张空白支票。"
        ],
        options: ["敲门谈今晚留下", "去找方圆", "便利店熬夜", "花钱找旅店"],
        hud: true
      };
    }
    const hours = hard ? 5 : 7;
    addMinutes(w, hours * 60);
    w.sleep = 70;
    w.body = Math.min(100, w.body + 25);
    processOvernight(w);
    return {
      paras: [
        `${fmtTime(w)}。你醒来。`,
        "窗外有车声。手机里可能有人回了，也可能没有。",
        "新的一天不会自动把昨天花掉的钱还回来。"
      ],
      options: ["看手机", "处理住处/工作", "吃饭", "出门"],
      hud: true
    };
  }

  function processOvernight(w) {
    Object.values(w.npcs).forEach((n) => {
      if (n.pending && /未接/.test(n.pending)) {
        n.rel.disappoint = Math.min(3, (n.rel.disappoint || 0) + 1);
      }
    });
    if (w.rentDueDays <= 0 && !w.flags.rentPaid) {
      addUnresolved(w, "房租逾期仍未解决");
    }
  }

  function doCall(w, intent, fun, hard) {
    const who = intent.who || "对方";
    addMinutes(w, hard ? 8 : 4);
    if (who === "乐瑶") {
      const n = ensureNpc(w, "乐瑶");
      if (w.hour >= 23 || w.hour < 7) {
        n.pending = "夜深未接";
        return {
          paras: [
            `${fmtTime(w)}。你拨过去。`,
            "响了很久。没有人接。可能她已经把手机扣过去了，也可能她正在处理自己的身体，没工夫听你现在才想起拨回来。",
            "未接可以解释。一直不拨，解释会变少。"
          ],
          options: ["发一条短讯把话留下", "明天再打", "先把眼前的门解决", "去医院方向"],
          hud: true
        };
      }
      n.pending = "";
      n.rel.familiar = Math.max(n.rel.familiar, 3);
      addFact(w, "与乐瑶通了电话。");
      clearUnresolved(w, (x) => x.includes("乐瑶"));
      const cold = w.flags.hospitalToday;
      return {
        paras: [
          `${fmtTime(w)}。乐瑶接了。`,
          cold
            ? "她的声音比你预想的更哑。「你现在才打。」不是撒娇。是把一件事放到桌子上。"
            : "她接得很快。「说。」",
          "背景里有车，或者走廊。她没有问你爱不爱她。她问你人在哪，今晚能不能把话说完。",
          "你不能用一通电话让已经发生的事退回。你只能决定下一句是事实、敷衍，还是继续躲。"
        ],
        options: ["把今晚的位置和情况说清楚", "问她身体怎么样", "答应见面", "先挂，处理眼前的房子"],
        hud: true
      };
    }
    if (who === "米彩") {
      if (!w.npcs["米彩"] || !w.npcs["米彩"].knowPlayer) {
        return {
          paras: ["你没有她的号码。世界不会因为你想见她就把联系方式放进通讯录。"],
          options: ["走现实路径认识", "处理眼前", "自由行动"],
          hud: true
        };
      }
      if (w.hour >= 9 && w.hour <= 18 && hard) {
        ensureNpc(w, "米彩").pending = "开会，稍后";
        return {
          paras: [
            `${fmtTime(w)}。拨过去，转语音。`,
            "她在上班。语音简短，没有解释。你的事不会插队到卓美的会议前面。"
          ],
          options: ["发短信说明事由", "等晚上", "做别的事"],
          hud: true
        };
      }
    }
    if (who === "方圆") {
      addMinutes(w, 10);
      const n = ensureNpc(w, "方圆");
      n.rel.familiar = 3;
      if (fun || !hard) {
        return {
          paras: [
            `${fmtTime(w)}。方圆接得挺快。`,
            "「又怎么了？」他笑，笑里有点不耐烦，也有点熟。",
            "他可以听你讲今晚的房子。他不一定马上开车过来，更不一定白给钱。人情是有账的。"
          ],
          options: ["只问能不能借住一晚", "问他能不能转点钱", "把米彩的事说给他听", "说没事，只是想找人说话"],
          hud: true
        };
      }
    }
    return {
      paras: [
        `${fmtTime(w)}。你拨了。`,
        who === "对方" ? "你还没决定打给谁。通讯录不会替你选。" : `${who}没有立刻把世界让开。电话那头有自己的时间。`
      ],
      options: ["换个人打", "发消息", "处理眼前", "等待"],
      hud: true
    };
  }

  function doMessage(w, intent, hard) {
    addMinutes(w, 3);
    const who = intent.who;
    if (!who) {
      return { paras: ["你点开对话框，光标在跳。先要想好发给谁，以及对方现在是否该看见这些字。"], options: ["给乐瑶", "给方圆", "先不发"], hud: true };
    }
    const n = ensureNpc(w, who);
    if (w.hour >= 9 && w.hour <= 18 && (who === "米彩" || who === "简薇")) {
      n.replyAt = w.day * 24 + 19;
      n.pending = "对方在忙，下班后才可能看到。";
      addFact(w, `给${who}发了消息，尚未回复。`);
      addUnresolved(w, `等待${who}回复`);
      return {
        paras: [
          `${fmtTime(w)}。消息送出。`,
          "对面没有马上亮「正在输入」。人在自己的白天里。",
          "你可以把手机扣上。扣上不等于这件事结束。"
        ],
        options: ["做下一件具体的事", "再补一句", "打电话", "等待"],
        hud: true
      };
    }
    n.rel.familiar = Math.max(1, n.rel.familiar);
    return {
      paras: [
        `${fmtTime(w)}。${who}回了一个很短的字。`,
        "不是答案，是收到了。关系不会因为一条消息变成别的东西。"
      ],
      options: ["把话说清楚", "见一面", "停在这里", "处理钱和住处"],
      hud: true
    };
  }

  function doRent(w, hard) {
    addMinutes(w, 20);
    const need = w.rent;
    const have = w.cash + w.bank;
    if (have < need) {
      return {
        paras: [
          `${fmtTime(w)}。`,
          `房租 ${money(need)}。你把现金和银行卡加在一起，还是不够。`,
          "没有人因为你诚实就免单。缺口还在。"
        ],
        options: ["先谈缓交", "找人借", "把能卖的东西卖掉", "先找住的地方"],
        hud: true,
        cards: ["🔴 **无法缴清房租**\n缺口还在。"]
      };
    }
    if (w.cash >= need) spend(w, need, 0, "房租");
    else {
      const rest = need - w.cash;
      w.cash = 0;
      spend(w, 0, rest, "房租");
    }
    w.flags.rentPaid = true;
    w.rentDueDays = 30;
    clearUnresolved(w, (x) => x.includes("房租"));
    addFact(w, "本月房租已付。");
    return {
      paras: [
        `${fmtTime(w)}。钱转出去了。`,
        "对方不一定感谢你。按时交租只是把一件该发生的事做完。",
        "账户比刚才瘦一圈。今晚能睡的地方，要另算。"
      ],
      options: ["确认是否还能住", "看账户", "下一件事", "休息"],
      hud: true,
      cards: ["🟢 **已支付｜房租**\n本月这一笔已经留下。"]
    };
  }

  function doJob(w, fun, hard) {
    const mins = hard ? 90 : fun ? 40 : 65;
    addMinutes(w, mins);
    if (/面试/.test(intentRaw(w))) {
      /* fallthrough */
    }
    w.location = w.location.includes("网吧") ? w.location : "网吧/手机上的招聘页";
    const success = fun ? chance(0.55) : hard ? chance(0.18) : chance(0.32);
    if (w.flags.interviewSet) {
      return {
        paras: [`${fmtTime(w)}。你已经有一个待进行的面试。再投可以，但时间会被切开。`],
        options: ["为面试做准备", "继续投", "先赚钱吃饭", "处理住处"],
        hud: true
      };
    }
    if (success) {
      w.flags.interviewSet = true;
      const when = fun ? "后天下午 15:00" : "三天后上午 09:30";
      w.events.push({ text: `面试｜某中小公司行政/销售底薪岗｜${when}` });
      addUnresolved(w, "面试待参加：" + when);
      addFact(w, "投出简历后收到面试通知。不是入职。");
      return {
        paras: [
          `${fmtTime(w)}。你在屏幕前把简历改了一版，投了几家不看学历神话的公司。`,
          "有一家回得很快。通知写得很标准：带身份证，不要迟到。",
          "回信不是工作。工作要到面试、试用、发薪那几道门之后才算。"
        ],
        options: ["把面试时间记死", "继续投保底", "先解决今晚住处", "告诉某个熟人"],
        hud: true,
        cards: [`🟢 **获得｜面试通知**\n${when}。\n底薪岗位。没有人保证你能过。`]
      };
    }
    return {
      paras: [
        `${fmtTime(w)}。页面刷新了很多次。`,
        "有的要三年经验，有的要立刻到岗还带车。有一家让你加微信，开口先问能不能垫货。",
        "你花掉了一截时间。邮箱是空的。空的也可以是信息：这条路今晚走不通。"
      ],
      options: ["换一种找法（熟人/实体店）", "先吃饭", "处理住处", "再投一轮"],
      hud: true
    };
  }

  function intentRaw(w) { return w.lastAction || ""; }

  function doMove(w, intent, fun, hard) {
    const dest = intent.dest || destOf(intent.raw || "", w);
    if (!dest) {
      return { paras: ["去哪里，要有一个具体地点。城市很大，不会把你传送到剧情点。"], options: ["楼下", "便利店", "护城河", "留在原地"], hud: true };
    }
    if (dest === "西塘" && w.city === "苏州") {
      const cost = hard ? 90 : 65;
      if (w.cash + w.bank < cost) {
        return { paras: ["去西塘要车票和时间。你现在的钱不够把人挪到另一个镇子。"], options: ["先挣钱", "留在苏州", "找人借"], hud: true };
      }
    }
    const mins = travelMin(w.location, dest, hard);
    addMinutes(w, mins);
    if (dest.includes("便利店")) return doEat(w, { raw: "便利店买点吃的", place: "便利店" }, hard);
    w.location = dest.includes("苏州") || dest === "西塘" || dest.includes("美国") ? dest : (w.city + "·" + dest);
    if (dest.includes("护城河")) {
      return {
        paras: [
          `${fmtTime(w)}。护城河。`,
          "水是黑的，灯是碎的。有人在对岸唱歌，走调，不管不顾。",
          "河不会给你答案。它只是还在这里。你走这一趟，花掉了路上的时间。"
        ],
        options: ["往回走", "给谁发消息", "找个能坐的地方", "去空城里"],
        hud: true
      };
    }
    if (dest.includes("空城")) {
      const cc = ensureNpc(w, "CC");
      const hourOk = w.hour >= 17 && w.hour <= 23;
      if (!hourOk) {
        return {
          paras: [`${fmtTime(w)}。空城里还没到热闹的时候。门没开，或者只有打扫卫生的声音。`],
          options: ["等开门", "离开", "给认识的人打电话"],
          hud: true
        };
      }
      cc.present = true;
      w.present = ["CC"];
      if (state.identity !== "A" && !cc.knowPlayer) {
        return {
          paras: [
            `${fmtTime(w)}。空城里。吉他箱、暖灯、没擦干净的杯子。`,
            "老板看你一眼，当客人。没有人走过来认亲。",
            "你要点东西才有理由坐着。坐着也不等于进入谁的生活。"
          ],
          options: ["点一杯便宜的，坐着听", "跟老板正常搭话", "看有没有招人", "离开"],
          hud: true
        };
      }
      cc.knowPlayer = true;
      return {
        paras: [
          `${fmtTime(w)}。空城里。`,
          "CC 从吧台后面抬眼。「这么晚。」她把水推过来的动作很熟，不像招待，像怕你再往下掉。",
          "罗本不一定在。舞台空着。你来这里，会被看见，但不会被拯救。"
        ],
        options: ["把今晚的事说给她听", "问能不能临时帮忙干活换一碗面", "只坐着，不说话", "离开"],
        hud: true
      };
    }
    if (dest.includes("卓美")) {
      if (w.hour < 8 || w.hour > 20) {
        return { paras: [`${fmtTime(w)}。卓美楼下。灯关了大半。前台不会为你通宵加班。`], options: ["离开", "发消息", "明天再来"], hud: true };
      }
      if (state.identity !== "A" && state.identity !== "B") {
        return {
          paras: [
            `${fmtTime(w)}。卓美大堂。`,
            "前台问你找谁。没有预约，没有工牌，电梯不是你的。",
            "米彩在上面某个楼层。这不等于你能走进去。"
          ],
          options: ["说明来意碰运气", "离开", "在楼下等", "改天投简历走正门"],
          hud: true
        };
      }
    }
    if (dest.includes("老房子") && state.identity === "A" && state.era === "early" && !w.flags.metMicai) {
      return firstMeetMicai(w, "go", fun, hard);
    }
    return {
      paras: [
        `${fmtTime(w)}。你到了${w.location}。`,
        "路上花掉的时间不会回来。这里有它自己正在发生的事，不一定包含你。"
      ],
      options: ["观察环境", "找人", "处理吃住", "离开"],
      hud: true
    };
  }

  function doTalk(w, intent, fun, hard) {
    const who = intent.who;
    addMinutes(w, 16);
    if (!who) {
      if (w.present.length) return doTalk(w, { ...intent, who: w.present[0] }, fun, hard);
      return { paras: ["你把话咽回去。这里没有一个能接这句话的人。"], options: ["找人", "发消息", "做具体的事"], hud: true };
    }
    const n = ensureNpc(w, who);
    if (who === "米彩") return talkMicai(w, intent, n, fun, hard);
    if (who === "昭阳") return talkZhaoyang(w, intent, n, fun);
    if (who === "乐瑶") return talkLeyao(w, n);
    if (who === "方圆") return talkFangyuan(w, intent, n, hard);
    n.rel.familiar = Math.min(5, n.rel.familiar + 1);
    return {
      paras: [
        `${fmtTime(w)}。你对${who}说话。`,
        "对方听完，没有变成另一个人。态度若有变化，也只落在这一次具体的来往上。"
      ],
      options: ["把目的说清楚", "结束谈话", "做下一件事"],
      hud: true
    };
  }

  function talkMicai(w, intent, n, fun, hard) {
    n.rel.familiar = Math.max(1, n.rel.familiar);
    const stay = /留下|今晚|住|合租|求/.test(intent.raw || "");
    const fact = /手续|合同|搬家|几天|事实/.test(intent.raw || "");
    if (stay && !w.flags.canStay) {
      const ok = fun ? chance(0.62) : hard ? chance(0.22) : chance(0.4);
      if (ok && (fact || fun)) {
        w.flags.canStay = true;
        w.flags.stayNights = fun ? 3 : 1;
        n.rel.guard = Math.max(1, n.rel.guard - 1);
        n.rel.trust += 0;
        addFact(w, "米彩允许你暂时留下，不是同意合租一辈子。");
        if (state.identity !== "A") {
          shiftWorldline(w, "进入这间老房子过夜的人，不再是原著路径上的昭阳。");
        }
        addUnresolved(w, `暂住时限：${w.flags.stayNights}晚，条件未写死`);
        w.location = "苏州·老房子里";
        w.pendingCards.push({
          type: "rel",
          text: "🟣 **关系变化｜米彩**\n戒备\n→\n允许暂时接触\n她给你的是时限，不是感情。"
        });
        return {
          paras: [
            `${fmtTime(w)}。米彩听完，手指在门框上停了一下。`,
            "「今晚可以。东西不要摊得到处都是。门锁密码我另说。」",
            "她让开半步。不是接纳。是一次被你用具体态度换来的缝。",
            "你踏进去。地板还是旧的。她的行李箱已经靠在墙边。"
          ],
          options: ["先把今晚的边界问清楚", "去收拾自己的东西，少添乱", "回乐瑶电话", "倒杯水，不再说话"],
          hud: true
        };
      }
      n.rel.guard = Math.min(4, n.rel.guard + 1);
      if (state.identity === "A" && !w.flags.leftHouse) {
        w.flags.leftHouse = true;
        shiftWorldline(w, "易主当晚，昭阳没有留在老房子里。");
      }
      return {
        paras: [
          `${fmtTime(w)}。`,
          "「不行。」她说得很快。「我买房不是来做慈善。你今晚把必要的东西拿走，其余明天白天来取。」",
          "她没有提高音量。拒绝已经成立。再求一次，只会把戒备推高，不会把床变出来。",
          "你还站在门口。风从楼梯口上来。"
        ],
        options: ["改谈明天取行李的时间", "问附近有没有便宜旅馆", "打电话找方圆", "先下楼把情绪稳住"],
        hud: true
      };
    }
    if (n.rel.familiar < 2) {
      n.rel.familiar = 2;
      return {
        paras: [
          `${fmtTime(w)}。你把话说完。`,
          "米彩点头，幅度很小。「我知道了。」",
          "她转身去回邮件。这不是冷。是她把你的话放进待办，而不是放进心里。"
        ],
        options: ["不再打扰", "问一件具体事（钥匙/水电/明天）", "出门", "睡觉（若已被允许）"],
        hud: true
      };
    }
    return {
      paras: [
        `${fmtTime(w)}。`,
        "她听着。偶尔应一声。公司的事和这间屋子的事在她脑子里同时转。",
        "你如果把话讲成情书，她会停顿，然后把话题扳回可执行的部分。"
      ],
      options: ["只谈今晚可执行的事", "问她吃了没有", "结束", "出门"],
      hud: true
    };
  }

  function talkZhaoyang(w, intent, n, fun) {
    n.knowPlayer = true;
    n.rel.familiar = Math.max(1, n.rel.familiar);
    if (/看房|住|租/.test(intent.raw || "")) {
      return {
        paras: [
          `${fmtTime(w)}。`,
          "昭阳笑了一下，笑里没有善意的余裕。「这房子本来是我住的。现在锁换了。」",
          "「你要租，去找新房东。别问我能不能通融。我通融不了自己。」",
          "他点烟的手有点抖。这不是对你撒娇。是他的晚上也在崩。"
        ],
        options: ["问新房东在哪", "提出今晚各找各的、互换信息", "不掺和", "等门开"],
        hud: true
      };
    }
    return {
      paras: [
        `${fmtTime(w)}。昭阳听完，把烟蒂碾在台阶上。`,
        "「随便你。」他说。两个陌生人在同一扇门外，谁都不欠谁一句安慰。"
      ],
      options: ["敲门", "离开", "交换联系方式", "给中介打电话"],
      hud: true
    };
  }

  function talkLeyao(w, n) {
    n.rel.familiar = 3;
    return {
      paras: [
        `${fmtTime(w)}。`,
        "乐瑶不吃「你别多想」。她要你把人放到一个可核对的位置上：你在哪，今晚能不能见，还是又要消失。",
        "旧事还在。一句话抹不平。"
      ],
      options: ["给一个明确时间", "承认今晚处理不了、说清楚原因", "问她要不要人陪去医院复查", "先把电话结束"],
      hud: true
    };
  }

  function talkFangyuan(w, intent, n, hard) {
    const moneyAsk = /钱|借|转/.test(intent.raw || "");
    if (moneyAsk) {
      if (hard || chance(0.45)) {
        n.rel.debt = (n.rel.debt || 0) - 0;
        n.rel.disappoint += 1;
        return {
          paras: [
            `${fmtTime(w)}。`,
            "方圆在电话那头吸了一口气。「兄弟，我不是自动取款机。」",
            "他可以帮你想办法，不等于今晚打款。你开口要钱这件事，他会记住。"
          ],
          options: ["改口只借住", "把数额说小并给还期", "不借了", "把房子的事问他"],
          hud: true
        };
      }
      const amt = hard ? 200 : 500;
      w.cash += amt;
      w.debt += amt;
      w.debtTo = "方圆";
      addFact(w, `向方圆借了 ${money(amt)}。`);
      addUnresolved(w, `欠方圆 ${money(amt)}`);
      n.rel.debt += 1;
      return {
        paras: [
          `${fmtTime(w)}。`,
          `他骂了两句，还是转了 ${money(amt)}。「先撑着。别让颜妍知道你又来开口。」`,
          "钱到了。人情也到了。这不是礼物。"
        ],
        options: ["道谢，去解决住处", "问能不能去他们家凑合一晚", "不继续添麻烦"],
        hud: true,
        cards: [`🟢 **获得｜借款 ${money(amt)}**\n来源：方圆。要还。`]
      };
    }
    if (/住|今晚/.test(intent.raw || "")) {
      w.flags.canStayFang = true;
      w.location = "方圆家楼下/客厅";
      addFact(w, "方圆允许你今晚去凑合。");
      if (state.identity === "A" && !w.flags.metMicai) {
        shiftWorldline(w, "易主当晚昭阳没有与米彩照面，去了别处过夜。");
      }
      return {
        paras: [
          `${fmtTime(w)}。`,
          "「来吧。沙发。别吵到颜妍。」",
          "这是一晚。不是你可以搬进去的新生活。"
        ],
        options: ["过去", "先把行李拿出来", "还是不去，怕添乱"],
        hud: true
      };
    }
    return {
      paras: [`${fmtTime(w)}。方圆听着，偶尔插一句。他有自己的婚礼和自己的账。`],
      options: ["把话说完", "挂电话", "问他知不知道新房东"],
      hud: true
    };
  }

  function doLie(w, intent) {
    addMinutes(w, 5);
    const who = intent.who || w.present[0];
    if (!who) return { paras: ["谎说给空气听，不会变成真的。"], options: ["找人", "说真话", "离开"], hud: true };
    const n = ensureNpc(w, who);
    n.rel.guard += 1;
    w.flags["lie_" + who] = (intent.raw || "一次不实陈述");
    addFact(w, `对${who}说过不实的话。`);
    addUnresolved(w, `谎言：对${who}`);
    return {
      paras: [
        `${fmtTime(w)}。话从你嘴里出去了。`,
        `${who}当时未必拆穿。不拆穿不等于不知道。也不等于这件事能收回。`,
        "以后凡是建立在这句上的信任，都会更脆。"
      ],
      options: ["到此为止", "补一句更接近事实的", "离开现场"],
      hud: true
    };
  }

  function doHelp(w, intent, fun) {
    addMinutes(w, 30);
    const who = intent.who;
    if (!who) return { paras: ["帮谁、帮什么，要落到一个可执行的动作。"], options: ["具体说明", "先做自己的事"], hud: true };
    const n = ensureNpc(w, who);
    n.rel.debt = Math.min(3, n.rel.debt + (fun ? 1 : 0));
    n.rel.familiar = Math.min(4, n.rel.familiar + 1);
    addFact(w, `你帮${who}做了一件具体的事。`);
    return {
      paras: [
        `${fmtTime(w)}。你把这件事做完了。`,
        `${who}说了谢谢，或者只是点头。感谢不是爱情，也不是永久通行证。`,
        "下次对方怎么待你，要看这件事是否真的减轻了对方的压力。"
      ],
      options: ["不把人情说破", "回到自己的吃住", "继续待着"],
      hud: true
    };
  }

  function doWait(w) {
    addMinutes(w, 35);
    const replies = Object.values(w.npcs).filter((n) => n.pending && n.replyAt && n.replyAt <= w.day * 24 + w.hour);
    if (replies.length) {
      const n = replies[0];
      n.pending = "";
      return {
        paras: [
          `${fmtTime(w)}。手机震了一下。`,
          `${n.name}回了。字很少。足够你知道人还在，不够你把局面一次扳过来。`
        ],
        options: ["回复", "打电话", "先做别的"],
        hud: true
      };
    }
    return {
      paras: [
        `${fmtTime(w)}。你等了一阵。`,
        "没有大事件主动找上你。时间照样走。胃、房租、未接来电，哪个急哪个先动手。"
      ],
      options: ["行动", "再等", "看状态"],
      hud: true
    };
  }

  function doTry(w, intent, fun, hard) {
    const t = intent.raw || "";
    if (/爱上我|喜欢我|做我女朋友|复合|原谅我了/.test(t)) {
      addMinutes(w, 2);
      return {
        paras: [
          "你可以走近一个人。",
          "不能直接宣布对方的心里已经改判。",
          "感情要由对方自己的经历、利害和判断长出来。现在这句，世界当它没发生。"
        ],
        options: ["改成一个可执行的行动", "发消息", "去找人", "处理吃住"],
        hud: true
      };
    }
    if (/入职成功|我有工作了|免房租|送钱/.test(t)) {
      return {
        paras: ["这些结果不能用一句话写进账本。你得走投递、见面、谈判、支付这些步骤。"],
        options: ["去找工作", "去谈房租", "自由行动"],
        hud: true
      };
    }
    if (/看余额|看钱|银行卡|状态/.test(t)) {
      return {
        paras: [
          `${fmtTime(w)}。你打开账户。`,
          `现金 ${money(w.cash)}。银行卡 ${money(w.bank)}。债务 ${money(w.debt)}。`,
          w.rentDueDays <= 3 ? `房租还在日程上。` : "这一眼不能当饭吃，但能避免你下一步乱花。"
        ],
        options: ["吃饭", "处理住处", "找工作", "找人"],
        hud: true
      };
    }
    addMinutes(w, fun ? 10 : hard ? 25 : 15);
    w.sleep = Math.max(0, w.sleep - 2);
    const nearby = w.present[0] ? w.present[0] + "还在这附近。" : "你周围暂时没有必须应答的人。";
    return {
      paras: [
        `${fmtTime(w)}。${w.location}。`,
        `你试着去做：${t}`,
        "世界按你的身份、钱、时间和别人是否在场，给了一个普通结果——有阻力，有余量，没有奇迹。",
        nearby
      ],
      options: suggest(w),
      hud: true
    };
  }

  function suggest(w) {
    const o = [];
    if (w.unresolved.some((x) => x.includes("房租") || x.includes("住"))) o.push("处理住处");
    if (w.npcs["乐瑶"] && w.npcs["乐瑶"].pending) o.push("回乐瑶电话");
    if (w.cash < 50) o.push("先解决下一顿");
    else o.push("去便利店");
    o.push("找工作/投简历");
    o.push("自由行动");
    return o.slice(0, 4);
  }

  function buildSave(w) {
    const people = Object.values(w.npcs).filter((n) => n.knowPlayer || n.rel.familiar > 0).map((n) => {
      return `人物：${n.name}\n当前关系：${relLabel(n.rel)}\n最近关键事件：${n.lastEvent || "无"}`;
    }).join("\n\n") || "无";
    return `【26岁·真彩存档 V2.1】
模式：${modeName()}
世界日期：${w.year}年${w.month}月${w.day}日
当前时间：${pad(w.hour)}:${pad(w.minute)}
当前位置：${w.location}
玩家身份：${w.player.name}｜${identityName()}｜${w.player.age}岁｜${w.player.gender || ""}
身体状态：${w.body < 40 ? "很差" : w.sleep < 20 ? "缺觉" : "尚可"}
现金：${money(w.cash)}
银行余额：${money(w.bank)}
债务：${money(w.debt)}（${w.debtTo || "无"}）
固定支出：饮食/交通/手机费
房租：${w.rentDueDays > 90 ? "不适用" : (w.rentDueDays + "天后 / " + money(w.rent))}
工作：${w.job}
关键物品：${(w.items || []).join("、") || "无"}

重要人物
${people}

未解决事项
- ${(w.unresolved.join("\n- ") || "无")}

已确认事实
- ${(w.confirmed.join("\n- ") || "无")}

未确认情报
- ${(w.unconfirmed.join("\n- ") || "无")}

已改变原著前提
- ${(w.changed.join("\n- ") || "无")}

当前世界线偏移
${w.offset}

待触发事件
- ${(w.events.map((e) => e.text).join("\n- ") || "无")}

未解决后果
- ${(w.unresolved.join("\n- ") || "无")}

最近5—10条关键事实
- ${(w.recent.join("\n- ") || "无")}

下一幕现场
- ${fmtTime(w)}，${w.location}。从你停下的地方继续。`;
  }

  function loadSave(text) {
    if (!text.includes("26岁·真彩存档")) return false;
    const grab = (label) => {
      const re = new RegExp(label + "：([^\\n]+)");
      return (text.match(re) || [])[1] || "";
    };
    const num = (s) => Number(String(s).replace(/[^\d.-]/g, "")) || 0;
    const date = grab("世界日期");
    const dm = date.match(/(\d{4})年(\d{1,2})月(\d{1,2})日/);
    const tm = grab("当前时间").match(/(\d{1,2}):(\d{2})/);
    if (!state.world) state.world = buildWorld();
    const w = state.world;
    if (dm) { w.year = +dm[1]; w.month = +dm[2]; w.day = +dm[3]; }
    if (tm) { w.hour = +tm[1]; w.minute = +tm[2]; }
    w.location = grab("当前位置") || w.location;
    w.cash = num(grab("现金"));
    w.bank = num(grab("银行余额"));
    w.debt = num(grab("债务"));
    w.job = grab("工作") || w.job;
    state.phase = "play";
    const locLine = (text.match(/下一幕现场\n- ([^\n]+)/) || [])[1];
    say(`存档已接上。\n\n${locLine || (fmtTime(w) + "，" + w.location)}\n\n原著默认剧情不会覆盖你已经留下的事实。从这里继续。`, [
      { label: "看眼前", value: "看眼前" },
      { label: "看状态", value: "看余额" }
    ]);
    setHud(hudText(w));
    persist();
    return true;
  }

  function submit(text) {
    const t = String(text || "").trim();
    if (!t) return;
    addMsg(t, "player");
    input.value = "";
    input.style.height = "auto";
    if (t.includes("26岁·真彩存档") && state.phase !== "mode") {
      loadSave(t);
      return;
    }
    if (state.phase === "mode") handleMode(t);
    else if (state.phase === "gate") handleGate(t);
    else if (state.phase === "takeover") handleTakeover(t);
    else if (state.phase === "customid") handleCustomId(t);
    else if (state.phase === "create") {
      state.create = parseCreate(t);
      enterWorld();
    } else if (state.phase === "play") {
      document.getElementById("send").textContent = "发送";
      if (/^保存$|^存档$|^生成存档$/.test(t)) {
        say(buildSave(state.world));
        return;
      }
      processPlay(t);
    }
  }

  function openLoad() {
    modal.hidden = false;
    modalTitle.textContent = "读档";
    modalText.value = "";
    modalText.placeholder = "粘贴【26岁·真彩存档 V2.1】";
  }

  function openSave() {
    if (!state.world) {
      say("还没有进入世界。先选择体验模式。");
      return;
    }
    modal.hidden = false;
    modalTitle.textContent = "存档（可复制）";
    modalText.value = buildSave(state.world);
  }

  chipsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn || !btn.dataset.value) return;
    e.preventDefault();
    submit(btn.dataset.value);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(input.value);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit(input.value);
    }
  });
  input.addEventListener("input", () => {
    input.style.height = "auto";
    input.style.height = Math.min(140, input.scrollHeight) + "px";
  });
  document.getElementById("btn-save").addEventListener("click", openSave);
  document.getElementById("btn-load").addEventListener("click", openLoad);
  document.getElementById("btn-new").addEventListener("click", () => {
    localStorage.removeItem("truecolor-v21");
    location.reload();
  });
  document.getElementById("modal-cancel").addEventListener("click", () => { modal.hidden = true; });
  document.getElementById("modal-ok").addEventListener("click", () => {
    const v = modalText.value.trim();
    modal.hidden = true;
    if (modalTitle.textContent.includes("读档") && v) loadSave(v);
  });

  boot();
})();
