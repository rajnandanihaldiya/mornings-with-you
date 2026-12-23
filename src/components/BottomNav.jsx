import { GearIcon, JourneyIcon, MailIcon, SunIcon } from './Icons.jsx';

const NAV_ITEMS = [
  { id: 'today', label: 'Today', Icon: SunIcon },
  { id: 'memories', label: 'Memories', Icon: MailIcon },
  { id: 'journey', label: 'Journey', Icon: JourneyIcon },
  { id: 'settings', label: 'Settings', Icon: GearIcon },
];

export function BottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {NAV_ITEMS.map(({ id, label, Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            className="nav-tab"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onNavigate(id)}
          >
            <Icon size={20} strokeWidth={isActive ? 1.85 : 1.55} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
