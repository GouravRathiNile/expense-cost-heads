# Plan and decisions

- Structure follows the CampusConnect template: route → controller → service → repository, thin Next.js pages, flat `components/`.
- One list of expense heads for all hotels, so no table has a hotel column.
- No login and no roles, so there is no `auth` middleware and no role folder in `app/`. The hotel switcher, notifications, user menu and Profile page of the original were removed with it.
- Left out of the template because nothing here needs them: Redis and queues, workers, LLM, payment, storage, transcription.
- Heads are addressed by id. The original used their place in the list, which can point at the wrong head when two people edit.
- Starting data is migration `002`. "Toilet Roll" in Rooms > Guest Supplies was dropped because "Toilet roll" is already there.
- When two people save the same head, the last save wins.
