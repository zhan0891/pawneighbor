# PawNeighbor presentation script — edit me
#
# How to edit:
#  - Each slide starts with "## " + title + " | " + time. Keep the 11 slides in order.
#  - Each English sentence is one line starting with "- ".
#  - The Chinese line under it starts with "  > " (optional, only used in the printable PDF).
#  - Lines starting with "#" (one #) are comments and are ignored.
#  - Save the file; the presentation page updates by itself.

## 1 · PawNeighbor | 0:20
- Hi everyone, I'm Viggo. Today I will show you PawNeighbor.
  > 大家好，我是 Viggo。今天给大家介绍 PawNeighbor。
- It is an app that helps busy pet owners in Ottawa find a pet sitter they can trust, close to home.
  > 这个 App 帮助渥太华忙碌的宠物主人，在家附近找到值得信任的宠物保姆。
- I will talk about my research, my design, my testing, and what I changed.
  > 我会讲我的研究、设计、测试，以及我做了哪些修改。

## 2 · Research | 0:40
- First, I talked to three pet owners: Emily, Jason and Sarah.
  > 首先，我访谈了三位宠物主人：Emily、Jason 和 Sarah。
- All three said the same thing: trust is the most important.
  > 三个人都说了同样的话：信任最重要。
- They want to see reviews, experience and ID checks before they choose a sitter.
  > 在选保姆之前，他们想看到评价、经验和身份认证。
- Two of them also wanted a photo after each visit, to know their pets are OK.
  > 其中两位还希望每次上门后能收到照片，确认宠物没事。

## 3 · Persona & scenario | 0:45
- This is Maya. She is 30 and works in an office in Ottawa.
  > 这是 Maya，30 岁，在渥太华上班。
- She has a cat called Milo and a small dog called Coco.
  > 她养了一只猫叫 Milo，还有一只小狗叫 Coco。
- One day, her boss asks her to work late. Her friend can't help, so she needs someone to visit her pets tonight.
  > 有一天老板让她加班，朋友也帮不了忙，她需要今晚找人上门照顾宠物。
- She needs someone she can trust, because she has to give them her home key.
  > 她需要一个能信任的人，因为要把家门钥匙交给对方。
- So my main question was: how can Maya find a trusted sitter quickly, on her phone?
  > 所以我的核心问题是：Maya 怎样才能用手机快速找到可信的保姆？

## 4 · Paper prototype & feedback | 0:50
- Next, I drew a paper prototype with six screens, from search to the photo update.
  > 接着我画了一个纸面原型，共 6 屏，从搜索一直到照片动态。
- Three people tested it and gave me feedback: my classmates Rachel and Jack, and Elv.
  > 三个人测试后给了我反馈：我的同学 Rachel 和 Jack，还有 Elv。
- Rachel could not find the Book button easily, so now it stays at the bottom of the screen.
  > Rachel 不容易找到预约按钮，所以现在它固定在屏幕底部。
- Jack was not sure about the total price, so now I show the price, the fee and the total.
  > Jack 不清楚总价，所以现在会列出价格、服务费和总价。
- Elv did not know about photo updates, so now the app tells you about them early.
  > Elv 不知道有照片动态，所以现在 App 会更早告诉你。

## 5 · High-fidelity prototype | 1:00
- After the paper test, I turned my sketches into a high-fidelity prototype. I built it as a website with Claude Code, an AI coding tool.
  > 纸面测试之后，我把草图做成了高保真原型。我用 AI 编程工具 Claude Code 把它做成了一个网站。
- Here is the same sitter profile, on paper and in the final design.
  > 这是同一个保姆资料页，左边是纸面草图，右边是最终设计。
- For the look, I tried four styles and chose a calm mint green. It feels fresh and safe, which matches the idea of trust.
  > 视觉上我试了四种风格，选了安静的薄荷绿。它给人清新、安全的感觉，符合「信任」的主题。
- I also made a design system page. It shows my logo, colours, text styles and components, like buttons and menus.
  > 我还做了一个设计系统页面，里面有 logo、颜色、文字样式和组件，比如按钮和菜单。
- Every screen uses the same parts, so the app looks the same everywhere and the text is easy to read.
  > 每个页面都用同一套组件，所以整个 App 风格统一，文字也容易看清。

## 6 · Feedback from Jack | 0:45
- In my first high-fidelity version, the home page had a big form with many options.
  > 第一版高保真原型里，首页是一个选项很多的大表单。
- Jack said it was too complicated.
  > Jack 说太复杂了。
- So I changed it to a step-by-step search. It asks one simple question on each screen.
  > 所以我改成了分步搜索，每一屏只问一个简单的问题。
- I also removed features that were not needed, like favourites and a big filter panel, to keep the app simple.
  > 我还删掉了不需要的功能，比如收藏和复杂的筛选面板，让 App 保持简单。
- In testing, all five people found a sitter without help.
  > 测试中，五个人都在没有帮助的情况下找到了保姆。

## 7 · Usability testing | 0:40
- Then I tested the prototype with five people: two classmates and three people outside the class.
  > 然后我请五个人测试了原型：两位同学和三位班外的人。
- Each person did two scenarios and seven tasks, and then filled in a SUS survey.
  > 每人完成两个场景、七个任务，然后填写 SUS 问卷。
- 83% of the tasks were done without help, and the average SUS score was 76.5. This is above the average of 68.
  > 83% 的任务不需要帮助就完成了，SUS 平均分 76.5，高于平均水平 68。
- But only two people found the photo update by themselves.
  > 但只有两个人自己找到了照片动态。

## 8 · Problems & fixes | 0:50
- Testing showed two big problems.
  > 测试发现了两个主要问题。
- First, people could not find the photo update. They looked on the home page and in the messages.
  > 第一，大家找不到照片动态，他们会去首页和消息里找。
- So now there is a clear “View care update” card on the home page, and a button in the chat.
  > 所以现在首页上有一张醒目的「查看照护动态」卡片，聊天里也有按钮。
- Second, one person thought the price for one visit was the total price.
  > 第二，有一个人把单次价格当成了总价。
- So now the total price is the biggest number, and it says the fee is included.
  > 所以现在总价是最大的数字，并写明已含服务费。

## 9 · Live demo | 0:45
- Now let me show you the app. It is 4:20 pm, and Maya has to work late.
  > 现在给大家演示这个 App。现在是下午 4:20，Maya 要加班。
- She taps “Find a sitter” and answers three simple questions.
  > 她点「Find a sitter」，回答三个简单的问题。
- Here is Alex. Maya can see his ID check, reviews and experience.
  > 这是 Alex。Maya 可以看到他的身份认证、评价和经验。
- She books a visit and adds care notes. The total price is clear before she pays.
  > 她预约一次上门，并写下照护说明。付款前总价一目了然。
- After the visit, a photo update card shows on the home page. Milo and Coco are OK.
  > 上门结束后，首页会出现照片动态卡片。Milo 和 Coco 都很好。

## 10 · Maya's goals & what I learned | 0:35
- So, does the app meet Maya's goals? Finding a trusted sitter and talking before booking worked well.
  > 那么这个 App 满足 Maya 的目标吗？找到可信的保姆、预约前先沟通，这两点都做得很好。
- Knowing her pets are OK only partly worked, but I have already fixed it.
  > 「确认宠物一切都好」只做到了一部分，不过我已经修改了。
- My biggest lesson: people outside the class found more problems than my classmates. Real users are very important.
  > 我最大的收获是：班外的人比同学发现了更多问题，真实用户非常重要。
- Next, I want to test the new design again and add a map to show where sitters are.
  > 下一步，我想再测试一次新设计，并加一个地图显示保姆的位置。

## 11 · Thank you | 0:15
- Thank you for listening. I'm happy to answer any questions.
  > 谢谢大家的聆听，欢迎提问。
