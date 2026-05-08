// Real scripts and templates for the conversations people freeze on.
// This is the "hard part" of doing the work - what to actually say.

export interface ScriptTemplate {
  id: string;
  category: string;
  title: string;
  context: string;
  body: string;
  notes?: string;
}

export const scripts: ScriptTemplate[] = [
  {
    id: "hr_401k",
    category: "financial",
    title: "Email HR about your 401(k) match",
    context: "If your benefits portal is confusing or you don't even know if you have a 401(k). Send to your HR generalist or benefits team.",
    body: `Subject: Quick question about retirement benefits

Hi [name],

I'd like to make sure I'm getting the full company match on the 401(k). Could you point me to the benefits portal and confirm:

1. The current employer match percentage
2. The minimum employee contribution required to get the full match
3. The vesting schedule
4. Whether there's a default investment fund I'm currently in

If easier, I'm happy to grab 10 minutes on your calendar.

Thanks,
[your name]`,
    notes: "Don't apologize for asking. This is a normal benefits question and HR teams handle it constantly.",
  },
  {
    id: "raise_request",
    category: "career",
    title: "Email your manager to start the raise conversation",
    context: "When you've quietly outperformed but haven't been formally recognized. Time it before review cycles, not during.",
    body: `Subject: Time to discuss compensation

Hi [manager],

I've been thinking about the work I've taken on this year and I'd like to set up time to discuss compensation. I want to come prepared - if you can let me know what info would be useful from my side (specific projects, scope changes, comparable roles), I'll have it ready.

Could we grab 30 minutes next week?

Thanks,
[your name]`,
    notes: "Don't make the case in the email. The email is to schedule the conversation. Make the case in the meeting with specific dollar impact.",
  },
  {
    id: "parent_estate",
    category: "legal",
    title: "Talk to your parents about their estate documents",
    context: "Most people put this off until it's too late. The conversation is uncomfortable for ten minutes and then surprisingly productive.",
    body: `Hey [Mom/Dad], I want to ask you something a little serious. I'm not worrying about anything - I'm just realizing that if something happened, I wouldn't actually know where to start. Do you have a will set up, and do you know where your important documents are kept?

If yes - awesome. Is there a place where you keep them, or someone besides you who knows where they are?

If not - no judgment. I just looked into it for myself and it took less than an hour to do online. I can send you what I used.

I love you. This is just one of those things I'd rather know about than not know about.`,
    notes: "Send as a text or have it in person. NOT email - feels too formal and gets ignored. Frame it as 'I'm doing this too' not 'you should do this'.",
  },
  {
    id: "network_reconnect",
    category: "career",
    title: "LinkedIn message to reconnect with a former colleague",
    context: "The 'we should grab coffee' message that actually gets a response.",
    body: `Hey [name] - was just thinking about you. I saw [specific recent thing they did or shared] and remembered how much I appreciated working with you on [specific project].

How's everything going? Would love to catch up if you're around. Coffee, virtual or otherwise.

[your name]`,
    notes: "ALWAYS reference something specific. Generic 'how are you' messages get ignored. The 30 seconds of LinkedIn stalking pays off.",
  },
  {
    id: "subscription_cancel",
    category: "financial",
    title: "Cancellation script for retention agents",
    context: "When you call to cancel and they put you on with someone trained to keep you.",
    body: `"Hi, I'm calling to cancel my [service]. I've already decided. I'm not looking for a discount or a different plan - I just need to confirm cancellation and that there will be no further charges. Can you process that for me?"

If they push: "I appreciate the offer but I've made my decision. Please process the cancellation."

If they keep pushing: "I want to be respectful of both our time. Please cancel the account, send me a confirmation email, and end the call."`,
    notes: "Retention agents are evaluated on save rates. They will offer 50% off, free months, anything. If you don't actively use it, take the discount and use it OR cancel firmly. The middle ground is how subscriptions accumulate.",
  },
  {
    id: "medical_bill",
    category: "health",
    title: "Phone script: pushing back on a surprise medical bill",
    context: "When you get a bill that's way higher than you expected. About 60% of medical bill negotiations succeed.",
    body: `"Hi, I'm calling about an account/bill. The amount on the bill is higher than I expected based on my insurance plan. Can you help me understand:

1. Was this run through my insurance? Can you confirm the date and what processed?
2. Was there an out-of-network charge? If so, was I notified before the service?
3. What's your standard cash discount rate if I pay this in full today?
4. Do you have a financial assistance or hardship program?

I'm not trying to avoid paying. I'm trying to make sure the bill is right and I'm getting the rate I should be getting."`,
    notes: "Be polite. Hospital billing teams are not the same as the doctors. They have discretion and use it. Asking about hardship is not embarrassing - it's a category their billing system has a button for.",
  },
  {
    id: "introduce_partner_to_finances",
    category: "growth",
    title: "How to start the 'shared finances' conversation with a partner",
    context: "The conversation most couples avoid until it explodes. Going first signals safety.",
    body: `"Hey - I want to share something. I just took a 'how ready is your life' kind of assessment and one of the things it surfaced is that I haven't really thought through what would happen with my money / accounts / bills if something happened to me. I want to fix that.

I think it would be good if we both knew - even at a high level - what each of us has, where it lives, and what would happen if one of us couldn't handle things for a while.

Not a serious financial review. Just so neither of us is in the dark. Want to do it together this weekend?"`,
    notes: "Don't lead with judgment about their habits. Lead with your own gap. People match the energy you bring.",
  },
];

export function getScriptsForCategory(categoryId: string): ScriptTemplate[] {
  return scripts.filter((s) => s.category === categoryId);
}
