export const $ = (id: string) => document.getElementById(id)!;
export const touchUI = matchMedia("(any-pointer: coarse), (max-width: 730px)");
export const mouseFirst = matchMedia("(pointer: fine)");
// Names in the data use a separator that the screen never shows.
export const plain = (text: string) => text.replaceAll(" · ", " ");
export const dollars = (amount: number) => "$" + amount.toFixed(2);
