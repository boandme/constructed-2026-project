import type { Params } from "./bayes";

export interface Scenario extends Params {
  key: string;
  domain: string;
  title: string;
  story: string;
  condition: string;
  test: string;
  twist?: "second-test";
  /** the predict question, when "Someone gets a positive <test>" doesn't fit (an email is flagged, not a person) */
  question?: string;
  /** what is being tested, when it isn't people */
  unit?: "emails";
}

/** Illustrative numbers chosen for teaching; not the performance of any specific real test. */
export const SCENARIOS: Scenario[] = [
  { key: "screening", domain: "Cancer screening", title: "A routine screening test", story: "In a screening programme, 1% of the people screened have the cancer. The test detects 90% of cancers, and it correctly clears 91% of people without cancer.", condition: "has the cancer", test: "screening test", prev: 0.01, sens: 0.9, spec: 0.91 },
  { key: "rapid", domain: "Infectious disease", title: "A rapid antigen test", story: "During a quiet period, 2% of people coming to a clinic with mild symptoms are infected. The rapid test detects 80% of infections and correctly clears 98% of people who aren't infected.", condition: "is infected", test: "rapid test", prev: 0.02, sens: 0.8, spec: 0.98 },
  { key: "drug", domain: "Workplace", title: "A workplace drug screen", story: "At a large company, 5% of employees used the drug in the past week. The screen detects 95% of users and correctly clears 90% of non-users.", condition: "used the drug", test: "drug screen", prev: 0.05, sens: 0.95, spec: 0.9 },
  { key: "newborn", domain: "Newborn screening", title: "A newborn screening test", story: "A rare condition affects 1 in 500 newborns (0.2%). The screen detects 99% of affected babies and correctly clears 99% of unaffected babies.", condition: "has the condition", test: "newborn screen", prev: 0.002, sens: 0.99, spec: 0.99 },
  { key: "spam", domain: "Computing", title: "A spam filter", story: "Of the emails a company receives, 30% are spam. The filter flags 90% of spam and lets through 95% of genuine emails without flagging them.", condition: "is spam", test: "filter", question: "The filter flags an email. What is the chance it is spam?", unit: "emails", prev: 0.3, sens: 0.9, spec: 0.95 },
  { key: "clinic", domain: "Diagnosis", title: "The same test in a specialist clinic", story: "In a specialist clinic, 20% of referred patients have the cancer. The same test detects 90% of cancers and correctly clears 91% of people without it.", condition: "has the cancer", test: "test", prev: 0.2, sens: 0.9, spec: 0.91 },
  { key: "second", domain: "Cancer screening", title: "A second positive test", story: "Back in the screening programme (1% have the cancer; the test detects 90% and clears 91% of people without cancer), someone tests positive, then tests positive again on an independent repeat test.", condition: "has the cancer", test: "two positive tests", prev: 0.01, sens: 0.9, spec: 0.91, twist: "second-test" },
];
