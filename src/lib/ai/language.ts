/** The app's three languages, and the rule that keeps AI replies in them. */
export type AppLang = "en" | "fr" | "mfe";

export const LANG_NAMES: Record<AppLang, string> = {
  en: "English",
  fr: "French (Français)",
  mfe: "Mauritian Kreol (Kreol Morisien)",
};

export function languageRule(lang: AppLang): string {
  const name = LANG_NAMES[lang];
  return (
    `Language Rule (CRITICAL): the user chose ${name} in the app. Write everything in ${name}: ` +
    "headings, labels, drafts and posts. Do this even if the user types in another language, " +
    "earlier replies were in another language, or tool results are in English. " +
    "Switch only if the user directly asks you to use another language. " +
    "Keep shop names, product names and `Rs` unchanged."
  );
}
