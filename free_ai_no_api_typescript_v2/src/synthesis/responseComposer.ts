import { ScoredPassage } from "../core/types";
import { TextAnalyzer } from "../core/textAnalyzer";

export class ResponseComposer {
  private analyzer = new TextAnalyzer();

  compose(query: string, passages: ScoredPassage[]): { text: string; topics: string[]; dynamic: boolean } {
    if (passages.length === 0) {
      const tokens = this.analyzer.tokens(query);
      const focus = tokens.slice(0, 6).join(" ");
      return {
        text: focus
          ? `Chua co du lieu tri thuc khop truc tiep cho "${focus}". Ban co the bo sung them muc moi vao config/kb.json.`
          : "Vui long nhap noi dung can trao doi.",
        topics: [],
        dynamic: true,
      };
    }

    const uniqueFacts: string[] = [];
    const seen = new Set<string>();
    const topics = new Set<string>();

    for (const p of passages) {
      topics.add(p.topic);
      if (!seen.has(p.fact)) {
        seen.add(p.fact);
        uniqueFacts.push(p.fact);
      }
    }

    const topicList = Array.from(topics);
    if (uniqueFacts.length === 1 && (topicList[0] === "chao hoi" || topicList[0] === "tac gia")) {
      return {
        text: uniqueFacts[0],
        topics: topicList,
        dynamic: false,
      };
    }

    const lines = uniqueFacts.map((f, i) => `${i + 1}. ${f}`);
    return {
      text: lines.join("\n"),
      topics: topicList,
      dynamic: true,
    };
  }
}
