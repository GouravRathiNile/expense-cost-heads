// Dummy auth data. TODO: API – replace with login / organisation endpoints.

export const ALL_HOTELS_ID = 333333
export const CORPORATE_ORG_ID = '3'
export const HOTEL_ORG_ID = '5'

export const organizationList = [
  { OrganizationID: ALL_HOTELS_ID, Organization_name: 'All Hotels' },
  { OrganizationID: 3, Organization_name: 'Demo Corporate' },
  { OrganizationID: 5, Organization_name: 'Demo Hotel' },
  { OrganizationID: 6, Organization_name: 'Demo Resort' },
  { OrganizationID: 7, Organization_name: 'Demo City Inn' },
]

export const defaultUserInfo = {
  UserID: 101,
  FullName: 'Demo User',
  OrganizationID: '5',
  Organization_name: 'Demo Hotel',
  UserType: 'GM',
  Department_Name: 'Front Office',
  IsCanShare: 1,
}

export const USER_TYPES = ['GM', 'CEO', 'HOD', 'Owner', 'Sales', 'Security']
// Developer options → test department-based rules (e.g. Credit Application: Finance / Sales / Front Office).
export const DEPARTMENTS = ['Front Office', 'Finance', 'Sales & Marketing', 'Housekeeping', 'Engineering']

// TODO: API – POST /login { username, password } → userInfo (+ token).
// For now any input (even empty) signs in as the dummy user.
// eslint-disable-next-line no-unused-vars
export const login = ({ username, password } = {}) => new Promise((resolve) => setTimeout(() => resolve({ ...defaultUserInfo }), 400))
