import * as react_jsx_runtime from 'react/jsx-runtime';

interface MaskedValueProps {
    /** What everyone sees, e.g. "+254******051". */
    masked: string;
    /**
     * Whether the signed-in user may see the full value. Decide it from the user's role or
     * permission; when false no eye button is rendered at all.
     */
    canReveal?: boolean;
    /**
     * Fetches the full value from the server. The full value is never part of a list payload,
     * so each reveal is a permission-checked call the server can record.
     */
    onReveal?: () => Promise<string>;
    /** Hide the full value again after this many milliseconds. Default 30 s; 0 keeps it shown. */
    hideAfterMs?: number;
    className?: string;
    /** Classes for the value text (defaults to a small monospace code style). */
    valueClassName?: string;
    /** Accessible labels, so hosts can translate them. */
    labels?: {
        show?: string;
        hide?: string;
        failed?: string;
    };
}
/**
 * A masked contact value (phone, email) with an eye button that reveals the full value for
 * users allowed to see it. Users without the right see the mask and no button.
 */
declare function MaskedValue({ masked, canReveal, onReveal, hideAfterMs, className, valueClassName, labels, }: MaskedValueProps): react_jsx_runtime.JSX.Element;

export { MaskedValue, type MaskedValueProps };
