import { mockRequest } from './fakeApi'

// TODO: API – badge counts shown on Home tiles / Sidebar (keyed by badgeKey in screens/Modules/modulesList.js).
// Expense Cost Heads has no badge, so this is empty here.
export const getBadgeCounts = () => mockRequest({}, 400)
