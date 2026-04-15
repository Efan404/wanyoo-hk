"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "wanyoo_disclaimer_accepted";

export function DisclaimerDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) {
      setOpen(true);
    }
  }, []);

  const accept = () => {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-background p-6 shadow-2xl">
        <h2 className="mb-3 text-base font-bold text-foreground">免责声明</h2>
        <p className="text-sm leading-relaxed text-muted-foreground">
          本网站由第三方独立开发，与网鱼电竞（Wanyoo）官方及其关联公司无任何关联。
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          本站所展示的座位状态数据来源于公开接口，仅供参考，不代表官方实时数据，亦不构成任何消费建议。
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          本项目仅用于学习与技术交流，不以任何商业目的运营。如有侵权，请联系删除。
        </p>
        <Button className="mt-5 w-full" onClick={accept}>
          我已了解，继续使用
        </Button>
      </div>
    </div>
  );
}
