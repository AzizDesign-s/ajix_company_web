/** True for text with Latin letters and no Arabic letters. */
export function isEnglishText(text: string): boolean {
  return /\p{Script=Latin}/u.test(text) && !/\p{Script=Arabic}/u.test(text);
}
