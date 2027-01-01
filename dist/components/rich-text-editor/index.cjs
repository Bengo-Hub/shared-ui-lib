'use strict';

var Highlight = require('@tiptap/extension-highlight');
var Link = require('@tiptap/extension-link');
var Mention = require('@tiptap/extension-mention');
var TextAlign = require('@tiptap/extension-text-align');
var extensionTextStyle = require('@tiptap/extension-text-style');
var extensions = require('@tiptap/extensions');
var react$1 = require('@tiptap/react');
var StarterKit = require('@tiptap/starter-kit');
var lucideReact = require('lucide-react');
var react = require('react');
var Image = require('@tiptap/extension-image');
var jsxRuntime = require('react/jsx-runtime');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var Highlight__default = /*#__PURE__*/_interopDefault(Highlight);
var Link__default = /*#__PURE__*/_interopDefault(Link);
var Mention__default = /*#__PURE__*/_interopDefault(Mention);
var TextAlign__default = /*#__PURE__*/_interopDefault(TextAlign);
var StarterKit__default = /*#__PURE__*/_interopDefault(StarterKit);
var Image__default = /*#__PURE__*/_interopDefault(Image);

// src/components/rich-text-editor/rich-text-editor.tsx
function createDataImage(names) {
  return Image__default.default.extend({
    addAttributes() {
      const base = this.parent?.() ?? {};
      const extra = Object.fromEntries(
        names.map((name) => [
          name,
          {
            default: null,
            parseHTML: (el) => el.getAttribute(name),
            renderHTML: (attrs) => attrs[name] ? { [name]: attrs[name] } : {}
          }
        ])
      );
      return { ...base, ...extra };
    }
  });
}
function cx(...classes) {
  return classes.filter(Boolean).join(" ");
}
var EMAIL_FONT_SIZES = [
  { label: "Small", value: "12px" },
  { label: "Normal", value: null },
  { label: "Large", value: "18px" },
  { label: "Huge", value: "28px" }
];
var EMAIL_COLORS = [
  "#000000",
  "#434343",
  "#666666",
  "#999999",
  "#c00000",
  "#e69138",
  "#bf9000",
  "#38761d",
  "#134f5c",
  "#0b5394",
  "#351c75",
  "#741b47",
  "#ff0000",
  "#ff9900",
  "#ffff00",
  "#00ff00"
];
function Btn({
  icon: Icon,
  label,
  active,
  disabled,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      title: label,
      "aria-label": label,
      "aria-pressed": active,
      disabled,
      onMouseDown: (e) => e.preventDefault(),
      onClick,
      className: cx(
        "inline-flex size-8 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40",
        active && "bg-accent text-foreground"
      ),
      children: /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "size-4", "aria-hidden": true })
    }
  );
}
function Menu({
  icon,
  label,
  up,
  children
}) {
  const [open, setOpen] = react.useState(false);
  const ref = react.useRef(null);
  react.useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { ref, className: "relative", children: [
    /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon, label, active: open, onClick: () => setOpen((v) => !v) }),
    open && /* @__PURE__ */ jsxRuntime.jsx(
      "div",
      {
        role: "menu",
        className: cx(
          "absolute left-0 z-50 min-w-36 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md",
          up ? "bottom-full mb-1" : "top-full mt-1"
        ),
        children: children(() => setOpen(false))
      }
    )
  ] });
}
function Swatches({ onPick, clearLabel, onClear }) {
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "w-44 p-1", children: [
    /* @__PURE__ */ jsxRuntime.jsx("div", { className: "grid grid-cols-8 gap-1", children: EMAIL_COLORS.map((c) => /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        title: c,
        "aria-label": c,
        onMouseDown: (e) => e.preventDefault(),
        onClick: () => onPick(c),
        className: "size-4 rounded-sm border border-border",
        style: { background: c }
      },
      c
    )) }),
    /* @__PURE__ */ jsxRuntime.jsx(
      "button",
      {
        type: "button",
        onMouseDown: (e) => e.preventDefault(),
        onClick: onClear,
        className: "mt-2 w-full rounded px-2 py-1 text-left text-xs hover:bg-accent",
        children: clearLabel
      }
    )
  ] });
}
var sep = /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-0.5 h-5 w-px bg-border", "aria-hidden": true });
function EmailToolbar({ editor, position, onPickImage }) {
  const up = position === "bottom";
  const setLink = react.useCallback(() => {
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Link URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);
  const chain = () => editor.chain().focus();
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      role: "toolbar",
      "aria-label": "Formatting",
      className: cx("flex flex-wrap items-center gap-0.5 bg-muted/30 p-1", up ? "border-t border-border" : "border-b border-border"),
      children: [
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Undo2, label: "Undo (Ctrl+Z)", disabled: !editor.can().undo(), onClick: () => chain().undo().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Redo2, label: "Redo (Ctrl+Y)", disabled: !editor.can().redo(), onClick: () => chain().redo().run() }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Menu, { icon: lucideReact.Type, label: "Text size", up, children: (close) => EMAIL_FONT_SIZES.map((s) => /* @__PURE__ */ jsxRuntime.jsx(
          "button",
          {
            type: "button",
            onMouseDown: (e) => e.preventDefault(),
            onClick: () => {
              if (s.value) chain().setFontSize(s.value).run();
              else chain().unsetFontSize().run();
              close();
            },
            className: "block w-full rounded px-2 py-1 text-left hover:bg-accent",
            style: { fontSize: s.value ?? void 0 },
            children: s.label
          },
          s.label
        )) }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Bold, label: "Bold (Ctrl+B)", active: editor.isActive("bold"), onClick: () => chain().toggleBold().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Italic, label: "Italic (Ctrl+I)", active: editor.isActive("italic"), onClick: () => chain().toggleItalic().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Underline, label: "Underline (Ctrl+U)", active: editor.isActive("underline"), onClick: () => chain().toggleUnderline().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Menu, { icon: lucideReact.Baseline, label: "Text colour", up, children: (close) => /* @__PURE__ */ jsxRuntime.jsx(
          Swatches,
          {
            clearLabel: "Default colour",
            onPick: (c) => {
              chain().setColor(c).run();
              close();
            },
            onClear: () => {
              chain().unsetColor().run();
              close();
            }
          }
        ) }),
        /* @__PURE__ */ jsxRuntime.jsx(Menu, { icon: lucideReact.Highlighter, label: "Highlight", up, children: (close) => /* @__PURE__ */ jsxRuntime.jsx(
          Swatches,
          {
            clearLabel: "No highlight",
            onPick: (c) => {
              chain().setHighlight({ color: c }).run();
              close();
            },
            onClear: () => {
              chain().unsetHighlight().run();
              close();
            }
          }
        ) }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.AlignLeft, label: "Align left", active: editor.isActive({ textAlign: "left" }), onClick: () => chain().setTextAlign("left").run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.AlignCenter, label: "Align centre", active: editor.isActive({ textAlign: "center" }), onClick: () => chain().setTextAlign("center").run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.AlignRight, label: "Align right", active: editor.isActive({ textAlign: "right" }), onClick: () => chain().setTextAlign("right").run() }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.ListOrdered, label: "Numbered list", active: editor.isActive("orderedList"), onClick: () => chain().toggleOrderedList().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.List, label: "Bulleted list", active: editor.isActive("bulletList"), onClick: () => chain().toggleBulletList().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Quote, label: "Quote", active: editor.isActive("blockquote"), onClick: () => chain().toggleBlockquote().run() }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Strikethrough, label: "Strikethrough", active: editor.isActive("strike"), onClick: () => chain().toggleStrike().run() }),
        sep,
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.Link2, label: "Insert link (Ctrl+K)", active: editor.isActive("link"), onClick: setLink }),
        onPickImage && /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.ImagePlus, label: "Insert image", onClick: onPickImage }),
        /* @__PURE__ */ jsxRuntime.jsx(Btn, { icon: lucideReact.RemoveFormatting, label: "Remove formatting", onClick: () => chain().unsetAllMarks().clearNodes().run() })
      ]
    }
  );
}

// src/components/rich-text-editor/mentions.ts
var MENTION_LIMIT = 8;
function filterMentions(options, query, limit = MENTION_LIMIT) {
  const q = query.trim().toLowerCase();
  if (!q) return options.slice(0, limit);
  const starts = [];
  const contains = [];
  for (const o of options) {
    const label = o.label.toLowerCase();
    if (label.split(/\s+/).some((w) => w.startsWith(q))) {
      starts.push(o);
      if (starts.length >= limit) break;
    } else if (label.includes(q) || (o.description ?? "").toLowerCase().includes(q)) {
      contains.push(o);
    }
  }
  return [...starts, ...contains].slice(0, limit);
}
function cx2(...classes) {
  return classes.filter(Boolean).join(" ");
}
function ToolbarButton({
  icon: Icon,
  label,
  active,
  disabled,
  onClick
}) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      "aria-label": label,
      "aria-pressed": active,
      title: label,
      disabled,
      onMouseDown: (e) => e.preventDefault(),
      onClick,
      className: cx2(
        "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40",
        active && "bg-primary/10 text-primary"
      ),
      children: /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "size-4", "aria-hidden": true })
    }
  );
}
function Toolbar({ editor }) {
  const setLink = react.useCallback(() => {
    const prev = editor.getAttributes("link").href;
    const url = window.prompt("Link URL", prev ?? "https://");
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }, [editor]);
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { className: "flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 p-1.5", children: [
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Bold, label: "Bold", active: editor.isActive("bold"), onClick: () => editor.chain().focus().toggleBold().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Italic, label: "Italic", active: editor.isActive("italic"), onClick: () => editor.chain().focus().toggleItalic().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Strikethrough, label: "Strikethrough", active: editor.isActive("strike"), onClick: () => editor.chain().focus().toggleStrike().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Heading2, label: "Heading", active: editor.isActive("heading", { level: 2 }), onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Heading3, label: "Subheading", active: editor.isActive("heading", { level: 3 }), onClick: () => editor.chain().focus().toggleHeading({ level: 3 }).run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.List, label: "Bullet list", active: editor.isActive("bulletList"), onClick: () => editor.chain().focus().toggleBulletList().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.ListOrdered, label: "Numbered list", active: editor.isActive("orderedList"), onClick: () => editor.chain().focus().toggleOrderedList().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Link2, label: "Add link", active: editor.isActive("link"), onClick: setLink }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Link2Off, label: "Remove link", disabled: !editor.isActive("link"), onClick: () => editor.chain().focus().unsetLink().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Undo2, label: "Undo", disabled: !editor.can().undo(), onClick: () => editor.chain().focus().undo().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(ToolbarButton, { icon: lucideReact.Redo2, label: "Redo", disabled: !editor.can().redo(), onClick: () => editor.chain().focus().redo().run() })
  ] });
}
function RichTextEditor({
  value,
  onChange,
  placeholder,
  disabled,
  className,
  id,
  ariaLabel,
  ariaLabelledBy,
  ariaDescribedBy,
  mentions,
  variant = "default",
  toolbarPosition = "top",
  showToolbar = true,
  onUploadImage,
  imageDataAttributes,
  onSubmitShortcut,
  minHeight,
  autoFocus,
  apiRef
}) {
  const email = variant === "email";
  const uploadRef = react.useRef(onUploadImage);
  uploadRef.current = onUploadImage;
  const submitRef = react.useRef(onSubmitShortcut);
  submitRef.current = onSubmitShortcut;
  const [imagesOn] = react.useState(() => onUploadImage !== void 0);
  const [imageAttrs] = react.useState(() => imageDataAttributes ?? []);
  const fileRef = react.useRef(null);
  const boxRef = react.useRef(null);
  const mentionsRef = react.useRef(mentions ?? []);
  mentionsRef.current = mentions ?? [];
  const [suggest, setSuggest] = react.useState(null);
  const suggestRef = react.useRef(null);
  suggestRef.current = suggest;
  const [mentionsOn] = react.useState(() => mentions !== void 0);
  async function insertImage(view, file) {
    const upload = uploadRef.current;
    if (!upload) return;
    try {
      const img = await upload(file);
      const node = view.state.schema.nodes.image?.create({ src: img.src, alt: img.alt ?? file.name, ...img.attrs ?? {} });
      if (node) view.dispatch(view.state.tr.replaceSelectionWith(node));
    } catch {
    }
  }
  const editor = react$1.useEditor({
    immediatelyRender: false,
    editable: !disabled,
    autofocus: autoFocus ? "end" : false,
    extensions: [
      StarterKit__default.default.configure({
        heading: { levels: [2, 3] },
        // Use our own Link config below (safe protocols + branded styling).
        link: false
      }),
      Link__default.default.configure({
        openOnClick: false,
        autolink: true,
        // Only allow safe schemes — strips javascript:/data: etc.
        protocols: ["http", "https", "mailto"],
        HTMLAttributes: { rel: "noopener noreferrer nofollow", class: "text-primary underline" }
      }),
      ...email ? [
        extensionTextStyle.TextStyle,
        extensionTextStyle.Color,
        extensionTextStyle.FontSize,
        Highlight__default.default.configure({ multicolor: true }),
        TextAlign__default.default.configure({ types: ["heading", "paragraph"] }),
        ...placeholder ? [extensions.Placeholder.configure({ placeholder })] : []
      ] : [],
      ...imagesOn ? [createDataImage(imageAttrs).configure({ inline: true, allowBase64: false })] : [],
      ...mentionsOn ? [
        Mention__default.default.configure({
          HTMLAttributes: { class: "rounded bg-primary/10 px-1 font-medium text-primary" },
          renderText: ({ node }) => `@${node.attrs.label ?? node.attrs.id}`,
          suggestion: {
            char: "@",
            items: ({ query }) => filterMentions(mentionsRef.current, query),
            render: () => {
              const show = (p) => {
                const caret = p.clientRect?.();
                const box = boxRef.current?.getBoundingClientRect();
                if (!caret || !box || p.items.length === 0) {
                  setSuggest(null);
                  return;
                }
                setSuggest((prev) => ({
                  items: p.items,
                  index: prev ? Math.min(prev.index, p.items.length - 1) : 0,
                  top: caret.bottom - box.top + 4,
                  left: Math.max(0, Math.min(caret.left - box.left, box.width - 240)),
                  command: p.command
                }));
              };
              return {
                onStart: show,
                onUpdate: show,
                onKeyDown: ({ event }) => {
                  const s = suggestRef.current;
                  if (!s) return false;
                  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    const step = event.key === "ArrowDown" ? 1 : -1;
                    setSuggest({ ...s, index: (s.index + step + s.items.length) % s.items.length });
                    return true;
                  }
                  if (event.key === "Enter" || event.key === "Tab") {
                    const item2 = s.items[s.index];
                    if (item2) s.command({ id: item2.id, label: item2.label });
                    return true;
                  }
                  if (event.key === "Escape") {
                    setSuggest(null);
                    return true;
                  }
                  return false;
                },
                onExit: () => setSuggest(null)
              };
            }
          }
        })
      ] : []
    ],
    content: value || "",
    editorProps: {
      handleKeyDown: (_view, event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey) && submitRef.current) {
          event.preventDefault();
          submitRef.current();
          return true;
        }
        return false;
      },
      handlePaste: (view, event) => {
        const files = Array.from(event.clipboardData?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!uploadRef.current || files.length === 0) return false;
        event.preventDefault();
        files.forEach((f) => void insertImage(view, f));
        return true;
      },
      handleDrop: (view, event) => {
        const files = Array.from(event.dataTransfer?.files ?? []).filter((f) => f.type.startsWith("image/"));
        if (!uploadRef.current || files.length === 0) return false;
        event.preventDefault();
        files.forEach((f) => void insertImage(view, f));
        return true;
      },
      attributes: {
        class: cx2(
          "prose-editor w-full px-3 py-2 text-sm text-foreground focus:outline-none",
          !minHeight && "min-h-[140px]",
          disabled && "cursor-not-allowed opacity-60"
        ),
        ...placeholder ? { "data-placeholder": placeholder } : {},
        ...minHeight ? { style: `min-height: ${minHeight}` } : {},
        // The editable area is a textbox for assistive technology; name it from the props.
        role: "textbox",
        "aria-multiline": "true",
        ...ariaLabel ? { "aria-label": ariaLabel } : {},
        ...ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {},
        ...ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {},
        ...disabled ? { "aria-disabled": "true" } : {}
      }
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      onChange(html === "<p></p>" ? "" : html);
    }
  });
  react.useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    const next = value || "";
    if (next !== current && !(next === "" && current === "<p></p>")) {
      editor.commands.setContent(next, { emitUpdate: false });
    }
  }, [value, editor]);
  react.useEffect(() => {
    editor?.setEditable(!disabled);
  }, [disabled, editor]);
  react.useEffect(() => {
    if (!apiRef || !editor) return;
    apiRef.current = {
      pickImage: () => fileRef.current?.click(),
      focus: () => editor.commands.focus(),
      insertHtml: (html) => editor.chain().focus().insertContent(html).run()
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, editor]);
  if (!editor) {
    return /* @__PURE__ */ jsxRuntime.jsx("div", { className: cx2("rounded-lg border border-input bg-background", className), children: /* @__PURE__ */ jsxRuntime.jsx("div", { className: "h-[180px] animate-pulse rounded-lg bg-muted/40" }) });
  }
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      id,
      ref: boxRef,
      className: cx2(
        // overflow stays visible while the mention list is open so the list is not clipped.
        "relative rounded-lg border border-input bg-background shadow-sm focus-within:ring-1 focus-within:ring-ring",
        // Mention list and the email toolbar's menus must not be clipped.
        suggest || email ? "overflow-visible" : "overflow-hidden",
        className
      ),
      children: [
        showToolbar && toolbarPosition === "top" && (email ? /* @__PURE__ */ jsxRuntime.jsx(EmailToolbar, { editor, position: "top", onPickImage: imagesOn ? () => fileRef.current?.click() : void 0 }) : /* @__PURE__ */ jsxRuntime.jsx(Toolbar, { editor })),
        /* @__PURE__ */ jsxRuntime.jsx(react$1.EditorContent, { editor }),
        showToolbar && toolbarPosition === "bottom" && (email ? /* @__PURE__ */ jsxRuntime.jsx(EmailToolbar, { editor, position: "bottom", onPickImage: imagesOn ? () => fileRef.current?.click() : void 0 }) : /* @__PURE__ */ jsxRuntime.jsx(Toolbar, { editor })),
        imagesOn && /* @__PURE__ */ jsxRuntime.jsx(
          "input",
          {
            ref: fileRef,
            type: "file",
            accept: "image/*",
            multiple: true,
            hidden: true,
            onChange: (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              files.forEach((f) => void insertImage(editor.view, f));
            }
          }
        ),
        suggest && /* @__PURE__ */ jsxRuntime.jsx(
          "ul",
          {
            role: "listbox",
            "aria-label": "People to mention",
            className: "absolute z-50 max-h-64 w-60 overflow-y-auto rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md",
            style: { top: suggest.top, left: suggest.left },
            children: suggest.items.map((item2, i) => /* @__PURE__ */ jsxRuntime.jsx("li", { role: "option", "aria-selected": i === suggest.index, children: /* @__PURE__ */ jsxRuntime.jsxs(
              "button",
              {
                type: "button",
                onMouseDown: (e) => e.preventDefault(),
                onClick: () => suggest.command({ id: item2.id, label: item2.label }),
                className: cx2(
                  "flex w-full flex-col items-start rounded px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground",
                  i === suggest.index && "bg-accent text-accent-foreground"
                ),
                children: [
                  /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate font-medium", children: item2.label }),
                  item2.description && /* @__PURE__ */ jsxRuntime.jsx("span", { className: "truncate text-xs text-muted-foreground", children: item2.description })
                ]
              }
            ) }, item2.id))
          }
        )
      ]
    }
  );
}
var RichText = RichTextEditor;

// src/components/rich-text-editor/caption-text.ts
var BULLET = "\u2022 ";
var bulletLine = /^\s*\u2022\s+(.*)$/;
var numberLine = /^\s*(\d{1,3})[.)]\s+(.*)$/;
var SKIP = /* @__PURE__ */ new Set(["STYLE", "SCRIPT", "HEAD", "META", "TITLE", "TEMPLATE", "NOSCRIPT", "SVG", "BUTTON"]);
var SPACED = /* @__PURE__ */ new Set(["P", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "PRE", "UL", "OL", "TABLE", "HR"]);
var LINES = /* @__PURE__ */ new Set(["DIV", "SECTION", "ARTICLE", "HEADER", "FOOTER", "MAIN", "LI", "TR", "DT", "DD", "FIGURE", "FIGCAPTION"]);
function tidy(text) {
  return text.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/^\n+|\s+$/g, "");
}
function captionFromHtml(root) {
  let out = "";
  const breakLine = (lines) => {
    if (!out || lines === 0) return;
    const have = /\n*$/.exec(out)[0].length;
    out = out.replace(/ +(?=\n*$)/, "") + "\n".repeat(Math.max(0, lines - have));
  };
  const walk = (node, mark, nested) => {
    if (node.nodeType === 3) {
      const text = (node.nodeValue ?? "").replace(/\s+/g, " ");
      out += /(^|\s)$/.test(out) ? text.replace(/^ /, "") : text;
      return;
    }
    const name = node.nodeName.toUpperCase();
    if (SKIP.has(name)) return;
    if (name === "BR") {
      out = out.replace(/ +$/, "") + "\n";
      return;
    }
    if (name === "IMG") {
      const alt = node.getAttribute?.("alt") ?? "";
      if (/\p{Extended_Pictographic}/u.test(alt) && [...alt].length <= 8) out += alt;
      return;
    }
    const list = name === "UL" || name === "OL";
    const gap = nested && name === "P" ? 0 : nested && list ? 1 : SPACED.has(name) ? 2 : LINES.has(name) ? 1 : 0;
    breakLine(gap);
    if (name === "LI") out += mark ?? BULLET;
    let n = Number(node.getAttribute?.("start") ?? 1) || 1;
    for (const child of Array.from(node.childNodes)) {
      const isItem = child.nodeName.toUpperCase() === "LI";
      walk(child, isItem && name === "OL" ? `${n++}. ` : null, nested || name === "LI");
    }
    breakLine(gap);
  };
  walk(root, null, false);
  return captionFromMarkdown(out);
}
function captionFromMarkdown(text) {
  return tidy(
    text.replace(/[\u{1D400}-\u{1D7FF}]/gu, (sign) => sign.normalize("NFKC")).replace(/^[ \t]*#{1,6}[ \t]+/gm, "").replace(/^([ \t]*)[*-][ \t]+(?=\S)/gm, `$1${BULLET}`).replace(/(\*\*|__)(?=\S)([^\n]*?\S)\1/g, "$2").replace(/(^|[\s(])\*(?=\S)([^*\n]*?\S)\*(?=$|[\s).,!?:;])/gm, "$1$2").replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, "$1: $2")
  );
}
var paragraph = (line) => line ? { type: "paragraph", content: [{ type: "text", text: line }] } : { type: "paragraph" };
var item = (line) => ({ type: "listItem", content: [paragraph(line)] });
function captionToDoc(text) {
  const content = [];
  for (const line of text.replace(/\r\n?/g, "\n").split("\n")) {
    const last = content[content.length - 1];
    const bullet = bulletLine.exec(line);
    const number = bullet ? null : numberLine.exec(line);
    if (bullet) {
      if (last?.type === "bulletList") last.content.push(item(bullet[1]));
      else content.push({ type: "bulletList", content: [item(bullet[1])] });
    } else if (number) {
      const n = Number(number[1]);
      const next = last?.type === "orderedList" ? Number(last.attrs?.start ?? 1) + last.content.length : null;
      if (n === next) last.content.push(item(number[2]));
      else content.push({ type: "orderedList", attrs: { start: n }, content: [item(number[2])] });
    } else {
      content.push(paragraph(line));
    }
  }
  return { type: "doc", content };
}
function inline(node) {
  return (node.content ?? []).map((n) => n.type === "hardBreak" ? "\n" : n.text ?? inline(n)).join("");
}
function linesOf(node) {
  if (node.type !== "bulletList" && node.type !== "orderedList") return [inline(node)];
  const start = Number(node.attrs?.start ?? 1) || 1;
  return (node.content ?? []).flatMap((li, i) => {
    const mark = node.type === "bulletList" ? BULLET : `${start + i}. `;
    const lines = (li.content ?? []).flatMap(linesOf);
    return [mark + (lines[0] ?? ""), ...lines.slice(1)];
  });
}
function docToCaption(doc) {
  const text = (doc.content ?? []).flatMap(linesOf).join("\n");
  return text.trim() ? text : "";
}
function cx3(...classes) {
  return classes.filter(Boolean).join(" ");
}
function Tool({ icon: Icon, label, active, disabled, onClick }) {
  return /* @__PURE__ */ jsxRuntime.jsx(
    "button",
    {
      type: "button",
      "aria-label": label,
      "aria-pressed": active,
      title: label,
      disabled,
      onMouseDown: (e) => e.preventDefault(),
      onClick,
      className: cx3(
        "inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40",
        active && "bg-primary/10 text-primary"
      ),
      children: /* @__PURE__ */ jsxRuntime.jsx(Icon, { className: "size-4", "aria-hidden": true })
    }
  );
}
function Tools({ editor, disabled }) {
  const chain = () => editor.chain().focus();
  return /* @__PURE__ */ jsxRuntime.jsxs("div", { role: "toolbar", "aria-label": "Formatting", className: "flex flex-wrap items-center gap-0.5 border-b border-border bg-muted/30 p-1.5", children: [
    /* @__PURE__ */ jsxRuntime.jsx(Tool, { icon: lucideReact.List, label: "Bullet list", disabled, active: editor.isActive("bulletList"), onClick: () => chain().toggleBulletList().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(Tool, { icon: lucideReact.ListOrdered, label: "Numbered list", disabled, active: editor.isActive("orderedList"), onClick: () => chain().toggleOrderedList().run() }),
    /* @__PURE__ */ jsxRuntime.jsx("span", { className: "mx-1 h-5 w-px bg-border", "aria-hidden": true }),
    /* @__PURE__ */ jsxRuntime.jsx(Tool, { icon: lucideReact.Undo2, label: "Undo", disabled: disabled || !editor.can().undo(), onClick: () => chain().undo().run() }),
    /* @__PURE__ */ jsxRuntime.jsx(Tool, { icon: lucideReact.Redo2, label: "Redo", disabled: disabled || !editor.can().redo(), onClick: () => chain().redo().run() })
  ] });
}
function CaptionEditor({ value, onChange, maxLength, placeholder, disabled, className, id, ariaLabelledBy, ariaLabel, ariaDescribedBy, minHeight = "140px" }) {
  const changeRef = react.useRef(onChange);
  changeRef.current = onChange;
  const sentRef = react.useRef(value);
  const editor = react$1.useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    // the buttons show where the caret stands
    editable: !disabled,
    extensions: [
      // trailingNode would put an empty line after a caption that ends with a list.
      StarterKit__default.default.configure({ blockquote: false, bold: false, code: false, codeBlock: false, heading: false, horizontalRule: false, italic: false, link: false, strike: false, trailingNode: false, underline: false }),
      ...placeholder ? [extensions.Placeholder.configure({ placeholder })] : []
    ],
    content: captionToDoc(value),
    editorProps: {
      // Copied text has the lines and bullets the editor shows, not an empty line after each one.
      clipboardTextSerializer: (slice) => docToCaption({ content: slice.content.toJSON() ?? [] }),
      handlePaste: (_view, event) => {
        const data = event.clipboardData;
        const html = data?.getData("text/html");
        const text = html && !html.includes("data-pm-slice") ? captionFromHtml(new DOMParser().parseFromString(html, "text/html").body) : captionFromMarkdown(data?.getData("text/plain") ?? "");
        if (!text) return false;
        event.preventDefault();
        const nodes = captionToDoc(text).content ?? [];
        const single = nodes.length === 1 && nodes[0].type === "paragraph";
        editorRef.current?.commands.insertContent(single ? { type: "text", text } : nodes);
        return true;
      },
      attributes: {
        class: cx3(
          "w-full px-3 py-2 text-sm text-foreground focus:outline-none [&_li_p]:m-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:min-h-5 [&_ul]:list-disc [&_ul]:pl-5",
          "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-muted-foreground [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
          disabled && "cursor-not-allowed opacity-60"
        ),
        style: `min-height: ${minHeight}`,
        role: "textbox",
        "aria-multiline": "true",
        ...ariaLabel ? { "aria-label": ariaLabel } : {},
        ...ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {},
        ...ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {},
        ...disabled ? { "aria-disabled": "true" } : {}
      }
    },
    onUpdate: ({ editor: ed }) => {
      sentRef.current = docToCaption(ed.getJSON());
      changeRef.current(sentRef.current);
    }
  });
  const editorRef = react.useRef(editor);
  editorRef.current = editor;
  react.useEffect(() => {
    if (!editor || value === sentRef.current) return;
    sentRef.current = value;
    editor.commands.setContent(captionToDoc(value), { emitUpdate: false });
  }, [value, editor]);
  react.useEffect(() => {
    editor?.setEditable(!disabled, false);
  }, [disabled, editor]);
  const over = maxLength !== void 0 && value.length > maxLength;
  return /* @__PURE__ */ jsxRuntime.jsxs(
    "div",
    {
      id,
      className: cx3(
        "overflow-hidden rounded-lg border bg-background shadow-sm focus-within:ring-1",
        over ? "border-destructive focus-within:ring-destructive" : "border-input focus-within:ring-ring",
        className
      ),
      children: [
        editor ? /* @__PURE__ */ jsxRuntime.jsxs(jsxRuntime.Fragment, { children: [
          /* @__PURE__ */ jsxRuntime.jsx(Tools, { editor, disabled }),
          /* @__PURE__ */ jsxRuntime.jsx(react$1.EditorContent, { editor, className: "max-h-80 overflow-y-auto" })
        ] }) : /* @__PURE__ */ jsxRuntime.jsx("div", { className: "h-44 animate-pulse bg-muted/40" }),
        maxLength !== void 0 && /* @__PURE__ */ jsxRuntime.jsx("p", { "aria-live": over ? "polite" : "off", className: cx3("border-t border-border px-3 py-1 text-right text-xs", over ? "font-medium text-destructive" : "text-muted-foreground"), children: over ? `${value.length - maxLength} too many of ${maxLength} characters` : `${value.length} of ${maxLength} characters` })
      ]
    }
  );
}

exports.CaptionEditor = CaptionEditor;
exports.EMAIL_COLORS = EMAIL_COLORS;
exports.EMAIL_FONT_SIZES = EMAIL_FONT_SIZES;
exports.EmailToolbar = EmailToolbar;
exports.MENTION_LIMIT = MENTION_LIMIT;
exports.RichText = RichText;
exports.RichTextEditor = RichTextEditor;
exports.captionFromHtml = captionFromHtml;
exports.captionFromMarkdown = captionFromMarkdown;
exports.createDataImage = createDataImage;
exports.filterMentions = filterMentions;
//# sourceMappingURL=index.cjs.map
//# sourceMappingURL=index.cjs.map