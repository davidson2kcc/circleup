import { AuthGate } from "./features/auth/AuthGate";
import { CallsPanel } from "./features/calls/CallsPanel";
import { EventsPanel } from "./features/events/EventsPanel";
import { ExpensesPanel } from "./features/expenses/ExpensesPanel";
import { GroupsDashboard } from "./features/groups/GroupsDashboard";
import { LocationPanel } from "./features/location/LocationPanel";
import { MediaPanel } from "./features/media/MediaPanel";

export function App() {
  return (
    <main>
      <h1>CircleUp Web</h1>
      <AuthGate />
      <GroupsDashboard />
      <LocationPanel />
      <CallsPanel />
      <ExpensesPanel />
      <MediaPanel />
      <EventsPanel />
    </main>
  );
}

