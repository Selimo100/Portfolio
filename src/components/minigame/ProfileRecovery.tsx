"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import { miniGameText, MINIGAME_FACTS } from "@/lib/minigame";
import GameBoard from "./GameBoard";
import LockScreen from "./LockScreen";
import { HappyMacIcon, HeartIcon } from "./MacIcons";
import RetroMacWindow from "./RetroMacWindow";
import { UnlockDialog, UnlockList } from "./UnlockPanel";
import { useMiniGame, type Status } from "./useMiniGame";

const BOOT_MS = 900;

export default function ProfileRecovery({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false);
  const [booting, setBooting] = useState(false);
  const [choice, setChoice] = useState<{ view: "board" | "files"; status: Status }>();
  const game = useMiniGame(open && !booting);
  const { copy, items } = miniGameText(lang);
  const view = game.status === "complete" && choice?.status !== "complete" ? "files" : (choice?.view ?? "board");
  const bootTimer = useRef<number | undefined>(undefined);
  const heading = useRef<HTMLHeadingElement>(null);
  const launchButton = useRef<HTMLButtonElement>(null);
  const focused = useRef(false);

  useEffect(() => () => window.clearTimeout(bootTimer.current), []);

  useEffect(() => {
    if (open) {
      heading.current?.focus();
      focused.current = true;
    } else if (focused.current) {
      launchButton.current?.focus();
    }
  }, [open]);

  function launch() {
    setChoice(undefined);
    setOpen(true);
    setBooting(true);
    bootTimer.current = window.setTimeout(() => {
      game.start();
      setBooting(false);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : BOOT_MS);
  }

  function close() {
    window.clearTimeout(bootTimer.current);
    game.dismissPopup();
    setBooting(false);
    setOpen(false);
  }

  function select(view: "board" | "files") {
    setChoice({ view, status: game.status });
  }

  function restart() {
    game.replay();
    setChoice({ view: "board", status: "playing" });
  }

  const statusText = {
    idle: copy.statusIdle, playing: copy.statusInProgress, complete: copy.statusComplete, locked: copy.statusLocked,
  }[game.status];
  const recovered = `${copy.recovered} ${game.filesFound.length} / ${MINIGAME_FACTS.length}${game.secretFound ? " + 1" : ""}`;
  const popup = game.popup && items.find((item) => item.id === game.popup?.id);

  if (!open) {
    return (
      <section className="miniGameTeaser" aria-labelledby="minigame-headline">
        <span className="miniGameBadge" aria-hidden="true"><HappyMacIcon className="macSpriteArt" /></span>
        <div>
          <h2 className="miniGameHeadline" id="minigame-headline">{copy.headline}</h2>
          <p className="miniGameSub">{copy.subtext}</p>
          <div className="miniGameActions">
            <button type="button" className="pill secondary" ref={launchButton} onClick={launch}>{copy.button}</button>
            <button type="button" className="miniGameSkip" onClick={() => {
              game.revealAll();
              setChoice({ view: "files", status: "complete" });
              setOpen(true);
            }}>{copy.reveal}</button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="miniGameStage" aria-labelledby="minigame-headline" onKeyDown={(event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      if (popup) game.dismissPopup();
      else close();
    }}>
      <h2 id="minigame-headline" className="miniGameHeadline" tabIndex={-1} ref={heading}>{copy.headline}</h2>
      <RetroMacWindow title={copy.windowTitle} closeLabel={copy.close} onClose={close}
        toolbar={
          <>
            <div className="macTabs" role="group" aria-label={copy.views}>
              <button type="button" className={`macBtn${view === "board" ? " isActive" : ""}`}
                aria-pressed={view === "board"} onClick={() => select("board")}>{copy.disk}</button>
              <button type="button" className={`macBtn${view === "files" ? " isActive" : ""}`}
                aria-pressed={view === "files"} onClick={() => select("files")}>{copy.files}</button>
            </div>
            <span className={`macHearts${game.nudged ? " isHit" : ""}`} role="img" aria-label={copy.lives(game.lives, game.maxLives)}>
              {Array.from({ length: game.maxLives }, (_, i) => <HeartIcon key={i} className="macHeart" empty={i >= game.lives} />)}
            </span>
            <span className="macCounter" role="status">{recovered}</span>
            <button type="button" className="macBtn" onClick={restart} disabled={booting || game.locked}>{copy.restart}</button>
          </>
        }
        status={<>
          <span>{game.locked ? copy.statusLocked : statusText}</span>
          <span className="macHint">{game.locked ? copy.cooling : copy.controls}</span>
        </>}
      >
        {booting ? (
          <div className="macBoot" role="status">
            <HappyMacIcon className="macBootIcon" />
            <p>{copy.boot}</p>
            <span className="macBootBar" aria-hidden="true"><i /></span>
          </div>
        ) : game.locked && view === "board" ? (
          <LockScreen remaining={game.lockRemaining} onResume={game.resume} copy={copy} />
        ) : view === "board" ? (
          <GameBoard game={game} items={items} copy={copy} />
        ) : (
          <div className="macFiles">
            <p className="macFilesLead">
              {game.status === "complete" ? <>{copy.statusComplete}{!game.secretFound && ` ${copy.secretHint}`}</> : <>{recovered}. {copy.remainingHint}</>}
            </p>
            <UnlockList found={game.found} items={items} copy={copy} />
            <div className="macFilesActions">
              <button type="button" className="macBtn macBtnDefault" onClick={() => select("board")}>
                {game.status === "complete" && !game.secretFound ? copy.back : copy.explore}
              </button>
              <button type="button" className="macBtn" onClick={restart} disabled={game.locked}>{copy.playAgain}</button>
              {!game.secretFound && <button type="button" className="miniGameSkip" onClick={game.revealAll}>{copy.revealRest}</button>}
            </div>
          </div>
        )}
      </RetroMacWindow>
      {popup && <UnlockDialog fact={popup} copy={copy} onClose={game.dismissPopup} />}
    </section>
  );
}
