declare module "react-simple-captcha" {
  export function loadCaptchaEnginge(
    numberOfCharacters?: number,
    backgroundColor?: string,
    fontColor?: string,
    charType?: "lower" | "upper" | "numbers" | "special_char"
  ): void;

  export function validateCaptcha(
    userValue: string,
    reload?: boolean
  ): boolean;

  export function LoadCanvasTemplate(): JSX.Element;
  export function LoadCanvasTemplateNoReload(): JSX.Element;
}