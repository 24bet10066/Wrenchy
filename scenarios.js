// Synthetic scenarios ranked by AssignmentEngine. Edges come from JobStatus.canTransitionTo.
const edges = {
  "REQUESTED": [
    "ASSIGNED",
    "CANCELLED"
  ],
  "ASSIGNED": [
    "IN_TRANSIT",
    "CANCELLED"
  ],
  "IN_TRANSIT": [
    "AT_CUSTOMER",
    "CANCELLED"
  ],
  "AT_CUSTOMER": [
    "DIAGNOSING",
    "CANCELLED"
  ],
  "DIAGNOSING": [
    "PARTS_NEEDED",
    "IN_PROGRESS",
    "CANCELLED"
  ],
  "PARTS_NEEDED": [
    "IN_PROGRESS",
    "CANCELLED"
  ],
  "IN_PROGRESS": [
    "COMPLETED",
    "CANCELLED"
  ],
  "COMPLETED": [
    "REVISIT_NEEDED"
  ],
  "REVISIT_NEEDED": [
    "ASSIGNED",
    "CANCELLED"
  ]
};
const profiles = [
  [
    {
      "jobs": 3,
      "trust": 94,
      "skills": [
        "AC",
        "FRIDGE"
      ]
    },
    {
      "jobs": 0,
      "trust": 87,
      "skills": [
        "AC",
        "WM"
      ]
    },
    {
      "jobs": 1,
      "trust": 96,
      "skills": [
        "RO",
        "GEYSER"
      ]
    },
    {
      "jobs": 2,
      "trust": 90,
      "skills": [
        "MICROWAVE",
        "FRIDGE"
      ]
    },
    {
      "jobs": 1,
      "trust": 82,
      "skills": [
        "RO",
        "WM"
      ]
    }
  ],
  [
    {
      "jobs": 0,
      "trust": 94,
      "skills": [
        "AC",
        "FRIDGE"
      ]
    },
    {
      "jobs": 3,
      "trust": 87,
      "skills": [
        "AC",
        "WM"
      ]
    },
    {
      "jobs": 1,
      "trust": 96,
      "skills": [
        "RO",
        "GEYSER"
      ]
    },
    {
      "jobs": 1,
      "trust": 90,
      "skills": [
        "MICROWAVE",
        "FRIDGE"
      ]
    },
    {
      "jobs": 4,
      "trust": 82,
      "skills": [
        "RO",
        "WM"
      ]
    }
  ],
  [
    {
      "jobs": 2,
      "trust": 94,
      "skills": [
        "AC",
        "FRIDGE"
      ]
    },
    {
      "jobs": 2,
      "trust": 87,
      "skills": [
        "AC",
        "WM"
      ]
    },
    {
      "jobs": 2,
      "trust": 96,
      "skills": [
        "RO",
        "GEYSER"
      ]
    },
    {
      "jobs": 2,
      "trust": 90,
      "skills": [
        "MICROWAVE",
        "FRIDGE"
      ]
    },
    {
      "jobs": 2,
      "trust": 82,
      "skills": [
        "RO",
        "WM"
      ]
    }
  ]
];
const rankings = [
  {
    "AC": [
      1,
      0,
      3
    ],
    "FRIDGE": [
      3,
      0,
      1
    ],
    "WM": [
      1,
      4,
      3
    ],
    "RO": [
      2,
      4
    ],
    "MICROWAVE": [
      3,
      1,
      4
    ],
    "GEYSER": [
      2,
      4
    ]
  },
  {
    "AC": [
      0,
      1,
      3
    ],
    "FRIDGE": [
      0,
      3,
      1
    ],
    "WM": [
      1,
      4,
      3
    ],
    "RO": [
      2,
      4
    ],
    "MICROWAVE": [
      3,
      1,
      4
    ],
    "GEYSER": [
      2,
      4
    ]
  },
  {
    "AC": [
      0,
      1,
      3
    ],
    "FRIDGE": [
      0,
      3,
      1
    ],
    "WM": [
      1,
      4,
      3
    ],
    "RO": [
      2,
      4
    ],
    "MICROWAVE": [
      3,
      1,
      4
    ],
    "GEYSER": [
      2,
      4
    ]
  }
];
