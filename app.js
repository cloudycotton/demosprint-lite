const form = document.querySelector("#lead-form");
const idle = document.querySelector("#result-idle");
const result = document.querySelector("#result-content");
const scorePill = document.querySelector("#score-pill");
const resultKicker = document.querySelector("#result-kicker");
const resultAction = document.querySelector("#result-action");
const resultSummary = document.querySelector("#result-summary");
const resultSteps = document.querySelector("#result-steps");
const resultBoundary = document.querySelector("#result-boundary");
const resultBrief = document.querySelector("#result-brief");
const copyBrief = document.querySelector("#copy-brief");

const outcomes = {
  demo: {
    kicker: "Demo-worthy",
    action: "Build one focused direction.",
    summary:
      "The opportunity is specific enough to justify a small visual response. Keep it bounded and pair it with scope, timing, and price.",
    steps: [
      "Choose one business problem and one primary page flow.",
      "Customize one direction instead of presenting a menu of concepts.",
      "Send the demo with a fixed next step, scope boundary, timeline, and price.",
    ],
    boundary:
      "Do not turn the demo into unpaid production work. Use placeholder or licensed assets and label the concept honestly.",
    response:
      "I have enough context to show one focused direction. I will keep it to the core page flow and pair it with a defined scope, timeline, and price so you can react to something concrete.",
  },
  discovery: {
    kicker: "Discovery first",
    action: "Clarify before you design.",
    summary:
      "There is a credible opportunity, but one or two commercial facts are still weak. A short discovery step is cheaper than guessing in code.",
    steps: [
      "Confirm the decision-maker, budget range, and primary business goal.",
      "Ask what must change for the project to be considered successful.",
      "Offer a demo only after the missing commercial fact becomes concrete.",
    ],
    boundary:
      "Do not compensate for missing information with extra concepts. More design cannot fix an unqualified opportunity.",
    response:
      "Before I design a direction, I want to confirm the decision path, budget range, and the single business outcome this project needs to improve. Once those are clear, I can recommend the smallest useful next step.",
  },
  ballpark: {
    kicker: "Ballpark only",
    action: "Send a range, not a demo.",
    summary:
      "The lead has some potential, but there is not enough evidence to justify custom design work. Use a range to expose fit before investing more time.",
    steps: [
      "Send a concise scope range with assumptions and exclusions.",
      "Ask for a reply confirming budget fit and decision access.",
      "Move to discovery only if the prospect answers the commercial questions.",
    ],
    boundary:
      "Do not send a polished proposal to create momentum that the buyer has not demonstrated.",
    response:
      "Based on the current information, projects of this shape usually fall within a range rather than a fixed quote. If that range is viable, the next step is a short discovery call to confirm scope and decision criteria.",
  },
  pause: {
    kicker: "Pause",
    action: "Qualify or decline.",
    summary:
      "The opportunity is too early or too vague for unpaid design work. Protect your time and make the prospect supply the next piece of evidence.",
    steps: [
      "Ask for the business goal, budget range, decision-maker, and timeline.",
      "Provide one relevant portfolio example instead of custom work.",
      "Close the loop if the prospect cannot answer the qualifying questions.",
    ],
    boundary:
      "Do not build a free concept to rescue a conversation with no budget, authority, urgency, or clear problem.",
    response:
      "I can recommend a useful next step once I know the business goal, budget range, decision-maker, and target timeline. Without those details, a custom concept would be premature.",
  },
};

function getOutcome(data) {
  let score =
    Number(data.dealStage) +
    Number(data.budget) +
    Number(data.decisionMaker) +
    Number(data.problemClarity) +
    Number(data.timeline) +
    Number(data.assets);

  const hardCaps = [];

  if (data.decisionMaker === "0") {
    hardCaps.push(14);
  }

  if (data.budget === "0") {
    hardCaps.push(14);
  }

  if (data.dealStage === "0" && data.problemClarity === "0") {
    hardCaps.push(7);
  }

  if (hardCaps.length) {
    score = Math.min(score, ...hardCaps);
  }

  if (score >= 22) {
    return { score, key: "demo" };
  }

  if (score >= 15) {
    return { score, key: "discovery" };
  }

  if (score >= 8) {
    return { score, key: "ballpark" };
  }

  return { score, key: "pause" };
}

function buildBrief(data, outcome, score) {
  return [
    `PROJECT: ${data.projectType}`,
    `QUALIFICATION SCORE: ${score}/25`,
    `RECOMMENDED MOVE: ${outcome.action}`,
    "",
    "RESPONSE STARTER",
    outcome.response,
    "",
    "BOUNDARY",
    outcome.boundary,
    "",
    "This is a decision aid, not a prediction of approval, sales, or income.",
  ].join("\n");
}

function renderResult(data) {
  const { score, key } = getOutcome(data);
  const outcome = outcomes[key];

  scorePill.textContent = `${score} / 25`;
  resultKicker.textContent = outcome.kicker;
  resultAction.textContent = outcome.action;
  resultSummary.textContent = outcome.summary;
  resultBoundary.textContent = outcome.boundary;
  resultBrief.textContent = buildBrief(data, outcome, score);

  resultSteps.replaceChildren(
    ...outcome.steps.map((step) => {
      const item = document.createElement("li");
      item.textContent = step;
      return item;
    }),
  );

  idle.hidden = true;
  result.hidden = false;

  if (window.matchMedia("(max-width: 920px)").matches) {
    result.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!form.reportValidity()) {
    return;
  }

  const data = Object.fromEntries(new FormData(form).entries());
  renderResult(data);
});

copyBrief.addEventListener("click", async () => {
  const text = resultBrief.textContent;

  try {
    await navigator.clipboard.writeText(text);
    copyBrief.textContent = "Copied";
  } catch {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    copyBrief.textContent = "Copied";
  }

  window.setTimeout(() => {
    copyBrief.textContent = "Copy brief";
  }, 1600);
});
