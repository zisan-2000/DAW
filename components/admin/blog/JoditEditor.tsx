import React, { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "@/lib/admin-intl";

const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });

// Jodit ships UI packs for these locales; others fall back to English.
const JODIT_LANGUAGES: Record<string, string> = {
  ar: "ar",
  tr: "tr",
  ja: "ja",
  vi: "vi",
  zh: "zh_cn",
};

interface JoditEditorProps {
  placeholder?: string;
  initialValue?: string;
  editorRef?: (editor: { value: string }) => void;
  height?: string | number;
  width?: string | number;
}

const JoditEditorComponent: React.FC<JoditEditorProps> = ({
  placeholder,
  initialValue = "",
  editorRef,
  height = "400px",
  width = "100%",
}) => {
  const t = useTranslations("admin.blogForm");
  const locale = useLocale();
  const placeholderText = placeholder ?? t("editorPlaceholder");
  const [colors, setColors] = useState<string[]>();

  useEffect(() => {
    const style = getComputedStyle(document.documentElement);
    setColors(["--color-orange", "--color-off-white", "--color-espresso"].map((token) => style.getPropertyValue(token).trim()));
  }, []);

  const config = useMemo(
    () => ({
      readonly: false,
      toolbar: true,
      placeholder: placeholderText,
      language: JODIT_LANGUAGES[locale] ?? "en",
      direction: locale === "ar" ? ("rtl" as const) : ("ltr" as const),
      height,
      colors: colors ?? [],
    }),
    [placeholderText, height, locale, colors]
  );

  return (
    <div style={{ width, height }}>
      {colors && <JoditEditor
        value={initialValue}
        config={config}
        editorRef={editorRef}
      />}
    </div>
  );
};

export default JoditEditorComponent;
