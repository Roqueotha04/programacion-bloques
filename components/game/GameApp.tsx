"use client";

import { useEffect } from "react";
import { boot } from "@/lib/game/boot";
import { EditorScreen } from "./EditorScreen";
import { MenuScreen } from "./MenuScreen";
import { PlayScreen } from "./PlayScreen";
import { RobotBenchScreen } from "./RobotBenchScreen";
import { ShopScreen } from "./ShopScreen";
import { StudioScreen } from "./StudioScreen";
import { Sky } from "./Sky";
import { TopBar } from "./TopBar";

/* hidden: configuración del profe por vista (partes ocultas y mundos; se lee en el servidor, app/page.tsx). Solo se usa al bootear. */
export function GameApp({ hidden }: { hidden?: Record<string, unknown> }) {
  useEffect(() => {
    boot(hidden);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <canvas id="conf" />
      <Sky />
      <TopBar />
      <MenuScreen />
      <PlayScreen />
      <EditorScreen />
      <StudioScreen />
      <ShopScreen />
      <RobotBenchScreen />
    </>
  );
}
