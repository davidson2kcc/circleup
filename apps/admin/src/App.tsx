import { ModerationQueue } from "./features/moderation/ModerationQueue";
import { RegionRulesPanel } from "./features/regions/RegionRulesPanel";
import { RulesEditor } from "./features/rules/RulesEditor";

export function App() {
  return (
    <main>
      <h1>CircleUp Admin Portal</h1>
      <RulesEditor />
      <RegionRulesPanel />
      <ModerationQueue />
    </main>
  );
}

