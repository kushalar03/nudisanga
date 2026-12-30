import { describe, expect, it } from "vitest";
import { pilotConversations } from "../content/pilot-conversations";
import {
  matchSpokenReply,
  spokenReplies,
  type SpokenReply,
} from "../content/spoken-replies";

const greeting = spokenReplies.hello!;
const tea = spokenReplies.tea!;
const checkSpokenReply = (
  reply: SpokenReply,
  heard: { text: string; confidence: number },
) => matchSpokenReply(reply, heard).status;

describe("Kannada spoken replies", () => {
  it("checks the quantity, drink and bill request in Order for two", () => {
    const [order, bill] = pilotConversations["order-quantity"]!;
    const reply = (text: string) => ({ text, confidence: 0.95 });

    expect(matchSpokenReply(order.reply, reply("ಎರಡು ಕಾಫಿ ಕೊಡಿ."))).toEqual({
      status: "accepted",
      answer: "order-quantity-reply",
    });
    expect(checkSpokenReply(order.reply, reply("ನಮಗೆ ಎರಡು ಕಾಫಿ ಬೇಕು"))).toBe(
      "accepted",
    );
    expect(checkSpokenReply(order.reply, reply("ಒಂದು ಕಾಫಿ ಕೊಡಿ"))).toBe(
      "retry",
    );
    expect(checkSpokenReply(order.reply, reply("ಎರಡು ಚಹಾ ಕೊಡಿ"))).toBe("retry");
    expect(checkSpokenReply(bill.reply, reply("ದಯವಿಟ್ಟು ಬಿಲ್ ಕೊಡಿ"))).toBe(
      "accepted",
    );
    expect(checkSpokenReply(bill.reply, reply("ಎರಡು ಕಾಫಿ ಕೊಡಿ"))).toBe("retry");
  });

  it("accepts the lesson reply and conversational spelling variants", () => {
    expect(
      checkSpokenReply(greeting, { text: "ಚೆನ್ನಾಗಿದ್ದೇನೆ.", confidence: 0.93 }),
    ).toBe("accepted");
    expect(
      checkSpokenReply(greeting, { text: "ಚನ್ನಾಗ ಇದ್ದೇನೆ", confidence: 0.9 }),
    ).toBe("accepted");
    expect(
      checkSpokenReply(tea, {
        text: "ಸಕ್ಕರೆ ಬೇಡ, ಧನ್ಯವಾದಗಳು.",
        confidence: 0.92,
      }),
    ).toBe("accepted");
  });

  it("distinguishes accepting sugar from declining it", () => {
    expect(
      checkSpokenReply(tea, { text: "ಸಕ್ಕರೆ ಬೇಕು", confidence: 0.98 }),
    ).toBe("retry");
    expect(
      checkSpokenReply(tea, { text: "ಬೇಡ, ಸಕ್ಕರೆ ಬೇಕು", confidence: 0.98 }),
    ).toBe("retry");
  });

  it("does not score silence, unsupported text, or uncertain recognition", () => {
    expect(checkSpokenReply(tea, { text: "", confidence: 0 })).toBe("unclear");
    expect(checkSpokenReply(tea, { text: "No thanks", confidence: 0.98 })).toBe(
      "unclear",
    );
    expect(checkSpokenReply(tea, { text: "ಬೇಡ", confidence: 0.42 })).toBe(
      "unclear",
    );
  });

  it("routes either sugar preference to the matching Kannada acknowledgment", () => {
    const turn = pilotConversations.tea![0];
    const withSugar = matchSpokenReply(turn.reply, {
      text: "ಸ್ವಲ್ಪ ಸಕ್ಕರೆ ಹಾಕಿ",
      confidence: 0.9,
    });
    const withoutSugar = matchSpokenReply(turn.reply, {
      text: "ಸಕ್ಕರೆ ಹಾಕಬೇಡಿ",
      confidence: 0.9,
    });
    expect(withSugar).toEqual({ status: "accepted", answer: "yesSugar" });
    expect(withoutSugar).toEqual({ status: "accepted", answer: "noThanks" });
    expect(turn.followUps).toMatchObject({
      yesSugar: "withSugar",
      noThanks: "withoutSugar",
    });
    expect(
      checkSpokenReply(turn.reply, {
        text: "ಬೇಡ ಸಕ್ಕರೆ ಬೇಕು",
        confidence: 0.9,
      }),
    ).toBe("retry");
  });

  it("scopes the accepted replies to the current conversation turn", () => {
    const [, hometown, closing] = pilotConversations.hello!;
    const [, water, payment] = pilotConversations.tea!;
    const cityReply = { text: "ಬೆಂಗಳೂರಿನಿಂದ", confidence: 0.9 };
    const waterReply = { text: "ಒಂದು ಗ್ಲಾಸು ನೀರು ಕೊಡಿ", confidence: 0.9 };
    expect(checkSpokenReply(hometown.reply, cityReply)).toBe("accepted");
    expect(checkSpokenReply(closing.reply, cityReply)).toBe("retry");
    expect(checkSpokenReply(water.reply, waterReply)).toBe("accepted");
    expect(checkSpokenReply(payment.reply, waterReply)).toBe("retry");
    expect(
      checkSpokenReply(payment.reply, {
        text: "ಇಗೋ ಇಪ್ಪತ್ತು ರೂಪಾಯಿ",
        confidence: 0.9,
      }),
    ).toBe("accepted");
  });

  it("accepts a short introduction and routes to Ravi's introduction", () => {
    const [name, , closing] = pilotConversations.introductions!;
    const heardName = { text: "ನಾನು ಆಶಾ.", confidence: 0.9 };
    const matched = matchSpokenReply(name.reply, heardName);
    expect(matched).toEqual({
      status: "accepted",
      answer: "introductions-reply",
    });
    expect(name.followUps?.["introductions-reply"]).toBe("mitraIntroducesRavi");
    expect(checkSpokenReply(closing.reply, heardName)).toBe("retry");
  });

  it("distinguishes hometown, current city, and describing Mysuru", () => {
    const [origin, currentCity, opinion] = pilotConversations.hometown!;
    const fromMysuru = { text: "ನಾನು ಮೈಸೂರಿನವಳು.", confidence: 0.9 };
    const liveInBengaluru = {
      text: "ಈಗ ಬೆಂಗಳೂರಲ್ಲಿ ವಾಸ ಮಾಡ್ತೀನಿ.",
      confidence: 0.9,
    };
    const describingMysuru = { text: "ಮೈಸೂರು ಚೆನ್ನಾಗಿದೆ.", confidence: 0.9 };
    expect(checkSpokenReply(origin.reply, fromMysuru)).toBe("accepted");
    expect(checkSpokenReply(currentCity.reply, liveInBengaluru)).toBe(
      "accepted",
    );
    expect(checkSpokenReply(opinion.reply, describingMysuru)).toBe("accepted");
    expect(checkSpokenReply(origin.reply, liveInBengaluru)).toBe("retry");
    expect(checkSpokenReply(currentCity.reply, fromMysuru)).toBe("retry");
    expect(
      checkSpokenReply(opinion.reply, { ...describingMysuru, confidence: 0.2 }),
    ).toBe("unclear");
  });
});
