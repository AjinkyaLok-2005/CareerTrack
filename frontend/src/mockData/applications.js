const demoRows = [
  ['Microsoft', 'Software Developer Intern', 'Hyderabad', '2026-12-19', 'Shortlisted / Further Process', 'https://careers.microsoft.com', 'Shortlisted for the next assessment round.'],
  ['Notion', 'Product Engineer Intern', 'Remote', '2026-12-17', 'Response Received', 'https://www.notion.so/careers', 'Recruiter reached out to schedule an introductory call.'],
  ['Figma', 'Frontend Engineer, New Grad', 'San Francisco, CA', '2026-12-15', 'Reviewed', '', 'Applied through the company careers page.'],
  ['Stripe', 'Software Engineer Intern', 'Remote', '2026-12-12', 'Applied', '', ''],
  ['Linear', 'Associate Product Engineer', 'New York, NY', '2026-12-10', 'Offer Received', '', 'Offer received — review the details this week.'],
  ['Airbnb', 'Software Engineer, University', 'Seattle, WA', '2026-12-08', 'Rejected', '', 'Received a kind note from the recruiting team.'],
  ['Vercel', 'Frontend Developer Intern', 'Remote', '2026-12-05', 'Applied', 'https://vercel.com/careers', 'Focus on frontend platform and developer experience.'],
  ['Duolingo', 'Software Engineer Intern', 'Pittsburgh, PA', '2026-12-03', 'Reviewed', '', ''],
  ['Canva', 'Graduate Software Engineer', 'Sydney, Australia', '2026-11-28', 'Response Received', '', 'Completed initial online assessment.'],
  ['Ramp', 'Software Engineer Intern', 'New York, NY', '2026-11-24', 'Applied', '', ''],
  ['Shopify', 'Backend Developer Intern', 'Ottawa, Canada', '2026-11-20', 'Rejected', '', ''],
  ['Webflow', 'Associate Software Engineer', 'Remote', '2026-11-18', 'Applied', '', ''],
]

export const DEMO_USER = {
  id: 'user-001',
  name: 'Alex Morgan',
  email: 'alex@example.com',
}

export const DEMO_APPLICATIONS = demoRows.map(
  ([company, jobRole, location, applicationDate, status, jobLink, notes], index) => {
    const timestamp = new Date(`${applicationDate}T10:00:00.000Z`).toISOString()
    return {
      id: `application-${index + 1}`,
      company,
      jobRole,
      location,
      applicationDate,
      status,
      jobLink,
      notes,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
  },
)
