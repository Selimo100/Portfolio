"use client";

import { MINIGAME_SECRET, type MiniGameFact, type miniGameText } from "@/lib/minigame";
import { FloppyIcon, FolderIcon, TrashIcon } from "./MacIcons";

type Copy = ReturnType<typeof miniGameText>["copy"];

/** The classic "alert" dialog shown the moment a file is recovered. */
export function UnlockDialog({ fact, copy, onClose }: { fact: MiniGameFact; copy: Copy; onClose: () => void }) {
  const secret = fact.id === MINIGAME_SECRET.id;

  return (
    <div className="macAlertLayer" role="dialog" aria-modal="false" aria-label={fact.title}>
      <div className="macAlert">
        <span className="macAlertIcon" aria-hidden="true">
          {secret ? <TrashIcon className="macSpriteArt" /> : <FloppyIcon className="macSpriteArt" />}
        </span>
        <div>
          <p className="macAlertKicker">
            {secret ? copy.achievement : `${copy.recoveredFile} · ${fact.file}`}
          </p>
          <h4 className="macAlertTitle">{fact.title}</h4>
          <p className="macAlertText">{fact.text}</p>
        </div>
        <button type="button" className="macBtn macBtnDefault" onClick={onClose} autoFocus>
          OK
        </button>
      </div>
    </div>
  );
}

/** The Finder-style list of everything recovered so far. */
export function UnlockList({ found, items, copy }: { found: string[]; items: MiniGameFact[]; copy: Copy }) {
  const visible = items.filter((item) => item.id !== MINIGAME_SECRET.id || found.includes(item.id));

  return (
    <ul className="macList">
      {visible.map((fact) => {
        const open = found.includes(fact.id);
        return (
          <li key={fact.id} className={`macListRow${open ? " isOpen" : ""}`}>
            <span className="macListIcon" aria-hidden="true">
              {open ? <FloppyIcon className="macSpriteArt" /> : <FolderIcon className="macSpriteArt" />}
            </span>
            <div>
              <p className="macListName">{open ? fact.title : copy.lockedFile}</p>
              <p className="macListMeta">{open ? fact.text : `${fact.file} · ${copy.pendingFile}`}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
