import * as react_jsx_runtime from 'react/jsx-runtime';
import { CSSProperties } from 'react';

interface LogoProps {
    className?: string;
    style?: CSSProperties;
    title?: string;
}
declare function VisaLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function MastercardLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function WhatsAppLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function AirtelMoneyLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function MtnMomoLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function MpesaLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
interface PaystackLogoProps extends LogoProps {
    /** Include the "paystack" wordmark beside the mark (default: the mark alone). */
    wordmark?: boolean;
}
declare function PaystackLogo({ className, style, title, wordmark }: PaystackLogoProps): react_jsx_runtime.JSX.Element;
declare function CashMark({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function CardMark({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
/** Multiple Pay: one bill split into parts, each paid with its own tender. */
declare function SplitPayMark({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;
declare function PayHeroLogo({ className, style, title }: LogoProps): react_jsx_runtime.JSX.Element;

export { AirtelMoneyLogo as A, CardMark as C, type LogoProps as L, MastercardLogo as M, PayHeroLogo as P, SplitPayMark as S, VisaLogo as V, WhatsAppLogo as W, CashMark as a, MpesaLogo as b, MtnMomoLogo as c, PaystackLogo as d, type PaystackLogoProps as e };
