export const projectCategories = [
  { id: 'all', label: 'All Projects' },
  { id: 'web-applications', label: 'Web Applications' },
  { id: 'academic-projects', label: 'Academic Projects' },
  { id: 'other-software-projects', label: 'Other Software Projects' },
]

export const projects = [
  {
    id: 'health-records-referral-system',
    title: 'Health Records Referral System',
    description:
      'Developed a web-based healthcare management referral system using React.js, Python, and MySQL. Designed secure role-based access control and patient referral management across healthcare facilities.',
    categories: ['web-applications', 'academic-projects'],
    categoryLabels: ['Healthcare Management', 'Web Application', 'Academic Project'],
    type: 'web-application',
    technologies: ['React.js', 'Python', 'MySQL'],
    image: '',
    status: 'In Progress',
    features: [
      { name: 'Role-based access control', status: 'unconfirmed' },
      { name: 'Patient referral management across healthcare facilities', status: 'unconfirmed' },
      { name: 'Healthcare information management', status: 'unconfirmed' },
    ],
    problem:
      'Healthcare facilities need to coordinate patient referrals and manage healthcare information across facilities.',
    objectives: [
      'Support patient referral management across healthcare facilities.',
      'Design role-based access control for the system.',
      'Support healthcare information management.',
    ],
    contributions: [
      'Designed role-based access control.',
      'Developed patient referral management across healthcare facilities.',
      'Worked on healthcare information management.',
    ],
    screenshots: [],
    githubUrl: '',
    liveDemoUrl: '',
    featured: true,
  },
]
