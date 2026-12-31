// TeachPlan change record — 2026-12-31, Apps Script deployment version 29.
// The backend is the existing PRIVATE bound Apps Script; never publish Code.gs.
// This extracted, data-only helper is tracked here so future backend upgrades retain
// the IIT Chemistry catalog. It is not loaded or executed by GitHub Pages.
// Integration (already deployed): add this helper once to private Code.gs and in
// selectablePlans_() replace:
//   return uploadedPlans_().concat(schoolSyllabus_().map(p => ({
// with:
//   return uploadedPlans_().concat(iitChemistryImportPlans_(), schoolSyllabus_().map(p => ({
// Do not run loadUploadedPlans_, alter existing topic IDs, or reset progress.
// Source: Chemistry IIT.pdf; Learner (32/224), Focus (19/116), Ambition (32/224).
// The PDF label "Hydrogen Derivative" is deliberately retained to match the existing
// catalog naming. C/R annotation columns are not imported as actual lecture progress.
// Tested: totals, unique normalized titles, simulated repeat import/conflict behavior;
// verified all three options and counts in the live admin import interface.

// IIT Chemistry import templates, verified from the 2026-12-31 supplied lecture plan.
// Catalog only: do not run a bulk loader or overwrite any recorded class progress.
function iitChemistryImportPlans_() {
  const plans = [
  {
    "track": "IIT Learner Morning",
    "subject": "Chemistry",
    "printed": 224,
    "topics": [
      [
        "Mole Concept",
        10,
        "Physical Chemistry"
      ],
      [
        "Atomic Structure",
        11,
        "Physical Chemistry"
      ],
      [
        "Gaseous State",
        6,
        "Physical Chemistry"
      ],
      [
        "Chemical Equilibrium",
        5,
        "Physical Chemistry"
      ],
      [
        "Ionic Equilibrium",
        10,
        "Physical Chemistry"
      ],
      [
        "Thermodynamics & Thermochemistry",
        11,
        "Physical Chemistry"
      ],
      [
        "Solution Colligative Properties",
        5,
        "Physical Chemistry"
      ],
      [
        "Solid State",
        4,
        "Physical Chemistry"
      ],
      [
        "Chemical Kinetics and Radioactivity",
        10,
        "Physical Chemistry"
      ],
      [
        "Electrochemistry",
        10,
        "Physical Chemistry"
      ],
      [
        "Surface Chemistry",
        3,
        "Physical Chemistry"
      ],
      [
        "Redox Reactions",
        7,
        "Physical Chemistry"
      ],
      [
        "Equivalent Concept",
        4,
        "Physical Chemistry"
      ],
      [
        "Basic Organic & IUPAC Nomenclature",
        10,
        "Organic Chemistry"
      ],
      [
        "Isomerism",
        10,
        "Organic Chemistry"
      ],
      [
        "GOC",
        18,
        "Organic Chemistry"
      ],
      [
        "Hydrocarbon",
        14,
        "Organic Chemistry"
      ],
      [
        "Hydrogen Derivative",
        3,
        "Organic Chemistry"
      ],
      [
        "Alcohol Phenol Ether",
        3,
        "Organic Chemistry"
      ],
      [
        "Aldehyde Ketone Carboxylic Acid",
        7,
        "Organic Chemistry"
      ],
      [
        "Amines",
        3,
        "Organic Chemistry"
      ],
      [
        "Polymer, Biomolecule, Chemistry in Everyday Life",
        4,
        "Organic Chemistry"
      ],
      [
        "POC",
        2,
        "Organic Chemistry"
      ],
      [
        "Periodic Classification of Elements",
        4,
        "Inorganic Chemistry"
      ],
      [
        "Chemical Bonding",
        18,
        "Inorganic Chemistry"
      ],
      [
        "Coordination Compound",
        13,
        "Inorganic Chemistry"
      ],
      [
        "Metallurgy",
        7,
        "Inorganic Chemistry"
      ],
      [
        "S-Block",
        2,
        "Inorganic Chemistry"
      ],
      [
        "Hydrogen and Its Compounds",
        2,
        "Inorganic Chemistry"
      ],
      [
        "P-Block",
        5,
        "Inorganic Chemistry"
      ],
      [
        "D, F Block",
        2,
        "Inorganic Chemistry"
      ],
      [
        "Environmental Chemistry",
        1,
        "Inorganic Chemistry"
      ]
    ]
  },
  {
    "track": "IIT Focus Morning",
    "subject": "Chemistry",
    "printed": 116,
    "topics": [
      [
        "Solution Colligative Properties",
        5,
        "Physical Chemistry"
      ],
      [
        "Solid State",
        4,
        "Physical Chemistry"
      ],
      [
        "Chemical Kinetics and Radioactivity",
        10,
        "Physical Chemistry"
      ],
      [
        "Equivalent Concept",
        4,
        "Physical Chemistry"
      ],
      [
        "Electrochemistry",
        10,
        "Physical Chemistry"
      ],
      [
        "Surface Chemistry",
        3,
        "Physical Chemistry"
      ],
      [
        "GOC",
        18,
        "Organic Chemistry"
      ],
      [
        "Hydrocarbon",
        14,
        "Organic Chemistry"
      ],
      [
        "Hydrogen Derivative",
        3,
        "Organic Chemistry"
      ],
      [
        "Alcohol Phenol Ether",
        3,
        "Organic Chemistry"
      ],
      [
        "Aldehyde Ketone Carboxylic Acid",
        7,
        "Organic Chemistry"
      ],
      [
        "Amines",
        3,
        "Organic Chemistry"
      ],
      [
        "Polymer, Biomolecule, Chemistry in Everyday Life",
        4,
        "Organic Chemistry"
      ],
      [
        "POC",
        2,
        "Organic Chemistry"
      ],
      [
        "Coordination Compound",
        13,
        "Inorganic Chemistry"
      ],
      [
        "Metallurgy",
        7,
        "Inorganic Chemistry"
      ],
      [
        "P-Block",
        3,
        "Inorganic Chemistry"
      ],
      [
        "D, F Block",
        2,
        "Inorganic Chemistry"
      ],
      [
        "Environmental Chemistry",
        1,
        "Inorganic Chemistry"
      ]
    ]
  },
  {
    "track": "IIT Ambition",
    "subject": "Chemistry",
    "printed": 224,
    "topics": [
      [
        "Mole Concept",
        10,
        "Physical Chemistry"
      ],
      [
        "Atomic Structure",
        11,
        "Physical Chemistry"
      ],
      [
        "Gaseous State",
        6,
        "Physical Chemistry"
      ],
      [
        "Chemical Equilibrium",
        5,
        "Physical Chemistry"
      ],
      [
        "Ionic Equilibrium",
        10,
        "Physical Chemistry"
      ],
      [
        "Thermodynamics & Thermochemistry",
        11,
        "Physical Chemistry"
      ],
      [
        "Solution Colligative Properties",
        5,
        "Physical Chemistry"
      ],
      [
        "Solid State",
        4,
        "Physical Chemistry"
      ],
      [
        "Chemical Kinetics and Radioactivity",
        10,
        "Physical Chemistry"
      ],
      [
        "Electrochemistry",
        10,
        "Physical Chemistry"
      ],
      [
        "Surface Chemistry",
        3,
        "Physical Chemistry"
      ],
      [
        "Redox Reactions",
        7,
        "Physical Chemistry"
      ],
      [
        "Equivalent Concept",
        4,
        "Physical Chemistry"
      ],
      [
        "Basic Organic & IUPAC Nomenclature",
        10,
        "Organic Chemistry"
      ],
      [
        "Isomerism",
        10,
        "Organic Chemistry"
      ],
      [
        "GOC",
        18,
        "Organic Chemistry"
      ],
      [
        "Hydrocarbon",
        14,
        "Organic Chemistry"
      ],
      [
        "Hydrogen Derivative",
        3,
        "Organic Chemistry"
      ],
      [
        "Alcohol Phenol Ether",
        3,
        "Organic Chemistry"
      ],
      [
        "Aldehyde Ketone Carboxylic Acid",
        7,
        "Organic Chemistry"
      ],
      [
        "Amines",
        3,
        "Organic Chemistry"
      ],
      [
        "Polymer, Biomolecule, Chemistry in Everyday Life",
        4,
        "Organic Chemistry"
      ],
      [
        "POC",
        2,
        "Organic Chemistry"
      ],
      [
        "Periodic Classification of Elements",
        4,
        "Inorganic Chemistry"
      ],
      [
        "Chemical Bonding",
        18,
        "Inorganic Chemistry"
      ],
      [
        "Coordination Compound",
        13,
        "Inorganic Chemistry"
      ],
      [
        "Metallurgy",
        7,
        "Inorganic Chemistry"
      ],
      [
        "S-Block",
        2,
        "Inorganic Chemistry"
      ],
      [
        "Hydrogen and Its Compounds",
        2,
        "Inorganic Chemistry"
      ],
      [
        "P-Block",
        5,
        "Inorganic Chemistry"
      ],
      [
        "D, F Block",
        2,
        "Inorganic Chemistry"
      ],
      [
        "Environmental Chemistry",
        1,
        "Inorganic Chemistry"
      ]
    ]
  }
];
  return plans;
}
