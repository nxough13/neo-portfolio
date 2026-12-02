// Owner: Claude, see PLAN.md section 9.4
// Builds the Google search link a skill opens (in a new tab).

export const googleSearchUrl = (query) => 'https://www.google.com/search?q=' + encodeURIComponent(query)
