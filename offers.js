// Shared by the homepage draft and dedicated Contact page.
const offers = {
  'enquire-strategy': ['Enterprise AI Readiness & Governance Assessment', 'Compare investment options, assign decision authority and identify safeguards to test.', 'Which investment or governance decision are you facing?'],
  'enquire-transformation': ['Agentic AI Co-Creation & Transformation Programme', 'Choose a workflow to prototype, test human oversight and plan a controlled rollout.', 'Which workflow would you like to redesign or scale?'],
  'enquire-capability': ['AI Workforce & Curriculum Transformation Programme', 'Map changing roles to practical training, workplace exercises and assessments.', 'What should your team or learners be able to do?'],
  'enquire-leadership': ['Fractional AI Leadership', 'Coordinate investment, delivery, oversight and skills across departments with a senior adviser.', 'Where does your leadership team need ongoing guidance?'],
  partnerships: ['Partnerships', 'Identify a shared problem, each partner’s contribution and how to assess a joint pilot.', 'What would you like to develop together?']
};
function enquiryKey(hash) {
  const key = hash.slice(1);
  return key === 'enquire-governance' ? 'enquire-strategy' : key;
}
