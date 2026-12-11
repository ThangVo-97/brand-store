"use client";

import { useState, useTransition } from "react";
import { clean, FieldInput, type Value } from "../FieldInput";
import { detailStepsField } from "@/site/detail-fields";
import { saveDetailAction, type FormResult } from "../actions";
import { Notice } from "../ui";

type Content = { vi: Value; en: Value };

export function DetailForm({ initial, defaults }: { initial: Content; defaults: Content }) {
  const [state, setState] = useState<Content>(initial);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  const [result, setResult] = useState<FormResult>();
  const [pending, start] = useTransition();
  const fields = [detailStepsField];

  function save() {
    start(async () => {
      const r = await saveDetailAction({ vi: clean(fields, state.vi), en: clean(fields, state.en) });
      setResult(r);
    });
  }
  const errorsFor = (l: string) => Object.fromEntries(Object.entries(result?.errors ?? {}).filter(([k]) => k.startsWith(`${l}.`)));

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex gap-2">
        {(["vi", "en"] as const).map((l) => (
          <button key={l} type="button" onClick={() => setLang(l)} className={`min-h-10 px-4 text-sm ${lang === l ? "bg-ivory text-ink" : "border border-ivory/20 text-sand"} ${Object.keys(errorsFor(l)).length ? "ring-2 ring-red-400" : ""}`}>
            {l === "vi" ? "Tiếng Việt" : "English"}
          </button>
        ))}
      </div>
      <FieldInput
        key={lang}
        field={detailStepsField}
        value={state[lang].steps}
        path={`${lang}.steps`}
        errors={errorsFor(lang)}
        onChange={(fn) => setState((s) => ({ ...s, [lang]: { ...s[lang], steps: fn(s[lang].steps) } }))}
      />
      <Notice result={result} />
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={save} disabled={pending} className="btn-primary min-h-11 px-6">
          {pending ? "Đang lưu…" : "Lưu"}
        </button>
        <button type="button" onClick={() => confirm("Đưa cả hai ngôn ngữ về nội dung mặc định? (chưa lưu cho tới khi bấm Lưu)") && setState(structuredClone(defaults))} className="btn-ghost min-h-11 px-6">
          Về mặc định
        </button>
      </div>
    </div>
  );
}
