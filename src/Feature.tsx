import { useState } from "react";
import {
  useBeforeUnload,
  useSharedCollection,
  type MeshConfig,
  type YRoom,
} from "@baditaflorin/mesh-common";
type Props = { room: YRoom | null; config: MeshConfig };
type Ticket = { id: string; text: string; by: string };
/** How many are here, in words. */
const here = (room: YRoom | null) =>
  !room
    ? "Connecting…"
    : room.peerCount
      ? `${room.peerCount + 1} people here`
      : "Only you are here";
export function Feature({ room }: Props) {
  const tickets = useSharedCollection<Ticket>(room, "exit-tickets", {
    validate: (item) =>
      item.text.trim().length > 0 && item.text.length <= 280 && item.by.length <= 80,
  });
  const [draft, setDraft] = useState("");
  useBeforeUnload(Boolean(draft.trim()));
  const submit = () => {
    const text = draft.trim();
    if (text) {
      tickets.add({
        id: `${room?.peerId ?? "local"}-${Date.now()}`,
        text,
        by: room?.peerId?.slice(0, 8) ?? "local",
      });
      setDraft("");
    }
  };
  return (
    <main className="sheet">
      <header>
        <h1>Exit ticket</h1>
        <p>What do you take with you from today? Write it down before you leave.</p>
        <p className="note">{here(room)}</p>
      </header>
      <section>
        <label>
          Your takeaway
          <textarea
            value={draft}
            maxLength={280}
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
        <div className="row">
          <button className="main" onClick={submit} disabled={!room || !draft.trim()}>
            Share takeaway
          </button>
          <span className="note">{280 - draft.length} characters left</span>
        </div>
      </section>
      <section>
        <h2>Shared here</h2>
        {tickets.items.length === 0 && <p className="note">Nothing yet. Yours can be the first.</p>}
        <ol aria-live="polite">
          {tickets.items.map((ticket) => (
            <li key={ticket.id}>{ticket.text}</li>
          ))}
        </ol>
      </section>
    </main>
  );
}
