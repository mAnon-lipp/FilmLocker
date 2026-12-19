import type { UserProfile } from '@/types/locker';

const PROFILE_FOLDER_COLORS = [
  { folder: 'bg-brown text-paper', avatar: 'bg-paper text-brown' },
  { folder: 'bg-coral text-ink', avatar: 'bg-ink text-coral' },
  { folder: 'bg-wine text-paper', avatar: 'bg-paper text-wine' },
  { folder: 'bg-red text-paper', avatar: 'bg-ink text-coral' },
  { folder: 'bg-blue text-ink', avatar: 'bg-ink text-blue' },
];

export default function ProfilePicker({
  users,
  onSelect,
  onCreate,
}: {
  users: UserProfile[];
  onSelect: (user: UserProfile) => void;
  onCreate: () => void;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-x-5 gap-y-10">
      {users.map((user, index) => {
        const colors =
          PROFILE_FOLDER_COLORS[index % PROFILE_FOLDER_COLORS.length];

        return (
          <button
            key={user.id}
            onClick={() => onSelect(user)}
            className={`group relative mt-7 flex h-auto min-h-64 w-52 flex-col items-center gap-2 rounded-r-2xl rounded-bl-2xl rounded-tl-none px-4 pb-5 pt-6 text-center transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brown ${colors.folder}`}
          >
            <span
              aria-hidden="true"
              className={`absolute -top-7 left-0 h-7 w-20 rounded-t-xl ${colors.folder}`}
            />
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt=""
                className="h-20 w-20 shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full font-serif text-3xl ${colors.avatar}`}
              >
                {user.name.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="w-full wrap-break-word font-serif text-3xl leading-tight">
              {user.name}
            </span>
            {user.bio && (
              <span className="w-full whitespace-normal wrap-break-word text-xs leading-normal">
                {user.bio}
              </span>
            )}
          </button>
        );
      })}

      <button
        onClick={onCreate}
        className="mt-7 flex h-64 w-52 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brown text-brown transition hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brown"
      >
        <span className="font-serif text-6xl leading-none">+</span>
        <span className="text-sm font-bold">Créer ma fiche</span>
      </button>
    </div>
  );
}
