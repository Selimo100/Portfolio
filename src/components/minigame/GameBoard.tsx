"use client";

import { useEffect, useRef } from "react";
import { MINIGAME_FACTS, type miniGameText, type MiniGameFact } from "@/lib/minigame";
import { BugIcon, FloppyIcon, HappyMacIcon, TrashIcon } from "./MacIcons";
import type { useMiniGame } from "./useMiniGame";

type Game = ReturnType<typeof useMiniGame>;

/** Directions offered by the on-screen pad, for touch and mouse players. */
const PAD = [
  { label: "Up", dir: { x: 0, y: -1 }, cls: "macPadUp", glyph: "▲" },
  { label: "Left", dir: { x: -1, y: 0 }, cls: "macPadLeft", glyph: "◀" },
  { label: "Right", dir: { x: 1, y: 0 }, cls: "macPadRight", glyph: "▶" },
  { label: "Down", dir: { x: 0, y: 1 }, cls: "macPadDown", glyph: "▼" },
] as const;

export default function GameBoard({ game, items, copy }: {
  game: Game; items: MiniGameFact[]; copy: ReturnType<typeof miniGameText>["copy"];
}) {
  const boardRef = useRef<HTMLDivElement>(null);

  // Take focus when play starts, and take it back after a dialog is dismissed,
  // so the arrow keys always belong to the game when the game is on screen.
  useEffect(() => {
    if (game.status !== "idle" && !game.popup) boardRef.current?.focus();
  }, [game.status, game.popup]);

  const { setActive, setNudge } = game;
  useEffect(() => () => {
    setActive(false);
    setNudge(null);
  }, [setActive, setNudge]);

  return (
    <div className="macGame">
      <div
        ref={boardRef}
        className={`macBoard${game.nudged ? " isHit" : ""}`}
        tabIndex={0}
        role="application"
        aria-label={copy.board}
        onFocus={() => game.setActive(true)}
        onBlur={() => {
          game.setActive(false);
          game.setNudge(null);
        }}
        onPointerDown={() => boardRef.current?.focus()}
      >
        <span className="macBoardGrid" aria-hidden="true" />

        {MINIGAME_FACTS.map((fact, i) => {
          const spot = game.fileSpots[i];
          const taken = game.found.includes(fact.id);
          return (
            <span
              key={fact.id}
              className={`macSprite macFile${taken ? " isTaken" : ""}`}
              style={{ left: `${spot.x}%`, top: `${(spot.y / 64) * 100}%` }}
              aria-hidden="true"
            >
              <FloppyIcon className="macSpriteArt" />
              <em className="macSpriteLabel">{items[i].file}</em>
            </span>
          );
        })}

        {game.allFilesFound ? (
          <span
            className={`macSprite macSecret${game.secretFound ? " isTaken" : ""}`}
            style={{ left: `${game.secretSpot.x}%`, top: `${(game.secretSpot.y / 64) * 100}%` }}
            aria-hidden="true"
          >
            <TrashIcon className="macSpriteArt" />
            <em className="macSpriteLabel">{items[MINIGAME_FACTS.length].file}</em>
          </span>
        ) : null}

        {Array.from({ length: game.bugCount }, (_, i) => (
          <span
            key={`bug-${i}`}
            ref={game.setSpriteRef(`bug-${i}`)}
            className="macSprite macBug"
            aria-hidden="true"
          >
            <BugIcon className="macSpriteArt" />
          </span>
        ))}

        <span
          ref={game.setSpriteRef("player")}
          className="macSprite macPlayer"
          style={{ left: `${game.spawn.x}%`, top: `${(game.spawn.y / 64) * 100}%` }}
          aria-hidden="true"
        >
          <HappyMacIcon className="macSpriteArt" />
        </span>
        {/* Without focus the arrow keys belong to the page, so say so plainly. */}
        {game.active ? null : (
          <span className="macPaused">
            <b>{copy.focus}</b>
            <em>{copy.move}</em>
          </span>
        )}
      </div>

      <div className="macPad" role="group" aria-label={copy.pad}>
        {PAD.map((p) => (
          <button
            key={p.label}
            type="button"
            tabIndex={-1}
            aria-label={copy.directions[p.label]}
            className={`macPadKey ${p.cls}`}
            onPointerDown={(event) => {
              event.preventDefault();
              boardRef.current?.focus({ preventScroll: true });
              event.currentTarget.setPointerCapture(event.pointerId);
              game.setNudge(p.dir);
            }}
            onPointerUp={() => game.setNudge(null)}
            onLostPointerCapture={() => game.setNudge(null)}
            onPointerCancel={() => game.setNudge(null)}
          >
            {p.glyph}
          </button>
        ))}
      </div>
    </div>
  );
}
