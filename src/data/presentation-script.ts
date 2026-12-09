// Word-for-word script for the final presentation (about 7 minutes).
// Simple English (around IELTS 6) with a Chinese line under each sentence for practice.
// Used by the speaker notes on /presentation and exported to context/presentation/script.md.

export interface ScriptLine {
  en: string;
  zh: string;
}
export interface SlideScript {
  title: string;
  time: string; // suggested speaking time
  lines: ScriptLine[];
}

export const SCRIPT: SlideScript[] = [
  {
    title: "1 · PawNeighbor",
    time: "0:20",
    lines: [
      { en: "Hi everyone, I'm Viggo. Today I will show you PawNeighbor.", zh: "大家好，我是 Viggo。今天给大家介绍 PawNeighbor。" },
      {
        en: "It is an app that helps busy pet owners in Ottawa find a pet sitter they can trust, close to home.",
        zh: "这个 App 帮助渥太华忙碌的宠物主人，在家附近找到值得信任的宠物保姆。",
      },
      { en: "I will talk about my research, my design, my testing, and what I changed.", zh: "我会讲我的研究、设计、测试，以及我做了哪些修改。" },
    ],
  },
  {
    title: "2 · Research",
    time: "0:40",
    lines: [
      { en: "First, I talked to three pet owners: Emily, Jason and Sarah.", zh: "首先，我访谈了三位宠物主人：Emily、Jason 和 Sarah。" },
      { en: "All three said the same thing: trust is the most important.", zh: "三个人都说了同样的话：信任最重要。" },
      { en: "They want to see reviews, experience and ID checks before they choose a sitter.", zh: "在选保姆之前，他们想看到评价、经验和身份认证。" },
      { en: "Two of them also wanted a photo after each visit, to know their pets are OK.", zh: "其中两位还希望每次上门后能收到照片，确认宠物没事。" },
    ],
  },
  {
    title: "3 · Persona & scenario",
    time: "0:45",
    lines: [
      { en: "This is Maya. She is 30 and works in an office in Ottawa.", zh: "这是 Maya，30 岁，在渥太华上班。" },
      { en: "She has a cat called Milo and a small dog called Coco.", zh: "她养了一只猫叫 Milo，还有一只小狗叫 Coco。" },
      { en: "One day, her boss asks her to work late. Her friend can't help, so she needs someone to visit her pets tonight.", zh: "有一天老板让她加班，朋友也帮不了忙，她需要今晚找人上门照顾宠物。" },
      { en: "She needs someone she can trust, because she has to give them her home key.", zh: "她需要一个能信任的人，因为要把家门钥匙交给对方。" },
      { en: "So my main question was: how can Maya find a trusted sitter quickly, on her phone?", zh: "所以我的核心问题是：Maya 怎样才能用手机快速找到可信的保姆？" },
    ],
  },
  {
    title: "4 · Paper prototype & feedback",
    time: "0:50",
    lines: [
      { en: "Next, I drew a paper prototype with six screens, from search to the photo update.", zh: "接着我画了一个纸面原型，共 6 屏，从搜索一直到照片动态。" },
      { en: "Three classmates tested it and gave me feedback.", zh: "三位同学测试后给了我反馈。" },
      { en: "Rachel could not find the Book button easily, so now it stays at the bottom of the screen.", zh: "Rachel 不容易找到预约按钮，所以现在它固定在屏幕底部。" },
      { en: "Jack was not sure about the total price, so now I show the price, the fee and the total.", zh: "Jack 不清楚总价，所以现在会列出价格、服务费和总价。" },
      { en: "Elv did not know about photo updates, so now the app tells you about them early.", zh: "Elv 不知道有照片动态，所以现在 App 会更早告诉你。" },
    ],
  },
  {
    title: "5 · High-fidelity prototype",
    time: "0:45",
    lines: [
      { en: "After the paper test, I turned my sketches into a high-fidelity prototype. It is a website, so people can click through it.", zh: "纸面测试之后，我把草图做成了高保真原型。它是一个网站，大家可以直接点击操作。" },
      { en: "Here is the same sitter profile, on paper and in the final design.", zh: "这是同一个保姆资料页，左边是纸面草图，右边是最终设计。" },
      { en: "For the look, I tried four styles and chose a calm mint green. It feels fresh and safe, which matches the idea of trust.", zh: "视觉上我试了四种风格，选了安静的薄荷绿。它给人清新、安全的感觉，符合「信任」的主题。" },
      { en: "The logo is a simple, round paw. I checked the colour contrast, and all buttons and menus look the same.", zh: "Logo 是一个简单圆润的爪印。我检查了颜色对比度，所有按钮和菜单风格统一。" },
    ],
  },
  {
    title: "6 · Feedback from Jack",
    time: "0:45",
    lines: [
      { en: "In my first high-fidelity version, the home page had a big form with many options.", zh: "第一版高保真原型里，首页是一个选项很多的大表单。" },
      { en: "Jack said it was too complicated.", zh: "Jack 说太复杂了。" },
      { en: "So I changed it to a step-by-step search. It asks one simple question on each screen.", zh: "所以我改成了分步搜索，每一屏只问一个简单的问题。" },
      { en: "I also removed features that were not needed, like favourites and a big filter panel, to keep the app simple.", zh: "我还删掉了不需要的功能，比如收藏和复杂的筛选面板，让 App 保持简单。" },
      { en: "In testing, all five people found a sitter without help.", zh: "测试中，五个人都在没有帮助的情况下找到了保姆。" },
    ],
  },
  {
    title: "7 · Usability testing",
    time: "0:50",
    lines: [
      { en: "Then I tested the prototype with five people: two classmates and three people outside the class.", zh: "然后我请五个人测试了原型：两位同学和三位班外的人。" },
      { en: "Each person did two scenarios and seven tasks, and then filled in a SUS survey.", zh: "每人完成两个场景、七个任务，然后填写 SUS 问卷。" },
      { en: "I watched each person, wrote down what they did and said, and timed each task.", zh: "我观察每个人，记下他们做了什么、说了什么，并给每个任务计时。" },
      { en: "83% of the tasks were done without help, and the average SUS score was 76.5. This is above the average of 68.", zh: "83% 的任务不需要帮助就完成了，SUS 平均分 76.5，高于平均水平 68。" },
      { en: "But only two people found the photo update by themselves.", zh: "但只有两个人自己找到了照片动态。" },
    ],
  },
  {
    title: "8 · Problems & fixes",
    time: "0:50",
    lines: [
      { en: "Testing showed two big problems.", zh: "测试发现了两个主要问题。" },
      { en: "First, people could not find the photo update. They looked on the home page and in the messages.", zh: "第一，大家找不到照片动态，他们会去首页和消息里找。" },
      { en: "So now there is a clear “View care update” card on the home page, and a button in the chat.", zh: "所以现在首页上有一张醒目的「查看照护动态」卡片，聊天里也有按钮。" },
      { en: "Second, one person thought the price for one visit was the total price.", zh: "第二，有一个人把单次价格当成了总价。" },
      { en: "So now the total price is the biggest number, and it says the fee is included.", zh: "所以现在总价是最大的数字，并写明已含服务费。" },
    ],
  },
  {
    title: "9 · Live demo",
    time: "0:45",
    lines: [
      { en: "Now let me show you the app. It is 4:20 pm, and Maya has to work late.", zh: "现在给大家演示这个 App。现在是下午 4:20，Maya 要加班。" },
      { en: "She taps “Find a sitter” and answers three simple questions.", zh: "她点「Find a sitter」，回答三个简单的问题。" },
      { en: "Here is Alex. Maya can see his ID check, reviews and experience.", zh: "这是 Alex。Maya 可以看到他的身份认证、评价和经验。" },
      { en: "She books a visit and adds care notes. The total price is clear before she pays.", zh: "她预约一次上门，并写下照护说明。付款前总价一目了然。" },
      { en: "After the visit, a photo update card shows on the home page. Milo and Coco are OK.", zh: "上门结束后，首页会出现照片动态卡片。Milo 和 Coco 都很好。" },
    ],
  },
  {
    title: "10 · Maya's goals & what I learned",
    time: "0:45",
    lines: [
      { en: "So, does the app meet Maya's goals? Finding a trusted sitter and talking before booking worked well.", zh: "那么这个 App 满足 Maya 的目标吗？找到可信的保姆、预约前先沟通，这两点都做得很好。" },
      { en: "Knowing her pets are OK only partly worked, but I have already fixed it.", zh: "「确认宠物一切都好」只做到了一部分，不过我已经修改了。" },
      { en: "My biggest lesson: people outside the class found more problems than my classmates. Real users are very important.", zh: "我最大的收获是：班外的人比同学发现了更多问题，真实用户非常重要。" },
      { en: "Testing also taught me that even a small label can change how easy an app feels.", zh: "测试也让我明白，一个小小的标签就能影响 App 用起来是否容易。" },
      { en: "Next, I want to test the new design again and add a map to show where sitters are.", zh: "下一步，我想再测试一次新设计，并加一个地图显示保姆的位置。" },
    ],
  },
  {
    title: "11 · Thank you",
    time: "0:15",
    lines: [{ en: "Thank you for listening. I'm happy to answer any questions.", zh: "谢谢大家的聆听，欢迎提问。" }],
  },
];
