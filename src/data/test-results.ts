// Usability test results (Assignments 7 & 8), entered from the evaluator's session notes.
// Participants appear only as Tester 1–5 (names are kept privately, as promised in the NDA).
// Source: context/testing/results/all-testers.md (not published).

export type Result = "success" | "help" | "fail";
export interface RecordedTask {
  time: string;
  behaviors: string;
  thoughts: string;
  result: Result;
}
export interface RecordedSession {
  id: string;
  type: "Classmate" | "Not classmate";
  tasks: Record<"t1" | "t2" | "t3" | "t4" | "t5" | "t6" | "t7", RecordedTask>;
  sus: number[];
  notes: string;
}

const T = (time: string, behaviors: string, thoughts: string, result: Result): RecordedTask => ({ time, behaviors, thoughts, result });

export const TEST_RESULTS: RecordedSession[] = [
  {
    id: "Tester 1",
    type: "Classmate",
    tasks: {
      t1: T("0:38", "Used the tonight shortcut.", "Oh, this is easy.", "success"),
      t2: T("1:24", "Selected both pets and added instructions.", "Can I leave more details here?", "success"),
      t3: T("0:19", "Checked the price breakdown.", "Okay, I see the total.", "success"),
      t4: T("1:06", "Looked around the booking page before receiving a hint.", "Where can I see the photo?", "help"),
      t5: T("0:21", "Opened a sitter profile.", "I like the profile layout.", "success"),
      t6: T("0:35", "Opened the chat and typed a question.", "This is pretty straightforward.", "success"),
      t7: T("0:12", "Read the reply in the chat.", "Oh, that was quick.", "success"),
    },
    sus: [4, 2, 5, 1, 4, 2, 5, 1, 4, 1],
    notes: "The design looks clean and friendly. The booking process is easy to follow, but the care update could be more visible.",
  },
  {
    id: "Tester 2",
    type: "Classmate",
    tasks: {
      t1: T("0:29", "Completed the guided search quickly.", "The steps make sense.", "success"),
      t2: T("0:58", "Selected a sitter and completed the booking.", "That's pretty simple.", "success"),
      t3: T("0:14", "Read the total price.", "Is everything included?", "success"),
      t4: T("0:42", "Opened the booking and found the update.", "Nice, there's a checklist too.", "success"),
      t5: T("0:16", "Selected a sitter from the results.", "I can see their reviews here.", "success"),
      t6: T("0:28", "Sent a message from the profile.", "It's like a normal chat app.", "success"),
      t7: T("0:09", "Read the reply.", "Yeah, I got it.", "success"),
    },
    sus: [3, 2, 5, 1, 4, 2, 5, 1, 4, 1],
    notes: "The navigation is simple. It would be nice to have a map showing how far away each sitter is.",
  },
  {
    id: "Tester 3",
    type: "Not classmate",
    tasks: {
      t1: T("1:02", "Compared several sitter profiles.", "How do I know which one is better?", "success"),
      t2: T("2:08", "Hesitated when selecting the booking time and needed a hint.", "Is this the time they arrive?", "help"),
      t3: T("0:32", "Read the price details twice.", "Okay, so that's the final price.", "success"),
      t4: T("1:27", "Looked in Messages first and needed a hint.", "I thought the photo would be in the chat.", "help"),
      t5: T("0:24", "Opened a sitter profile.", "I'd probably read the reviews first.", "success"),
      t6: T("0:46", "Typed and sent a question.", "I'd ask about their experience with cats.", "success"),
      t7: T("0:18", "Checked the chat reply.", "Okay, good.", "success"),
    },
    sus: [4, 3, 4, 2, 4, 2, 4, 3, 3, 2],
    notes: "The app looks good, but some parts are not immediately obvious. More information about sitter experience and verification would help build trust.",
  },
  {
    id: "Tester 4",
    type: "Not classmate",
    tasks: {
      t1: T("0:47", "Used the verified sitter filter.", "I'd rather choose someone verified.", "success"),
      t2: T("1:36", "Read the sitter's profile and added care instructions.", "I want to make sure they don't let my cat out.", "success"),
      t3: T("0:23", "Checked the booking total.", "That's clear enough.", "success"),
      t4: T("0:38", "Found the photo and care checklist.", "I really like this part.", "success"),
      t5: T("0:19", "Opened a sitter profile and read reviews.", "The reviews are important to me.", "success"),
      t6: T("0:42", "Sent a question about the cat.", "I'd definitely ask before booking.", "success"),
      t7: T("0:49", "Returned to the profile and needed a hint to reopen the chat.", "Where did my message go?", "help"),
    },
    sus: [5, 2, 4, 1, 4, 2, 4, 2, 4, 2],
    notes: "The colors feel warm and friendly. The photo updates are reassuring. I would prefer to talk to the sitter before letting them into my home.",
  },
  {
    id: "Tester 5",
    type: "Not classmate",
    tasks: {
      t1: T("0:56", "Compared sitters by price and availability.", "Can I sort by distance?", "success"),
      t2: T("1:48", "Completed the booking after reviewing the details.", "There are quite a few steps.", "success"),
      t3: T("0:51", "Looked at the service price instead of the total and needed a hint.", "Is that per visit or for everything?", "help"),
      t4: T("1:35", "Checked Home and Messages but did not find the update.", "I'm not sure where to look.", "fail"),
      t5: T("0:17", "Opened a sitter profile.", "Pretty standard layout.", "success"),
      t6: T("0:31", "Opened the chat and sent a message.", "This part is easy.", "success"),
      t7: T("0:14", "Found the reply in the conversation.", "Okay, that works.", "success"),
    },
    sus: [3, 3, 4, 2, 3, 3, 4, 2, 3, 2],
    notes: "The main idea is easy to understand. The booking process could be shorter, and the photo update should be easier to find.",
  },
];

/** Findings → improvements, from the evaluator's analysis. */
export const KEY_FINDINGS: {
  finding: string;
  findingZh: string;
  improvement: string;
  improvementZh: string;
  priority: "High" | "Medium";
  evidence: string;
  /** Done = implemented in the prototype after testing. */
  done?: { en: string; zh: string };
}[] = [
  {
    finding: "Care updates are difficult to find.",
    findingZh: "照护动态不好找。",
    improvement: "Add a visible View Care Update button.",
    improvementZh: "加一个显眼的「查看照护动态」按钮。",
    priority: "High",
    evidence: "T4: 2/5 without help (Testers 1, 3 needed a hint; Tester 5 failed)",
    done: {
      en: "Done: a highlighted “View care update” card now appears at the top of Home and on the booking, and the sitter’s message in chat links straight to the update.",
      zh: "已完成：首页顶部和预约详情里都会出现醒目的「查看照护动态」卡片，保姆在聊天里发的消息也能直接点进照护动态。",
    },
  },
  {
    finding: "Some users are unsure about the total price.",
    findingZh: "有些用户不确定总价是多少。",
    improvement: "Make the final price more prominent.",
    improvementZh: "让最终价格更醒目。",
    priority: "High",
    evidence: "T3: Tester 5 needed a hint; Tester 2 asked “Is everything included?”",
    done: {
      en: "Done: “Total you pay” is now the largest line of the price box (“1 visit · service fee included · nothing else to pay”), the footer says “incl. $3 fee”, and Book shows “$28/visit”.",
      zh: "已完成：「你需支付的总额」现在是价格区最醒目的一行（「1 次上门 · 已含服务费 · 没有其他费用」），底部写明「含 $3 服务费」，预约按钮显示「$28/次」。",
    },
  },
  {
    finding: "Users want more information about sitters.",
    findingZh: "用户想了解更多保姆信息。",
    improvement: "Improve verification and experience details.",
    improvementZh: "完善认证和经验信息。",
    priority: "Medium",
    evidence: "Tester 3: “How do I know which one is better?”",
  },
  {
    finding: "Users want to compare sitter locations.",
    findingZh: "用户想比较保姆的位置。",
    improvement: "Add distance sorting and a map view.",
    improvementZh: "增加按距离排序和地图视图。",
    priority: "Medium",
    evidence: "Tester 5: “Can I sort by distance?”; Tester 2 suggested a map",
  },
  {
    finding: "Returning to conversations can be confusing.",
    findingZh: "回到之前的对话不太直观。",
    improvement: "Improve access to existing conversations.",
    improvementZh: "让已有对话更容易找到。",
    priority: "Medium",
    evidence: "T7: Tester 4 needed a hint — “Where did my message go?”",
  },
];

export function susScoreOf(sus: number[]): number {
  return sus.reduce((a, v, i) => a + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5;
}
