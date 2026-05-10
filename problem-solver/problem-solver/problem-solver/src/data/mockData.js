export const USERS = [
  {
    id: 'u1',
    name: 'Alex Johnson',
    email: 'user@gmail.com',
    role: 'user',
    avatar: 'U',
    diagnoses: 12,
    joined: 'Jan 2024'
  },
  {
    id: 'e1',
    name: 'Dr. Sarah Wilson',
    email: 'expert@gmail.com',
    role: 'expert',
    specialization: 'Hardware Expert',
    avatar: 'SW',
    rating: 4.8,
    sessions: 145,
    experience: '8 years',
    location: 'New York, USA',
    available: true
  },
  {
    id: 'a1',
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
    avatar: 'AD'
  }
];

export const EXPERTS = [
  {
    id: 'e1',
    name: 'Dr. Sarah Wilson',
    specialization: 'Hardware Specialist',
    rating: 4.9,
    reviews: 124,
    experience: '8 years',
    location: 'New York, USA',
    available: true,
    avatar: 'SW'
  },
  {
    id: 'e2',
    name: 'Mark Davis',
    specialization: 'Software Engineer',
    rating: 4.7,
    reviews: 98,
    experience: '5 years',
    location: 'San Francisco, USA',
    available: false,
    avatar: 'MD'
  },
  {
    id: 'e3',
    name: 'Emily Chen',
    specialization: 'Network Specialist',
    rating: 4.9,
    reviews: 210,
    experience: '10 years',
    location: 'London, UK',
    available: true,
    avatar: 'EC'
  }
];

export const HISTORY = [
  {
    id: 'h1',
    title: 'Laptop Overheating Issue',
    date: 'Oct 24, 2024',
    expert: 'Dr. Sarah Wilson',
    risk: 'High',
    status: 'Resolved'
  },
  {
    id: 'h2',
    title: 'Slow Internet Connection',
    date: 'Oct 20, 2024',
    expert: 'Emily Chen',
    risk: 'Medium',
    status: 'Resolved'
  },
  {
    id: 'h3',
    title: 'Software Installation Error',
    date: 'Oct 15, 2024',
    expert: 'Mark Davis',
    risk: 'Low',
    status: 'Resolved'
  }
];

export const REQUESTS = [
  {
    id: 'r1',
    user: 'Mike Brown',
    initials: 'MB',
    title: 'Blue Screen Error',
    timeAgo: '2 hours ago',
    priority: 'High',
    status: 'Pending'
  },
  {
    id: 'r2',
    user: 'Lisa White',
    initials: 'LW',
    title: 'Printer Not Connecting',
    timeAgo: '5 hours ago',
    priority: 'Medium',
    status: 'Pending'
  },
  {
    id: 'r3',
    user: 'John Smith',
    initials: 'JS',
    title: 'Email Sync Issues',
    timeAgo: '1 day ago',
    priority: 'Low',
    status: 'Pending'
  }
];

export const ADMIN_STATS = {
  users: 1250,
  experts: 48,
  pending: 12,
  issues: 5
};
