"use client";

import { boot as bootUi } from "./ui";

export function boot(hidden?: Record<string, unknown>) {
  bootUi(hidden);
}
