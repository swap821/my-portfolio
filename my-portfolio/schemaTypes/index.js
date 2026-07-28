export const schemaTypes = [
  {
    name: 'project',
    title: 'Portfolio Projects',
    type: 'document',
    fields: [
      { name: 'title', title: 'Project Title', type: 'string' },
      { name: 'description', title: 'Description', type: 'text' },
      { name: 'image', title: 'Project Image', type: 'image', options: { hotspot: true } },
      { name: 'githubLink', title: 'GitHub URL', type: 'url' },
      { name: 'liveLink', title: 'Live Demo URL', type: 'url' },
      {
        name: 'spotlights',
        title: 'Engineering Spotlights',
        type: 'array',
        of: [{ type: 'string' }],
        description: 'Add your 2 key bullet points here.'
      },
      {
        name: 'tech',
        title: 'Technologies Used',
        type: 'array',
        of: [
          {
            type: 'object',
            fields: [
              { name: 'name', title: 'Tech Name (e.g., JavaScript)', type: 'string' },
              { name: 'percent', title: 'Percentage (e.g., 74.3)', type: 'number' },
              { name: 'usage', title: 'Usage Description (e.g., Core frontend logic)', type: 'string' }
            ]
          }
        ]
      }
    ]
  }
]